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

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const PALETTE = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];

async function resolveImageToBase64(
  image: string,
  req: NextRequest
): Promise<{ base64: string; mimeType: string; dataUrl: string } | null> {
  if (!image) return null;

  if (image.startsWith('data:')) {
    const cleanBase64 = image.includes(',') ? image.split(',')[1] : image;
    const mimeMatch = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    return { base64: cleanBase64, mimeType, dataUrl: image };
  }

  // If image is an http/https URL or relative URL, fetch bytes and convert to base64
  try {
    const targetUrl = image.startsWith('/') ? new URL(image, req.url).toString() : image;
    if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
      const imgRes = await fetch(targetUrl);
      if (!imgRes.ok) return null;
      const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
      const arrayBuf = await imgRes.arrayBuffer();
      const base64 = Buffer.from(arrayBuf).toString('base64');
      return {
        base64,
        mimeType: contentType.split(';')[0],
        dataUrl: `data:${contentType.split(';')[0]};base64,${base64}`,
      };
    }
  } catch (err) {
    console.warn('Could not fetch image URL to base64:', err);
  }

  return null;
}

function enrichMultiObjectResult(parsed: any, scanEngine: 'gemini' | 'chatgpt', scanModel: string) {
  let objects = Array.isArray(parsed.detectedObjects) ? parsed.detectedObjects : [];
  if (objects.length === 0) {
    objects = [
      {
        id: 'obj-1',
        itemName: parsed.itemName || 'Vật phẩm đã nhận diện',
        wasteName: parsed.wasteName || parsed.itemName || 'Vật phẩm rác thải',
        datasetCategory: parsed.datasetCategory || parsed.category || 'plastic',
        category: parsed.category || 'plastic',
        categoryNameVi: parsed.categoryNameVi || 'Đồ Nhựa Các Loại',
        wasteClassification: parsed.wasteClassification || 'Chất thải tái chế được',
        wasteBinColor: parsed.wasteBinColor || 'Thùng màu Vàng / Trắng',
        materialType: parsed.materialType || 'Chất liệu tổng hợp',
        canRecycle: parsed.canRecycle ?? true,
        recyclability: parsed.recyclability || 'high',
        recyclabilityStatus: parsed.recyclabilityStatus || 'Có thể tái chế',
        recyclingProducts: parsed.recyclingProducts || ['Hạt vật liệu tái sinh', 'Nguyên liệu công nghiệp tuần hoàn'],
        actionGuide: parsed.actionGuide || parsed.disposalGuide || ['Làm sạch và phân loại đúng quy định'],
        ecoScore: parsed.ecoScore ?? 75,
        co2SavedKg: parsed.co2SavedKg ?? 0.25,
        decompositionTime: parsed.decompositionTime || 'Nhiều năm',
        confidence: parsed.confidence || 0.96,
        box: [18, 22, 54, 60],
        color: PALETTE[0],
      },
    ];
  }

  const enrichedObjects = objects.map((obj: any, idx: number) => {
    const catKey = obj.datasetCategory || obj.category || 'plastic';
    const meta = DATASET_COUNTS[catKey];
    const color = obj.color || PALETTE[idx % PALETTE.length];

    let normalizedBox = Array.isArray(obj.box) && obj.box.length === 4 ? obj.box : [15, 20, 50, 60];
    if (normalizedBox.some((v: number) => v > 100)) {
      normalizedBox = normalizedBox.map((v: number) => Math.max(2, Math.min(95, Math.round(v / 10))));
    }

    const match = meta
      ? {
          categoryKey: catKey,
          categoryNameVi: meta.nameVi,
          totalDatasetSamples: meta.count,
          matchScore: obj.confidence || 0.96,
          sampleImages: meta.sampleImages.map((file) => ({
            fileName: file,
            imageUrl: `/api/dataset/image?category=${catKey}&file=${file}&size=256`,
          })),
        }
      : undefined;

    return {
      ...obj,
      id: obj.id || `obj-${idx + 1}`,
      datasetCategory: catKey,
      box: normalizedBox,
      color,
      ...(match ? { datasetMatch: match } : {}),
    };
  });

  const primary = enrichedObjects[0];
  const totalCo2 = enrichedObjects.reduce((acc: number, cur: any) => acc + (cur.co2SavedKg || 0), 0);
  const avgEcoScore = Math.round(
    enrichedObjects.reduce((acc: number, cur: any) => acc + (cur.ecoScore || 0), 0) / enrichedObjects.length
  );

  const boundingBoxes = enrichedObjects.map((obj: any) => ({
    label: (obj.itemName || '').split('/')[0].split('(')[0].trim(),
    confidence: obj.confidence || 0.96,
    box: obj.box || [15, 20, 50, 60],
    color: obj.color,
  }));

  const compositeItemName =
    enrichedObjects.length > 1
      ? `Phát hiện ${enrichedObjects.length} vật thể: ${enrichedObjects
          .map((o: any) => o.itemName.split('/')[0].split('(')[0].trim())
          .join(' + ')}`
      : primary.itemName;

  return {
    ...primary,
    itemName: compositeItemName,
    detectedObjects: enrichedObjects,
    totalObjectsDetected: enrichedObjects.length,
    boundingBoxes,
    ecoScore: avgEcoScore,
    co2SavedKg: parseFloat(totalCo2.toFixed(2)),
    upcyclingTips: parsed.upcyclingTips || primary.upcyclingTips || [],
    materialBreakdowns: parsed.materialBreakdowns || undefined,
    datasetMatch: primary.datasetMatch,
    scanEngine,
    scanModel,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, openaiApiKey, geminiApiKey, model, preferProvider } = body;

    const openAiKey = (
      req.headers.get('x-openai-key') ||
      openaiApiKey ||
      process.env.OPENAI_API_KEY ||
      ''
    )
      .replace(/^['"]|['"]$/g, '')
      .trim();

    const apiKey = (
      req.headers.get('x-gemini-key') ||
      geminiApiKey ||
      process.env.GEMINI_API_KEY ||
      ''
    )
      .replace(/^['"]|['"]$/g, '')
      .trim();

    const resolvedImage = await resolveImageToBase64(image, req);
    if (!resolvedImage || !resolvedImage.base64) {
      return NextResponse.json(
        {
          fallback: false,
          error: 'Không thể đọc dữ liệu hình ảnh. Vui lòng thử chụp hoặc tải lại ảnh khác.',
        },
        { status: 400 }
      );
    }

    const { base64: cleanBase64, mimeType, dataUrl } = resolvedImage;
    if (!ALLOWED_MIME.includes(mimeType.toLowerCase())) {
      return NextResponse.json(
        {
          fallback: false,
          error: `Định dạng ảnh (${mimeType}) không được hỗ trợ. Chỉ chấp nhận JPG, PNG hoặc WebP.`,
        },
        { status: 400 }
      );
    }

    const promptText = `
You are an expert Environmental & Computer Vision AI specialized in Vietnam waste sorting regulations and circular economy.
Analyze the ACTUAL image directly using your visual intelligence. Do NOT guess blindly — identify the exact real-world object(s) visible in the image (whether 1 item or multiple items).

CORE CAPABILITY REQUIREMENT:
Detect and localize ALL distinct waste/recyclable/household items visible in the image (support MULTIPLE OBJECTS if multiple items exist, or 1 object if only one item is present).

For each detected object, provide:
- Accurate bounding box coordinates [top, left, width, height] in percentages (0 to 100).
- Specific Vietnamese name of the exact item seen in the image (e.g., "Chai nước suối nhựa PET trong suốt", "Vỏ lon nước ngọt nhôm", "Pin tiểu AA", "Hộp cơm xốp", "Vỏ chuối / rác hữu cơ", "Điện thoại cũ hỏng", etc.).
- The 5 CORE WASTE INSIGHTS:
  1. Đó là rác thải gì (itemName, wasteName, materialType)
  2. Chất thải loại gì (wasteClassification: Rác tái chế được / Rác hữu cơ dễ phân hủy / Rác nguy hại sinh hoạt / Rác vô cơ còn lại & wasteBinColor)
  3. Cần làm gì với nó (actionGuide: Mảng các bước hành động cụ thể Bước 1, Bước 2, Bước 3...)
  4. Có thể tái chế được không (canRecycle: true/false, recyclabilityStatus: mô tả trạng thái, tỷ lệ %)
  5. Tái chế được những gì? (recyclingProducts: Mảng danh sách các sản phẩm thành phẩm, nguyên liệu tái sinh có thể sản xuất từ vật này)

Return ONLY valid JSON matching this schema:
{
  "totalObjects": 1,
  "upcyclingTips": ["Gợi ý tái sử dụng sáng tạo 1...", "Gợi ý 2..."],
  "detectedObjects": [
    {
      "id": "obj-1",
      "itemName": "Tên chi tiết tiếng Việt của đúng vật trong ảnh",
      "wasteName": "Tên nhóm rác thải cụ thể",
      "datasetCategory": "battery" | "biological" | "cardboard" | "clothes" | "glass" | "metal" | "paper" | "plastic" | "shoes" | "trash",
      "category": "plastic" | "paper" | "metal" | "glass" | "organic" | "electronic" | "hazardous" | "cardboard" | "clothes" | "shoes" | "trash" | "other",
      "categoryNameVi": "Tên danh mục tiếng Việt",
      "wasteClassification": "Chất thải có thể tái chế (hoặc Hữu cơ / Nguy hại / Vô cơ còn lại)",
      "wasteBinColor": "Màu thùng rác chuẩn (Thùng Vàng - Tái chế / Xanh lá - Hữu cơ / Đỏ - Nguy hại / Xám - Vô cơ còn lại)",
      "materialType": "Chất liệu cấu tạo thực tế nhìn thấy",
      "canRecycle": true,
      "recyclability": "high" | "medium" | "low" | "non-recyclable",
      "recyclabilityStatus": "Tuyên bố khả năng tái chế kèm tỷ lệ % và điều kiện",
      "recyclingProducts": ["Sản phẩm tái chế 1...", "Sản phẩm tái chế 2..."],
      "actionGuide": ["Bước 1...", "Bước 2...", "Bước 3..."],
      "ecoScore": 85,
      "co2SavedKg": 0.25,
      "decompositionTime": "Thời gian phân hủy tự nhiên",
      "confidence": 0.96,
      "box": [18, 22, 54, 60],
      "color": "#10b981"
    }
  ]
}
Ensure all descriptions are in Vietnamese, accurate, informative, and strictly match what is visually in the image. Return ONLY raw JSON, no markdown backticks.
`;

    let geminiWarningMessage = '';

    // 1. Prioritize GOOGLE GEMINI VISION when Gemini API key is available (unless ChatGPT is explicitly preferred)
    if (apiKey && preferProvider !== 'chatgpt') {
      const requestedModel =
        model && typeof model === 'string' && model.toLowerCase().startsWith('gemini')
          ? model.trim()
          : DEFAULT_GEMINI_MODEL;

      const candidateModels = Array.from(
        new Set([
          requestedModel,
          DEFAULT_GEMINI_MODEL,
          'gemini-flash-lite-latest',
          'gemini-3.5-flash',
          'gemini-flash-latest',
        ])
      );

      let lastGeminiError = '';
      let lastGeminiStatus = 500;

      for (const candidateModel of candidateModels) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent`;

          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        mimeType: mimeType.toLowerCase(),
                        data: cleanBase64,
                      },
                    },
                    { text: promptText },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.15,
                responseMimeType: 'application/json',
                responseSchema: {
                  type: 'OBJECT',
                  properties: {
                    totalObjects: { type: 'INTEGER' },
                    upcyclingTips: {
                      type: 'ARRAY',
                      items: { type: 'STRING' },
                    },
                    detectedObjects: {
                      type: 'ARRAY',
                      items: {
                        type: 'OBJECT',
                        properties: {
                          id: { type: 'STRING' },
                          itemName: { type: 'STRING' },
                          wasteName: { type: 'STRING' },
                          datasetCategory: { type: 'STRING' },
                          category: { type: 'STRING' },
                          categoryNameVi: { type: 'STRING' },
                          wasteClassification: { type: 'STRING' },
                          wasteBinColor: { type: 'STRING' },
                          materialType: { type: 'STRING' },
                          canRecycle: { type: 'BOOLEAN' },
                          recyclability: { type: 'STRING' },
                          recyclabilityStatus: { type: 'STRING' },
                          recyclingProducts: {
                            type: 'ARRAY',
                            items: { type: 'STRING' },
                          },
                          actionGuide: {
                            type: 'ARRAY',
                            items: { type: 'STRING' },
                          },
                          ecoScore: { type: 'INTEGER' },
                          co2SavedKg: { type: 'NUMBER' },
                          decompositionTime: { type: 'STRING' },
                          confidence: { type: 'NUMBER' },
                          box: {
                            type: 'ARRAY',
                            items: { type: 'NUMBER' },
                          },
                          color: { type: 'STRING' },
                        },
                        required: [
                          'itemName',
                          'wasteName',
                          'category',
                          'categoryNameVi',
                          'wasteClassification',
                          'wasteBinColor',
                          'materialType',
                          'canRecycle',
                          'recyclability',
                          'recyclabilityStatus',
                          'recyclingProducts',
                          'actionGuide',
                        ],
                      },
                    },
                  },
                  required: ['detectedObjects'],
                },
              },
            }),
          });

          if (geminiRes.ok) {
            const geminiData = await geminiRes.json();
            const cand = geminiData.candidates?.[0];
            const candidateText = (cand?.content?.parts || [])
              .map((p: any) => p.text || '')
              .join('')
              .trim();
            const jsonMatch = candidateText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              const enriched = enrichMultiObjectResult(parsed, 'gemini', candidateModel);
              return NextResponse.json(enriched);
            }
            console.warn('Gemini Vision empty/non-JSON:', cand?.finishReason, geminiData.promptFeedback);
          } else {
            const errJson = await geminiRes.json().catch(() => ({}));
            lastGeminiStatus = geminiRes.status;
            lastGeminiError = errJson?.error?.message || `HTTP ${geminiRes.status}`;
            console.warn(`Gemini Vision (${candidateModel}) error:`, geminiRes.status, lastGeminiError);

            // If API key is invalid or unauthorized, stop trying other models
            if (
              (geminiRes.status === 400 && lastGeminiError.toLowerCase().includes('api key')) ||
              geminiRes.status === 403
            ) {
              geminiWarningMessage = `Gemini API Key không hợp lệ hoặc bị từ chối (${lastGeminiError}).`;
              break;
            }
          }
        } catch (err: any) {
          lastGeminiError = err?.message || 'Lỗi kết nối Gemini Vision';
          console.warn(`Gemini Vision (${candidateModel}) exception:`, err);
        }
      }

      if (!geminiWarningMessage) {
        geminiWarningMessage = `Không thể kết nối Google Gemini Vision (${lastGeminiError || `HTTP ${lastGeminiStatus}`}).`;
      }
    }

    // 2. Check if OpenAI ChatGPT Vision can be used
    if (openAiKey) {
      try {
        const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey}`,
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
                      url: dataUrl,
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
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
          const enriched = enrichMultiObjectResult(parsed, 'chatgpt', 'gpt-4o-mini');
          return NextResponse.json(enriched);
        }
      } catch (err) {
        console.warn('OpenAI Vision attempt failed, continuing:', err);
      }
    }

    // 3. Safe fallback to Dataset Vision Engine so user is NEVER blocked from scanning
    return NextResponse.json({
      fallback: true,
      geminiError: geminiWarningMessage || undefined,
      message:
        geminiWarningMessage ||
        'Chưa cấu hình Gemini API Key. Đang dùng bộ nhận diện dự phòng.',
    });
  } catch (error: any) {
    console.error('API Error in /api/scan:', error);
    return NextResponse.json({ fallback: true, error: error?.message });
  }
}
