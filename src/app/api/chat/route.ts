import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

interface GeminiCallResult {
  replyText?: string;
  modelUsed?: string;
  error?: { status: number; detail: any } | null;
}

async function resolveImagePayload(
  activeImage: string,
  req: NextRequest
): Promise<{ base64: string; mimeType: string; dataUrl: string } | { error: string }> {
  if (activeImage.startsWith('data:')) {
    const cleanBase64 = activeImage.includes(',') ? activeImage.split(',')[1] : activeImage;
    const mimeMatch = activeImage.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1].toLowerCase() : 'image/jpeg';

    if (!ALLOWED_MIME.includes(mimeType)) {
      return { error: `Định dạng ảnh (${mimeType}) không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WebP.` };
    }
    return { base64: cleanBase64, mimeType, dataUrl: activeImage };
  }

  // Handle http/https/relative image URL
  try {
    const targetUrl = activeImage.startsWith('/')
      ? new URL(activeImage, req.url).toString()
      : activeImage;

    if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
      const imgRes = await fetch(targetUrl);
      if (!imgRes.ok) {
        return { error: 'Không thể tải ảnh từ URL đính kèm.' };
      }
      const rawContentType = (imgRes.headers.get('content-type') || 'image/jpeg').split(';')[0].toLowerCase();
      if (!ALLOWED_MIME.includes(rawContentType)) {
        return { error: `Định dạng ảnh (${rawContentType}) không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WebP.` };
      }
      const arrayBuf = await imgRes.arrayBuffer();
      const base64 = Buffer.from(arrayBuf).toString('base64');
      return {
        base64,
        mimeType: rawContentType,
        dataUrl: `data:${rawContentType};base64,${base64}`,
      };
    }
  } catch (err) {
    console.warn('Could not fetch image URL in /api/chat:', err);
  }

  return { error: 'Dữ liệu hình ảnh không hợp lệ.' };
}

async function callGeminiChat(params: {
  geminiKey: string;
  requestedModel?: string;
  systemPrompt: string;
  userPrompt: string;
  cleanBase64?: string;
  mimeType?: string;
}): Promise<GeminiCallResult> {
  const { geminiKey, requestedModel, systemPrompt, userPrompt, cleanBase64, mimeType } = params;

  const cleanKey = geminiKey.replace(/^['"]|['"]$/g, '').trim();
  const primaryModel =
    requestedModel && requestedModel.toLowerCase().startsWith('gemini')
      ? requestedModel.trim()
      : DEFAULT_GEMINI_MODEL;

  const candidateModels = Array.from(
    new Set([
      primaryModel,
      DEFAULT_GEMINI_MODEL,
      'gemini-flash-lite-latest',
      'gemini-3.5-flash',
      'gemini-flash-latest',
    ])
  );

  let lastError: { status: number; detail: any } | null = null;

  for (const geminiModel of candidateModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': cleanKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [
              {
                role: 'user',
                parts: [
                  ...(cleanBase64 && mimeType
                    ? [{ inlineData: { mimeType, data: cleanBase64 } }]
                    : []),
                  { text: userPrompt },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 2048,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const cand = data.candidates?.[0];
        const replyText = (cand?.content?.parts || [])
          .map((p: any) => p.text || '')
          .join('')
          .trim();

        if (replyText) {
          return { replyText, modelUsed: geminiModel, error: null };
        }

        console.warn('Gemini empty response:', cand?.finishReason, data.promptFeedback);
        lastError = {
          status: 422,
          detail: `Gemini trả về rỗng (finishReason: ${cand?.finishReason || 'unknown'})`,
        };
      } else {
        const errData = await res.json().catch(() => ({}));
        lastError = {
          status: res.status,
          detail: errData?.error?.message || errData,
        };
        console.error(`Gemini error (${geminiModel}):`, lastError);

        // Stop early on invalid key or permission denied
        if (
          res.status === 403 ||
          (res.status === 400 && String(lastError.detail).toLowerCase().includes('api key'))
        ) {
          break;
        }
      }
    } catch (err: any) {
      lastError = { status: 500, detail: err?.message || 'Network error' };
      console.error(`Gemini exception (${geminiModel}):`, lastError);
    }
  }

  return { error: lastError };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      message = '',
      openaiApiKey,
      geminiApiKey,
      model,
      provider,
      scanItemAttachment,
      imageAttachment,
      image,
    } = body;

    const activeImage = imageAttachment || image;

    const openAiKey = (
      req.headers.get('x-openai-key') ||
      openaiApiKey ||
      process.env.OPENAI_API_KEY ||
      ''
    )
      .replace(/^['"]|['"]$/g, '')
      .trim();

    const geminiKey = (
      req.headers.get('x-gemini-key') ||
      geminiApiKey ||
      process.env.GEMINI_API_KEY ||
      ''
    )
      .replace(/^['"]|['"]$/g, '')
      .trim();

    const systemPrompt = `
Bạn là EcoBot AI - Chuyên gia cố vấn môi trường, phân loại rác thải và kinh tế tuần hoàn tại Việt Nam, tích hợp sức mạnh trí tuệ nhân tạo Gemini Vision & ChatGPT, đối chiếu trực tiếp với bộ dữ liệu chuẩn hóa 10 nhóm rác thải (12.259 mẫu thực tế từ archive):
1. battery (756 mẫu): Pin tiểu AA/AAA, pin Lithium-ion, ắc quy - Chất thải nguy hại kim loại nặng (Chì, Thủy ngân, Cadmium).
2. biological (699 mẫu): Rác hữu cơ sinh học, vỏ rau củ quả, bã cà phê, thức ăn thừa - Dùng ủ phân compost vi sinh.
3. cardboard (1.411 mẫu): Bìa các-tông sóng, hộp carton đóng gói - Tái chế bột giấy, giữ khô ráo.
4. clothes (1.892 mẫu): Quần áo cũ, vải dệt, sợi cotton/polyester - Tái sử dụng, tặng Chợ Xanh 0 đồng, hoặc kéo sợi tái sinh.
5. glass (1.736 mẫu): Chai lọ thủy tinh thực phẩm, hũ gia vị - Tái sinh vô hạn 100%, tráng sạch.
6. metal (930 mẫu): Lon nước ngọt nhôm, hộp thiếc, phế liệu kim loại - Tiết kiệm 95% năng lượng khi tái chế.
7. paper (1.336 mẫu): Giấy in văn phòng, báo cũ, sách vở - Giữ khô, tháo ghim sắt.
8. plastic (1.597 mẫu): Đồ nhựa #1 PET (chai nước), #2 HDPE (can xà phòng), #5 PP (hộp cơm), màng nilông #4 LDPE.
9. shoes (1.449 mẫu): Giày thể thao cũ, dép xốp EVA, đế cao su lưu hóa - Tháo dây giày, tái chế đế hoặc quyên góp.
10. trash (453 mẫu): Rác vô cơ hỗn hợp khó tái chế (màng nhôm composite, tã bỉm, bao bì xốp bẩn).

NGUYÊN TẮC TRẢ LỜI:
- Khi người dùng hỏi hoặc gửi ảnh về bất kỳ vật phẩm, đồ dùng hay rác thải nào, bạn PHẢI LUÔN LÀM RÕ 5 ĐIỀU SAU:
  1. **Đó là rác thải gì:** Tên cụ thể của vật phẩm/rác thải và chất liệu cấu tạo.
  2. **Chất thải loại gì:** Thuộc nhóm chất thải nào theo Quy chuẩn phân loại rác tại nguồn Việt Nam (Rác tái chế được / Rác hữu cơ dễ phân hủy / Rác vô cơ còn lại / Rác nguy hại sinh hoạt). Chỉ rõ màu thùng rác tương ứng (Vàng/Trắng: Tái chế, Xanh lá: Hữu cơ, Đỏ: Nguy hại, Xám: Vô cơ còn lại).
  3. **Cần làm gì với nó:** Các bước hành động cụ thể, chi tiết từ làm sạch, bóc tách đến vứt đúng nơi quy định.
  4. **Có thể tái chế được không:** Trả lời rõ Có / Không / Có điều kiện, kèm tỷ lệ % và điều kiện cần thiết.
  5. **Tái chế được những gì?:** Liệt kê chi tiết các sản phẩm thành phẩm, nguyên liệu tái sinh có thể tạo ra từ loại rác này.

- Sử dụng phong cách thân thiện, khách quan, giàu năng lượng tích cực, dùng định dạng Markdown rõ ràng, gạch đầu dòng và emoji trực quan.
`;

    // Validate & resolve image if provided
    let cleanBase64 = '';
    let mimeType = 'image/jpeg';
    let imageDataUrl = '';

    if (activeImage) {
      const resolved = await resolveImagePayload(activeImage, req);
      if ('error' in resolved) {
        return NextResponse.json({ error: resolved.error }, { status: 400 });
      }
      cleanBase64 = resolved.base64;
      mimeType = resolved.mimeType;
      imageDataUrl = resolved.dataUrl;
    }

    let userPrompt = message || 'Hãy phân tích hình ảnh này và cho biết 5 thông tin cốt lõi về phân loại & tái chế rác.';
    if (scanItemAttachment) {
      userPrompt += `\n[Thông tin vật quét: "${scanItemAttachment.itemName}", Loại: "${scanItemAttachment.categoryNameVi}", Chất liệu: "${scanItemAttachment.materialType}"]`;
    }

    const isGeminiPreferred =
      provider === 'gemini' ||
      (model && model.toLowerCase().startsWith('gemini')) ||
      (Boolean(geminiKey) && provider !== 'chatgpt');

    let geminiError: { status: number; detail: any } | null = null;

    // 1. CALL GOOGLE GEMINI VISION API (If preferred or Gemini key present)
    if (geminiKey && isGeminiPreferred) {
      const geminiResult = await callGeminiChat({
        geminiKey,
        requestedModel: model,
        systemPrompt,
        userPrompt: `Câu hỏi/Yêu cầu của người dùng: ${userPrompt}`,
        cleanBase64,
        mimeType,
      });

      if (geminiResult.replyText) {
        return NextResponse.json({
          reply: geminiResult.replyText,
          aiProvider: 'gemini',
          model: geminiResult.modelUsed,
          suggestions: [
            'Món này tái chế thành những sản phẩm gì?',
            'Quy trình làm sạch chuẩn trước khi vứt?',
            'Thời gian phân hủy tự nhiên là bao lâu?',
            'Điểm thu gom gần tôi nhất ở đâu?',
          ],
        });
      }
      geminiError = geminiResult.error || null;
    }

    // 2. CALL OPENAI CHATGPT VISION API (If OpenAI key present)
    if (openAiKey) {
      try {
        const selectedModel =
          model && model.toLowerCase().startsWith('gpt') ? model : 'gpt-4o-mini';

        const userMessageContent: any =
          activeImage && cleanBase64
            ? [
                {
                  type: 'image_url',
                  image_url: { url: imageDataUrl || `data:${mimeType};base64,${cleanBase64}` },
                },
                { type: 'text', text: userPrompt },
              ]
            : userPrompt;

        const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: selectedModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMessageContent },
            ],
            temperature: 0.5,
            max_tokens: 1400,
          }),
        });

        if (openaiRes.ok) {
          const openaiData = await openaiRes.json();
          const replyText = openaiData.choices?.[0]?.message?.content || '';

          return NextResponse.json({
            reply: replyText,
            aiProvider: 'chatgpt',
            model: selectedModel,
            suggestions: [
              'Món này tái chế thành những sản phẩm gì?',
              'Điểm thu gom gần tôi nhất ở đâu?',
              'Cách làm sạch đúng chuẩn trước khi vứt?',
              'Thời gian phân hủy tự nhiên là bao lâu?',
            ],
          });
        }
      } catch (err) {
        console.warn('OpenAI API call failed:', err);
      }
    }

    // 3. SECOND CHANCE FOR GEMINI (If not tried in step 1 and geminiKey exists)
    if (geminiKey && !isGeminiPreferred) {
      const geminiResult = await callGeminiChat({
        geminiKey,
        requestedModel: model,
        systemPrompt,
        userPrompt: `Câu hỏi/Yêu cầu của người dùng: ${userPrompt}`,
        cleanBase64,
        mimeType,
      });

      if (geminiResult.replyText) {
        return NextResponse.json({
          reply: geminiResult.replyText,
          aiProvider: 'gemini',
          model: geminiResult.modelUsed,
          suggestions: [
            'Món này tái chế thành những sản phẩm gì?',
            'Pin cũ vứt ở đâu an toàn?',
            'Cách làm phân compost tại nhà?',
          ],
        });
      }
      geminiError = geminiResult.error || null;
    }

    // 4. FALLBACK: Intelligent Dataset-Grounded Knowledge Engine (with diagnostic error info)
    return NextResponse.json({
      fallback: true,
      aiProvider: 'ecobot',
      geminiError,
      message: 'Using Dataset-Grounded EcoBot Knowledge Base (12,259 samples)',
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ fallback: true, error: error?.message });
  }
}
