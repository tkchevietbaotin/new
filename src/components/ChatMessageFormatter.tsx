'use client';

import React from 'react';
import WasteInsightCard, { WasteInsightData } from './WasteInsightCard';

interface FormattedChatMessageProps {
  content: string;
  isUser?: boolean;
}

/**
 * Parses message string looking for the 5 Core Waste Insights structure
 */
function tryParseWasteInsight(content: string): WasteInsightData | null {
  const hasPoint1 = /1[️⃣\.]|Đó là rác thải gì/i.test(content);
  const hasPoint2 = /2[️⃣\.]|Chất thải loại gì/i.test(content);
  const hasPoint3 = /3[️⃣\.]|Cần làm gì với nó/i.test(content);
  const hasPoint4 = /4[️⃣\.]|Có thể tái chế/i.test(content);
  const hasPoint5 = /5[️⃣\.]|Tái chế được những gì/i.test(content);

  const matchedCount = [hasPoint1, hasPoint2, hasPoint3, hasPoint4, hasPoint5].filter(Boolean).length;
  if (matchedCount < 3) return null;

  const lines = content.split('\n');
  let currentSection = 0;
  const introLines: string[] = [];
  const outroLines: string[] = [];
  const s1Lines: string[] = [];
  const s2Lines: string[] = [];
  const s3Lines: string[] = [];
  const s4Lines: string[] = [];
  const s5Lines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^(?:1️⃣|\b1\.)\s*(?:\*\*)?(?:Đó là rác thải gì)/i.test(trimmed)) {
      currentSection = 1;
      s1Lines.push(trimmed);
      continue;
    }
    if (/^(?:2️⃣|\b2\.)\s*(?:\*\*)?(?:Chất thải loại gì)/i.test(trimmed)) {
      currentSection = 2;
      s2Lines.push(trimmed);
      continue;
    }
    if (/^(?:3️⃣|\b3\.)\s*(?:\*\*)?(?:Cần làm gì với nó)/i.test(trimmed)) {
      currentSection = 3;
      s3Lines.push(trimmed);
      continue;
    }
    if (/^(?:4️⃣|\b4\.)\s*(?:\*\*)?(?:Có thể tái chế)/i.test(trimmed)) {
      currentSection = 4;
      s4Lines.push(trimmed);
      continue;
    }
    if (/^(?:5️⃣|\b5\.)\s*(?:\*\*)?(?:Tái chế được những gì)/i.test(trimmed)) {
      currentSection = 5;
      s5Lines.push(trimmed);
      continue;
    }

    // Check if we hit an outro paragraph after section 5
    if (currentSection === 5 && (trimmed.startsWith('Hãy thử') || trimmed.startsWith('Nếu bạn') || trimmed.startsWith('Chúc bạn') || trimmed.startsWith('🌍'))) {
      currentSection = 6;
      outroLines.push(trimmed);
      continue;
    }

    if (currentSection === 0) introLines.push(trimmed);
    else if (currentSection === 1) s1Lines.push(trimmed);
    else if (currentSection === 2) s2Lines.push(trimmed);
    else if (currentSection === 3) s3Lines.push(trimmed);
    else if (currentSection === 4) s4Lines.push(trimmed);
    else if (currentSection === 5) s5Lines.push(trimmed);
    else outroLines.push(trimmed);
  }

  // Parse Section 1
  const s1Text = s1Lines.join(' ');
  const itemNameMatch = s1Text.match(/(?:Tên cụ thể|Tên món đồ|Tên|Vật phẩm|là):\s*\*\*?([^*\n]+)\*\*?/i) ||
    s1Text.match(/:\s*\*\*?([^*\n]+)\*\*?/);
  const materialMatch = s1Text.match(/(?:Chất liệu|cấu tạo|Chất liệu chính|Chất liệu cấu tạo):\s*\*\*?([^*\n]+)\*\*?/i);

  // Parse Section 2
  const s2Text = s2Lines.join(' ');
  const classMatch = s2Text.match(/(?:Phân loại chuẩn|Nhóm phân loại|Phân loại|Chất thải):\s*\*\*?([^*\n]+)\*\*?/i) ||
    s2Text.match(/:\s*\*\*?([^*\n]+)\*\*?/);
  const binColorMatch = s2Text.match(/(?:Màu thùng|Thùng rác|Thùng rác quy định|Màu thùng rác):\s*\*\*?([^*\n]+)\*\*?/i);

  // Parse Section 3 (Action steps)
  const actionSteps = s3Lines
    .filter((l) => l.trim().startsWith('•') || l.trim().startsWith('-') || /Bước\s*\d+/i.test(l))
    .map((l) => l.replace(/^[•\-\*]\s*/, '').replace(/\*\*/g, '').trim())
    .filter(Boolean);

  // Parse Section 4
  const s4Text = s4Lines.join(' ');
  const canRecycle = !/không thể tái chế/i.test(s4Text);
  const recStatusMatch = s4Text.match(/(?:Trạng thái|Khả năng tái chế):\s*\*\*?([^*\n]+)\*\*?/i);

  // Parse Section 5 (Recycling products)
  const recyclingProducts = s5Lines
    .filter((l) => l.trim().startsWith('•') || l.trim().startsWith('-') || l.trim().startsWith('🔄') || l.trim().startsWith('*'))
    .map((l) => l.replace(/^[•\-\*🔄]\s*/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length > 2 && !l.toLowerCase().includes('tái chế được những gì'));

  return {
    rawIntro: introLines.filter(Boolean).join('\n'),
    rawOutro: outroLines.filter(Boolean).join('\n'),
    itemName: itemNameMatch ? itemNameMatch[1].trim() : 'Vật phẩm rác sinh hoạt',
    wasteName: itemNameMatch ? itemNameMatch[1].trim() : 'Rác thải',
    materialType: materialMatch ? materialMatch[1].trim() : s1Text.replace(/1[️⃣\.]|Đó là rác thải gì/gi, '').replace(/\*\*/g, '').trim(),
    wasteClassification: classMatch ? classMatch[1].trim() : 'Chất thải rắn có thể tái chế',
    binColor: binColorMatch ? binColorMatch[1].trim() : (s2Text.includes('xanh') ? 'Thùng rác Xanh lá' : s2Text.includes('đỏ') ? 'Thùng rác Đỏ' : 'Thùng rác Vàng / Trắng'),
    actionSteps: actionSteps.length > 0 ? actionSteps : [
      'Bước 1: Làm sạch cặn chất lỏng hoặc thức ăn bên trong.',
      'Bước 2: Tách riêng các bộ phận khác chất liệu (nắp, nhãn dán).',
      'Bước 3: Bóp xẹp hoặc nén nhỏ để giảm diện tích lưu trữ.',
      'Bước 4: Bỏ vào đúng thùng rác quy định hoặc đưa cho điểm thu gom.',
    ],
    canRecycle,
    recyclabilityStatus: recStatusMatch ? recStatusMatch[1].trim() : (canRecycle ? 'Có thể tái chế hoàn toàn (90 - 100%)' : 'Không thể tái chế thông thường'),
    recyclingProducts: recyclingProducts.length > 0 ? recyclingProducts : [
      'Hạt nguyên liệu tái sinh cho chuỗi cung ứng công nghiệp',
      'Nguyên liệu kéo sợi dệt may hoặc bao bì thân thiện',
      'Đúc thỏi thành phẩm ứng dụng kinh tế tuần hoàn',
    ],
  };
}

export default function FormattedChatMessage({ content, isUser }: FormattedChatMessageProps) {
  if (isUser) {
    return <span className="whitespace-pre-wrap leading-relaxed">{content}</span>;
  }

  // Check if message should be transformed into rich visual UI card
  const parsedWasteData = tryParseWasteInsight(content);
  if (parsedWasteData) {
    return <WasteInsightCard data={parsedWasteData} />;
  }

  // Parse lines for general text responses
  const lines = content.split('\n');

  const formatInlineText = (text: string) => {
    // Replace **bold** with <strong>
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);

    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        return (
          <strong key={index} className="font-extrabold text-slate-900">
            {inner}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        const inner = part.slice(1, -1);
        return (
          <em key={index} className="italic text-slate-800">
            {inner}
          </em>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        const inner = part.slice(1, -1);
        return (
          <code
            key={index}
            className="px-1.5 py-0.5 rounded-md bg-slate-100 text-emerald-800 font-mono text-[11px] font-bold border border-slate-200"
          >
            {inner}
          </code>
        );
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-slate-800 text-xs sm:text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();

        // Empty line
        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        // Section Headers starting with emoji numbers like 1️⃣, 2️⃣, 3️⃣, 4️⃣, 5️⃣ or 1., 2.
        const isCoreHeader = /^(?:[1-5]️⃣|\b[1-5]\.)\s*\*\*(.*?)\*\*(.*)/.exec(trimmed);
        if (isCoreHeader) {
          const numberSymbol = trimmed.slice(0, 3).trim();
          const title = isCoreHeader[1];
          const rest = isCoreHeader[2];
          return (
            <div
              key={lineIdx}
              className="mt-3.5 mb-1.5 pt-2 border-t border-slate-100 first:border-0 first:pt-0"
            >
              <div className="flex items-center gap-2 font-black text-slate-900 text-xs sm:text-sm text-emerald-950">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-emerald-600 text-white text-[11px] font-black shadow-2xs">
                  {numberSymbol.replace('️⃣', '')}
                </span>
                <span className="font-bold text-slate-900">{title}</span>
                {rest && <span className="text-slate-600 font-normal">{formatInlineText(rest)}</span>}
              </div>
            </div>
          );
        }

        // Bullet list points starting with • or - or *
        if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const textWithoutBullet = trimmed.replace(/^[•\-\*]\s*/, '');
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1 my-0.5">
              <span className="text-emerald-600 font-bold mt-0.5 select-none">•</span>
              <div className="flex-1 text-slate-700 leading-relaxed font-normal">
                {formatInlineText(textWithoutBullet)}
              </div>
            </div>
          );
        }

        // Title bold lines like 🤖 **Tiêu đề**
        if (trimmed.startsWith('🤖') || trimmed.startsWith('🔋') || trimmed.startsWith('🧴') || trimmed.startsWith('📦') || trimmed.startsWith('🌱')) {
          return (
            <div
              key={lineIdx}
              className="font-bold text-slate-900 text-xs sm:text-sm pb-1 border-b border-emerald-100/80 mb-2 flex items-center gap-1.5"
            >
              {formatInlineText(trimmed)}
            </div>
          );
        }

        // Standard paragraph line
        return (
          <p key={lineIdx} className="text-slate-700 leading-relaxed">
            {formatInlineText(line)}
          </p>
        );
      })}
    </div>
  );
}
