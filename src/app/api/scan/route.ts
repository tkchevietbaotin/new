import { NextRequest, NextResponse } from 'next/server';

const DATASET_COUNTS: Record<string, { count: number; nameVi: string; sampleImages: string[] }> = {
  battery: {
    count: 756,
    nameVi: 'Pin & Rác Điện Tử',
    sampleImages: ['battery_1.jpg', 'battery_10.jpg', 'battery_100.jpg'],
  },
  biological: {
    count: 699,
    nameVi: 'Rác Sinh Học / Hữu Cơ',
    sampleImages: ['biological_1.jpg', 'biological_10.jpg', 'biological_100.jpg'],
  },
  cardboard: {
    count: 1411,
    nameVi: 'Bìa Các-tông',
    sampleImages: ['cardboard_1.jpg', 'cardboard_10.jpg', 'cardboard_100.jpg'],
  },
  clothes: {
    count: 1892,
    nameVi: 'Quần Áo & Vải Cũ',
    sampleImages: ['clothes_1.jpg', 'clothes_10.jpg', 'clothes_100.jpg'],
  },
  glass: {
    count: 1736,
    nameVi: 'Chai Lọ Thủy Tinh',
    sampleImages: ['glass_1.jpg', 'glass_10.jpg', 'glass_100.jpg'],
  },
  metal: {
    count: 930,
    nameVi: 'Kim Loại & Vỏ Lon',
    sampleImages: ['metal_1.jpg', 'metal_10.jpg', 'metal_100.jpg'],
  },
  paper: {
    count: 1336,
    nameVi: 'Giấy Báo & Sách Vở',
    sampleImages: ['paper_1.jpg', 'paper_10.jpg', 'paper_100.jpg'],
  },
  plastic: {
    count: 1597,
    nameVi: 'Đồ Nhựa Các Loại',
    sampleImages: ['plastic_1.jpg', 'plastic_10.jpg', 'plastic_100.jpg'],
  },
  shoes: {
    count: 1449,
    nameVi: 'Giày Dép Cũ',
    sampleImages: ['shoes_1.jpg', 'shoes_10.jpg', 'shoes_100.jpg'],
  },
  trash: {
    count: 453,
    nameVi: 'Rác Vô Cơ Khác',
    sampleImages: ['trash_1.jpg', 'trash_10.jpg', 'trash_100.jpg'],
  },
};

const PALETTE = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];

function enrichMultiObjectResult(parsed: any) {
  // If the model returned single object without detectedObjects array, convert it
  let objects = Array.isArray(parsed.detectedObjects) ? parsed.detectedObjects : [];
  if (objects.length === 0) {
    objects = [
      {
        id: 'obj-1',
        itemName: parsed.itemName || 'Vật phẩm rác thải',
        wasteName: parsed.wasteName || parsed.itemName || 'Rác sinh hoạt',
        datasetCategory: parsed.datasetCategory || parsed.category || 'plastic',
        category: parsed.category || 'plastic',
        categoryNameVi: parsed.categoryNameVi || 'Đồ Nhựa Các Loại',
        wasteClassification: parsed.wasteClassification || 'Chất thải tái chế được',
        wasteBinColor: parsed.wasteBinColor || 'Thùng màu Vàng / Trắng',
        materialType: parsed.materialType || 'Chất liệu tổng hợp',
        canRecycle: parsed.canRecycle ?? true,
        recyclability: parsed.recyclability || 'high',
        recyclabilityStatus: parsed.recyclabilityStatus || 'Có thể tái chế',
        recyclingProducts: parsed.recyclingProducts || ['Hạt nhựa tái sinh', 'Vật liệu công nghiệp tuần hoàn'],
        actionGuide: parsed.actionGuide || parsed.disposalGuide || ['Làm sạch và phân loại đúng quy định'],
        ecoScore: parsed.ecoScore ?? 75,
        co2SavedKg: parsed.co2SavedKg ?? 0.25,
        decompositionTime: parsed.decompositionTime || '450 năm',
        confidence: parsed.confidence || 0.96,
        box: [18, 22, 54, 60],
        color: PALETTE[0],
      },
    ];
  }

  // Enrich each detected object with datasetMatch & styling
  const enrichedObjects = objects.map((obj: any, idx: number) => {
    const catKey = obj.datasetCategory || obj.category || 'plastic';
    const meta = DATASET_COUNTS[catKey] || DATASET_COUNTS.plastic;
    const color = obj.color || PALETTE[idx % PALETTE.length];

    const match = {
      categoryKey: catKey,
      categoryNameVi: meta.nameVi,
      totalDatasetSamples: meta.count,
      matchScore: obj.confidence || 0.95,
      sampleImages: meta.sampleImages.map((file) => ({
        fileName: file,
        imageUrl: `/api/dataset/image?category=${catKey}&file=${file}&size=256`,
      })),
    };

    return {
      ...obj,
      id: obj.id || `obj-${idx + 1}`,
      datasetCategory: catKey,
      color,
      datasetMatch: match,
    };
  });

  const primary = enrichedObjects[0];
  const totalCo2 = enrichedObjects.reduce((acc: number, cur: any) => acc + (cur.co2SavedKg || 0), 0);
  const avgEcoScore = Math.round(
    enrichedObjects.reduce((acc: number, cur: any) => acc + (cur.ecoScore || 0), 0) / enrichedObjects.length
  );

  const boundingBoxes = enrichedObjects.map((obj: any) => ({
    label: (obj.itemName || '').split('/')[0].split('(')[0].trim(),
    confidence: obj.confidence || 0.95,
    box: obj.box || [15, 20, 50, 60],
    color: obj.color,
  }));

  const compositeItemName =
    enrichedObjects.length > 1
      ? `Phát hiện ${enrichedObjects.length} vật thể: ${enrichedObjects.map((o: any) => o.itemName.split('/')[0].split('(')[0].trim()).join(' + ')}`
      : primary.itemName;

  return {
    ...primary,
    itemName: compositeItemName,
    detectedObjects: enrichedObjects,
    totalObjectsDetected: enrichedObjects.length,
    boundingBoxes,
    ecoScore: avgEcoScore,
    co2SavedKg: parseFloat(totalCo2.toFixed(2)),
    datasetMatch: primary.datasetMatch,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, fileName, openaiApiKey, geminiApiKey } = body;

    const openAiKey =
      req.headers.get('x-openai-key') ||
      openaiApiKey ||
      process.env.OPENAI_API_KEY ||
      process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    const apiKey =
      req.headers.get('x-gemini-key') ||
      geminiApiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    const cleanBase64 = image.includes(',') ? image.split(',')[1] : image;
    const mimeMatch = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const promptText = `
You are an expert Environmental & Circular Economy Computer Vision AI, specialized in Vietnam waste sorting regulations and grounded in the 10-Class Waste Classification Dataset from the archive (12,259 images):
1. battery (756 samples): Pin tiểu, pin sạc, ắc quy, pin lithium, rác điện tử nguy hại
2. biological (699 samples): Rác hữu cơ, vỏ chuối/trái cây, rau củ quả, thức ăn thừa, bã cà phê
3. cardboard (1,411 samples): Thùng bìa carton sóng, hộp carton đóng gói, bìa cứng
4. clothes (1,892 samples): Quần áo cũ, áo thun, quần jeans, vải sợi cotton, sợi tổng hợp
5. glass (1,736 samples): Chai lọ thủy tinh thực phẩm, hũ gia vị, chai rượu, cốc thủy tinh
6. metal (930 samples): Lon nước ngọt nhôm, đồ hộp thiếc, phế liệu kim loại
7. paper (1,336 samples): Giấy in văn phòng, báo cũ, sách vở, tài liệu
8. plastic (1,597 samples): Chai nhựa PET #1, can nhựa HDPE #2, hộp nhựa PP #5, túi nilông
9. shoes (1,449 samples): Giày thể thao cũ, dép xốp EVA, đế cao su, giày da
10. trash (453 samples): Rác vô cơ hỗn hợp không tái chế được, màng nhôm composite

CORE CAPABILITY REQUIREMENT:
Detect and localize ALL distinct waste/recyclable items in the provided image (support MULTIPLE OBJECTS if multiple items exist, e.g. a plastic bottle and a soda can, or single object if only one item is present).

For each detected object, you MUST specify:
- Bounding box coordinates [top, left, width, height] in percentages (0 to 100).
- The 5 CORE WASTE INSIGHTS:
  1. Đó là rác thải gì (itemName, wasteName)
  2. Chất thải loại gì (wasteClassification: Rác tái chế được / Hữu cơ / Nguy hại / Vô cơ còn lại & wasteBinColor)
  3. Cần làm gì với nó (actionGuide: Mảng các bước xử lý, làm sạch)
  4. Có thể tái chế được không (canRecycle: true/false, recyclabilityStatus: mô tả trạng thái, tỷ lệ %)
  5. Tái chế được những gì? (recyclingProducts: Mảng danh sách các sản phẩm thành phẩm, nguyên liệu tái sinh có thể sản xuất từ loại rác này)

Return ONLY valid JSON matching this schema:
{
  "totalObjects": 1 or 2 or 3 or 4,
  "detectedObjects": [
    {
      "id": "obj-1",
      "itemName": "Tên chi tiết tiếng Việt (VD: Chai nhựa Lavie PET #1)",
      "wasteName": "Tên nhóm rác thải cụ thể",
      "datasetCategory": "battery" | "biological" | "cardboard" | "clothes" | "glass" | "metal" | "paper" | "plastic" | "shoes" | "trash",
      "category": "plastic" | "paper" | "metal" | "glass" | "organic" | "electronic" | "hazardous" | "cardboard" | "clothes" | "shoes" | "trash" | "other",
      "categoryNameVi": "Tên danh mục tiếng Việt",
      "wasteClassification": "Chất thải có thể tái chế (hoặc Hữu cơ / Nguy hại / Vô cơ còn lại)",
      "wasteBinColor": "Màu thùng rác chuẩn (Thùng Vàng / Xanh lá / Đỏ / Xám)",
      "materialType": "Chất liệu cụ thể",
      "canRecycle": true,
      "recyclability": "high" | "medium" | "low" | "non-recyclable",
      "recyclabilityStatus": "Tuyên bố khả năng tái chế kèm tỷ lệ % và điều kiện",
      "recyclingProducts": ["Sản phẩm tái chế 1...", "Sản phẩm tái chế 2..."],
      "actionGuide": ["Bước 1...", "Bước 2...", "Bước 3..."],
      "ecoScore": 85,
      "co2SavedKg": 0.25,
      "decompositionTime": "Thời gian phân hủy tự nhiên",
      "confidence": 0.96,
      "box": [top_percent, left_percent, width_percent, height_percent],
      "color": "#10b981"
    }
  ]
}
Ensure all descriptions are in Vietnamese, accurate, informative, and encouraging. Return ONLY raw JSON, no markdown backticks.
`;

    // 1. Check if OpenAI ChatGPT Vision can be used
    if (openAiKey) {
      try {
        const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: promptText },
                  {
                    type: 'image_url',
                    image_url: {
                      url: image.startsWith('data:') ? image : `data:${mimeType};base64,${cleanBase64}`,
                    },
                  },
                ],
              },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_tokens: 1500,
          }),
        });

        if (openaiRes.ok) {
          const openaiData = await openaiRes.json();
          const content = openaiData.choices?.[0]?.message?.content || '{}';
          const parsed = JSON.parse(content);
          const enriched = enrichMultiObjectResult(parsed);
          return NextResponse.json(enriched);
        }
      } catch (err) {
        console.warn('OpenAI Vision attempt failed, continuing:', err);
      }
    }

    // 2. Check if Gemini Vision can be used
    if (apiKey) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      const geminiRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const candidateText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

        try {
          const parsed = JSON.parse(candidateText.replace(/```json|```/g, '').trim());
          const enriched = enrichMultiObjectResult(parsed);
          return NextResponse.json(enriched);
        } catch (parseErr) {
          console.warn('Gemini JSON parse warning:', parseErr);
        }
      }
    }

    // 3. Fallback to simulator
    return NextResponse.json({
      fallback: true,
      message: 'Using Dataset-Grounded AI Simulator (12,259 samples)',
    });
  } catch (error: any) {
    console.error('API Error in /api/scan:', error);
    return NextResponse.json({ fallback: true, error: error?.message });
  }
}
