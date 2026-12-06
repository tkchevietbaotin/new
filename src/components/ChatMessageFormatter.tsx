'use client';

import React from 'react';
import WasteInsightCard, { WasteInsightData } from './WasteInsightCard';

interface FormattedChatMessageProps {
  content: string;
  isUser?: boolean;
}

/**
 * Render inline Markdown (**bold**, *italic*, `code`) cleanly
 */
export function formatInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 text-emerald-800 font-mono text-[11px] font-semibold border border-slate-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

/**
 * Clean Markdown block renderer for general chatbot replies & intros
 */
export function MarkdownBlockRenderer({ content }: { content: string }) {
  const lines = content.split('\n');

  return (
    <div className="space-y-2 text-slate-800 text-[13px] sm:text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={lineIdx} className="h-1" />;
        }

        // Markdown Headings: ###, ##, #
        const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const headingText = headingMatch[2];
          return (
            <div
              key={lineIdx}
              className={`font-extrabold text-emerald-950 tracking-tight pt-2 first:pt-0 ${
                level <= 2
                  ? 'text-sm sm:text-base border-b border-emerald-100 pb-1'
                  : 'text-[13px] sm:text-sm text-emerald-800'
              }`}
            >
              {formatInlineMarkdown(headingText)}
            </div>
          );
        }

        // Core numbered emoji headers: 1️⃣ **...**
        const coreEmojiHeader = /^([1-5]️⃣)\s*\*\*(.*?)\*\*(.*)$/.exec(trimmed);
        if (coreEmojiHeader) {
          return (
            <div
              key={lineIdx}
              className="mt-3 mb-1 pt-2 border-t border-slate-100 first:border-0 first:pt-0"
            >
              <div className="flex items-center gap-2 font-bold text-slate-900 text-xs sm:text-sm">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-emerald-600 text-white text-[11px] font-black shadow-2xs">
                  {coreEmojiHeader[1].replace('️⃣', '')}
                </span>
                <span>{coreEmojiHeader[2]}</span>
                {coreEmojiHeader[3] && (
                  <span className="text-slate-600 font-normal">
                    {formatInlineMarkdown(coreEmojiHeader[3])}
                  </span>
                )}
              </div>
            </div>
          );
        }

        // Numbered list items: 1. **...** or 1. ...
        const numberedMatch = /^(\d+)\.\s+(.+)$/.exec(trimmed);
        if (numberedMatch) {
          return (
            <div key={lineIdx} className="flex items-start gap-2.5 pl-1 my-1">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center justify-center mt-0.5">
                {numberedMatch[1]}
              </span>
              <div className="flex-1 text-slate-700 leading-relaxed">
                {formatInlineMarkdown(numberedMatch[2])}
              </div>
            </div>
          );
        }

        // Bullet list items: •, -, *
        if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const textWithoutBullet = trimmed.replace(/^[•\-\*]\s+/, '');
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-2 my-0.5">
              <span className="text-emerald-600 font-bold mt-0.5 select-none">•</span>
              <div className="flex-1 text-slate-700 leading-relaxed">
                {formatInlineMarkdown(textWithoutBullet)}
              </div>
            </div>
          );
        }

        // Title lines starting with common eco emojis
        if (/^(?:🤖|🔋|🧴|📦|🌱|♻️|💡|🌍)/.test(trimmed)) {
          return (
            <div
              key={lineIdx}
              className="font-bold text-slate-900 text-xs sm:text-sm pb-1 border-b border-emerald-100/80 mb-1.5"
            >
              {formatInlineMarkdown(trimmed)}
            </div>
          );
        }

        return (
          <p key={lineIdx} className="text-slate-700 leading-relaxed">
            {formatInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </div>
  );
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

  const stripPrefix = /^(?:#{1,4}\s*)?(?:\*\*)?/;

  for (const line of lines) {
    const trimmed = line.trim();
    const cleanedForHeader = trimmed.replace(stripPrefix, '');

    if (/^(?:1️⃣|\b1\.)\s*(?:\*\*)?(?:Đó là rác thải gì)/i.test(cleanedForHeader)) {
      currentSection = 1;
      s1Lines.push(trimmed);
      continue;
    }
    if (/^(?:2️⃣|\b2\.)\s*(?:\*\*)?(?:Chất thải loại gì)/i.test(cleanedForHeader)) {
      currentSection = 2;
      s2Lines.push(trimmed);
      continue;
    }
    if (/^(?:3️⃣|\b3\.)\s*(?:\*\*)?(?:Cần làm gì với nó)/i.test(cleanedForHeader)) {
      currentSection = 3;
      s3Lines.push(trimmed);
      continue;
    }
    if (/^(?:4️⃣|\b4\.)\s*(?:\*\*)?(?:Có thể tái chế)/i.test(cleanedForHeader)) {
      currentSection = 4;
      s4Lines.push(trimmed);
      continue;
    }
    if (/^(?:5️⃣|\b5\.)\s*(?:\*\*)?(?:Tái chế được những gì)/i.test(cleanedForHeader)) {
      currentSection = 5;
      s5Lines.push(trimmed);
      continue;
    }

    if (
      currentSection === 5 &&
      (trimmed.startsWith('Hãy thử') ||
        trimmed.startsWith('Nếu bạn') ||
        trimmed.startsWith('Chúc bạn') ||
        trimmed.startsWith('🌍') ||
        trimmed.startsWith('🌟') ||
        trimmed.startsWith('---'))
    ) {
      currentSection = 6;
      if (!trimmed.startsWith('---')) outroLines.push(trimmed);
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

  // Nếu không tách được ít nhất 2 mục, trả về null để dùng MarkdownBlockRenderer thay vì dồn vào rawIntro
  const populatedSections = [s1Lines, s2Lines, s3Lines, s4Lines, s5Lines].filter((arr) => arr.length > 0).length;
  if (populatedSections < 2) {
    return null;
  }

  // Parse Section 1
  const s1Text = s1Lines.join(' ');
  const itemNameMatch =
    s1Text.match(/(?:Tên cụ thể|Tên món đồ|Tên|Vật phẩm|Đó là|là):\s*\*\*?([^*\n]+)\*\*?/i) ||
    s1Text.match(/:\s*\*\*?([^*\n]+)\*\*?/);
  const materialMatch = s1Text.match(
    /(?:Chất liệu|cấu tạo|Chất liệu chính|Chất liệu cấu tạo):\s*\*\*?([^*\n]+)\*\*?/i
  );

  // Parse Section 2
  const s2Text = s2Lines.join(' ');
  const classMatch =
    s2Text.match(/(?:Phân loại chuẩn|Nhóm phân loại|Phân loại|Chất thải):\s*\*\*?([^*\n]+)\*\*?/i) ||
    s2Text.match(/:\s*\*\*?([^*\n]+)\*\*?/);
  const binColorMatch = s2Text.match(
    /(?:Màu thùng rác\/Nơi tập kết|Màu thùng|Thùng rác quy định|Thùng rác|Màu thùng rác):\s*\*\*?([^*\n]+)\*\*?/i
  );

  // Parse Section 3 (Action steps)
  const actionSteps = s3Lines
    .slice(1)
    .filter((l) => l.trim().startsWith('•') || l.trim().startsWith('-') || l.trim().startsWith('*') || /^\d+\./.test(l.trim()) || /Bước\s*\d+/i.test(l))
    .map((l) => l.replace(/^[•\-\*]\s*/, '').replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim())
    .filter(Boolean);

  // Parse Section 4
  const s4Text = s4Lines.join(' ');
  const canRecycle = !/không thể tái chế/i.test(s4Text) || /có thể/i.test(s4Text);
  const recStatusMatch = s4Text.match(
    /(?:Trạng thái|Khả năng tái chế|Tỷ lệ và điều kiện|Câu trả lời):\s*\*\*?([^*\n]+)\*\*?/i
  );

  // Parse Section 5 (Recycling products)
  const recyclingProducts = s5Lines
    .slice(1)
    .filter((l) => l.trim().startsWith('•') || l.trim().startsWith('-') || l.trim().startsWith('🔄') || l.trim().startsWith('*') || /^\d+\./.test(l.trim()))
    .map((l) => l.replace(/^[•\-\*🔄]\s*/, '').replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length > 2 && !l.toLowerCase().includes('tái chế được những gì'));

  const cleanS1Fallback = s1Lines
    .slice(1)
    .join(' ')
    .replace(/\*\*/g, '')
    .replace(/^[•\-\*]\s*/gm, '')
    .trim();

  return {
    rawIntro: introLines.filter(Boolean).join('\n'),
    rawOutro: outroLines.filter(Boolean).join('\n'),
    itemName: itemNameMatch ? itemNameMatch[1].trim() : cleanS1Fallback.slice(0, 80) || 'Vật phẩm rác sinh hoạt',
    wasteName: itemNameMatch ? itemNameMatch[1].trim() : 'Rác thải',
    materialType: materialMatch
      ? materialMatch[1].trim()
      : cleanS1Fallback || s1Text.replace(/#{1,4}|1[️⃣\.]|Đó là rác thải gì\??/gi, '').replace(/\*\*/g, '').trim(),
    wasteClassification: classMatch ? classMatch[1].trim() : 'Chất thải phân loại theo quy định BVMT',
    binColor: binColorMatch
      ? binColorMatch[1].trim()
      : s2Text.toLowerCase().includes('xanh')
      ? 'Thùng rác Xanh lá'
      : s2Text.toLowerCase().includes('đỏ')
      ? 'Thùng rác Đỏ (Nguy hại)'
      : 'Thùng rác Vàng / Trắng',
    actionSteps:
      actionSteps.length > 0
        ? actionSteps
        : [
            'Bước 1: Làm sạch cặn chất lỏng hoặc thức ăn bên trong.',
            'Bước 2: Tách riêng các bộ phận khác chất liệu (nắp, nhãn dán).',
            'Bước 3: Bóp xẹp hoặc nén nhỏ để giảm diện tích lưu trữ.',
            'Bước 4: Bỏ vào đúng thùng rác quy định hoặc đưa cho điểm thu gom.',
          ],
    canRecycle,
    recyclabilityStatus: recStatusMatch
      ? recStatusMatch[1].trim()
      : canRecycle
      ? 'Có thể tái chế (theo quy trình chuẩn)'
      : 'Không thể tái chế thông thường',
    recyclingProducts:
      recyclingProducts.length > 0
        ? recyclingProducts
        : [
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

  return <MarkdownBlockRenderer content={content} />;
}
