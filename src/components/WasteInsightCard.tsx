'use client';

import React, { useState } from 'react';
import {
  Recycle,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Leaf,
  Layers,
  Box,
  Copy,
  Check,
  MapPin,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import Link from 'next/link';

export interface WasteInsightData {
  itemName?: string;
  wasteName?: string;
  materialType?: string;
  wasteClassification?: string;
  binColor?: string;
  actionSteps?: string[];
  canRecycle?: boolean | string;
  recyclabilityStatus?: string;
  recyclingProducts?: string[];
  rawIntro?: string;
  rawOutro?: string;
}

export default function WasteInsightCard({ data }: { data: WasteInsightData }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = [
      `1. Đó là rác thải gì: ${data.itemName || data.wasteName || 'Rác thải sinh hoạt'} (${data.materialType || 'Chất liệu hỗn hợp'})`,
      `2. Chất thải loại gì: ${data.wasteClassification || 'Chất thải phân loại theo quy định BVMT'} - Màu thùng rác: ${data.binColor || 'Thùng rác quy chuẩn'}`,
      `3. Cần làm gì với nó:\n${(data.actionSteps || []).map((s, i) => `   - ${s}`).join('\n')}`,
      `4. Có thể tái chế được không: ${data.recyclabilityStatus || (data.canRecycle ? 'Có thể tái chế' : 'Không thể tái chế thông thường')}`,
      `5. Tái chế được những gì:\n${(data.recyclingProducts || []).map((p, i) => `   - ${p}`).join('\n')}`,
    ].join('\n\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine bin color styling
  const getBinStyle = (binText: string = '') => {
    const lower = binText.toLowerCase();
    if (lower.includes('vàng') || lower.includes('trắng') || lower.includes('tái chế')) {
      return {
        bg: 'bg-amber-500',
        lightBg: 'bg-amber-50',
        text: 'text-amber-900',
        border: 'border-amber-300',
        label: 'Thùng Vàng / Trắng (Rác Tái Chế)',
        badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
      };
    }
    if (lower.includes('xanh') || lower.includes('hữu cơ')) {
      return {
        bg: 'bg-emerald-600',
        lightBg: 'bg-emerald-50',
        text: 'text-emerald-900',
        border: 'border-emerald-300',
        label: 'Thùng Xanh Lá (Rác Hữu Cơ)',
        badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      };
    }
    if (lower.includes('đỏ') || lower.includes('nguy hại')) {
      return {
        bg: 'bg-rose-600',
        lightBg: 'bg-rose-50',
        text: 'text-rose-900',
        border: 'border-rose-300',
        label: 'Thùng Đỏ (Rác Nguy Hại)',
        badgeBg: 'bg-rose-100 text-rose-800 border-rose-300',
      };
    }
    return {
      bg: 'bg-slate-600',
      lightBg: 'bg-slate-50',
      text: 'text-slate-900',
      border: 'border-slate-300',
      label: 'Thùng Xám / Đen (Rác Vô Cơ Còn Lại)',
      badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
    };
  };

  const binStyle = getBinStyle(data.binColor || data.wasteClassification);

  // Recyclability styling
  const isRecyclable =
    typeof data.canRecycle === 'boolean'
      ? data.canRecycle
      : typeof data.canRecycle === 'string'
      ? !data.canRecycle.toLowerCase().includes('không')
      : true;

  const renderCleanText = (text: string) =>
    text.split('\n').map((line, idx) => {
      const cleaned = line.replace(/^#{1,4}\s+/, '').trim();
      if (!cleaned) return null;
      const parts = cleaned.split(/(\*\*[^*]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g);
      return (
        <p key={idx} className="leading-relaxed">
          {parts.map((p, i) => {
            if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
              return <strong key={i} className="font-bold text-slate-900">{p.slice(2, -2)}</strong>;
            }
            if (p.startsWith('*') && p.endsWith('*') && p.length > 2) {
              return <em key={i} className="italic">{p.slice(1, -1)}</em>;
            }
            if (p.startsWith('`') && p.endsWith('`') && p.length > 2) {
              return <code key={i} className="px-1 py-0.5 rounded bg-slate-100 font-mono text-[11px]">{p.slice(1, -1)}</code>;
            }
            return <React.Fragment key={i}>{p}</React.Fragment>;
          })}
        </p>
      );
    });

  return (
    <div className="w-full space-y-3.5 my-2">
      {/* Optional Intro Message */}
      {data.rawIntro && (
        <div className="text-slate-700 leading-relaxed text-[13px] sm:text-sm space-y-1">
          {renderCleanText(data.rawIntro)}
        </div>
      )}

      {/* Main Container Card */}
      <div className="rounded-2xl border border-emerald-200/90 bg-white/95 shadow-md overflow-hidden transition-all hover:shadow-lg">
        {/* Card Header Banner */}
        <div className="px-4 py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-forest-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-white/20 backdrop-blur-xs">
              <Sparkles className="w-4 h-4 text-emerald-200" />
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-wide">
              Bảng Phân Tích 5 Chỉ Số Môi Trường
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
              title="Sao chép toàn bộ thông tin"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 5 Core Waste Insights Grid & Sections */}
        <div className="p-3.5 sm:p-5 space-y-3.5">
          {/* 1. ĐÓ LÀ RÁC THẢI GÌ */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <span className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                1
              </span>
              <span className="uppercase tracking-wider text-[11px] text-slate-600">Đó là rác thải gì:</span>
              <span className="font-black text-emerald-950 text-xs sm:text-sm">
                {data.itemName || data.wasteName || 'Vật phẩm sinh hoạt'}
              </span>
            </div>
            {data.materialType && (
              <div className="pl-7 text-[11px] sm:text-xs text-slate-600 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span><b>Cấu tạo chất liệu:</b> {data.materialType}</span>
              </div>
            )}
          </div>

          {/* 2. CHẤT THẢI LOẠI GÌ & THÙNG RÁC QUY ĐỊNH */}
          <div className={`p-3 rounded-xl ${binStyle.lightBg} border ${binStyle.border} space-y-2`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <span className="w-5 h-5 rounded-md bg-teal-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                  2
                </span>
                <span className="uppercase tracking-wider text-[11px] text-slate-600">Chất thải loại gì:</span>
                <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                  {data.wasteClassification || 'Chất thải rắn sinh hoạt theo Luật BVMT'}
                </span>
              </div>

              {/* Visual Bin Color Badge */}
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold text-[11px] ${binStyle.badgeBg} self-start sm:self-auto shadow-2xs`}>
                <span className={`w-2.5 h-2.5 rounded-full ${binStyle.bg} ring-2 ring-white`} />
                <span>{data.binColor || binStyle.label}</span>
              </div>
            </div>
          </div>

          {/* 3. CẦN LÀM GÌ VỚI NÓ (QUY TRÌNH TỪNG BƯỚC) */}
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-50 to-emerald-50/40 border border-slate-200 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                3
              </span>
              <span className="uppercase tracking-wider text-[11px] text-slate-600">
                Cần làm gì với nó (Quy trình chuẩn):
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 pl-1 sm:pl-7">
              {data.actionSteps && data.actionSteps.length > 0 ? (
                data.actionSteps.map((step, idx) => {
                  const cleanStep = step.replace(/^Bước\s*\d+:\s*/i, '').trim();
                  return (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-white border border-slate-200/90 text-[11px] sm:text-xs text-slate-800 flex items-start gap-2 shadow-2xs"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0">
                        B{idx + 1}
                      </span>
                      <span className="leading-relaxed">{cleanStep}</span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-slate-500 italic pl-1">
                  Làm sạch cặn bẩn, tách riêng các bộ phận khác chất liệu và bỏ đúng thùng rác quy chuẩn.
                </div>
              )}
            </div>
          </div>

          {/* 4 & 5. GRID: KHẢ NĂNG TÁI CHẾ + SẢN PHẨM TÁI SINH */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 4. CÓ THỂ TÁI CHẾ ĐƯỢC KHÔNG */}
            <div className="p-3 rounded-xl bg-white border border-slate-200/90 space-y-2 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                  4
                </span>
                <span className="uppercase tracking-wider text-[10px] text-slate-500">Khả năng tái chế:</span>
              </div>

              <div className="space-y-1.5 pl-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-black border ${
                      isRecyclable
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border-rose-300'
                    }`}
                  >
                    {isRecyclable ? 'TÁI CHẾ ĐƯỢC ♻️' : 'KHÔNG TÁI CHẾ ĐƯỢC ⛔'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {data.recyclabilityStatus ||
                    (isRecyclable
                      ? 'Có thể tái chế hoàn toàn qua dây chuyền nghiền và tái sinh hạt nguyên liệu.'
                      : 'Cần phân loại vào nhóm rác vô cơ còn lại hoặc chất thải nguy hại chuyên biệt.')}
                </p>
              </div>
            </div>

            {/* 5. TÁI CHẾ ĐƯỢC NHỮNG GÌ? */}
            <div className="p-3 rounded-xl bg-white border border-slate-200/90 space-y-2 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <span className="w-5 h-5 rounded-md bg-amber-600 text-white flex items-center justify-center text-[11px] font-black shrink-0">
                  5
                </span>
                <span className="uppercase tracking-wider text-[10px] text-slate-500">Tái chế thành cái gì:</span>
              </div>

              <div className="space-y-1 pl-1">
                {data.recyclingProducts && data.recyclingProducts.length > 0 ? (
                  data.recyclingProducts.map((prod, idx) => (
                    <div
                      key={idx}
                      className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-medium flex items-center gap-1.5"
                    >
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span className="line-clamp-1">{prod.replace(/^[•\-\*]\s*/, '')}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-slate-500 italic">
                    Hạt nhựa tái sinh, thỏi kim loại đúc lại hoặc phân bón hữu cơ compost.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Footer inside Card */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tìm điểm thu gom gần nhất</span>
            </Link>

            <Link
              href="/scan"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
            >
              <span>Quét vật phẩm khác</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Optional Outro Message */}
      {data.rawOutro && (
        <div className="text-slate-600 text-xs leading-relaxed pl-1 space-y-1">
          {renderCleanText(data.rawOutro)}
        </div>
      )}
    </div>
  );
}
