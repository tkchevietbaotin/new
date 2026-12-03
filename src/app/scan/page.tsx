'use client';

import React, { useState, useEffect } from 'react';
import { useEcoStore } from '@/lib/store';
import ScanUploader from '@/components/ScanUploader';
import ScanResultCard from '@/components/ScanResultCard';
import CreatePostModal from '@/components/CreatePostModal';
import { ScanResult } from '@/types';
import { analyzeImage } from '@/lib/ai-service';
import {
  Sparkles,
  History,
  Layers,
  ChevronRight,
  TrendingDown,
  Key,
  CheckCircle2,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';

export default function ScanPage() {
  const {
    scans,
    addScanResult,
    geminiApiKey,
    setGeminiApiKey,
    openaiApiKey,
    chatModel,
    setChatModel,
  } = useEcoStore();
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [itemToShare, setItemToShare] = useState<ScanResult | null>(null);
  const [showGeminiConfig, setShowGeminiConfig] = useState(false);
  const [tempKey, setTempKey] = useState('');

  useEffect(() => {
    setTempKey(geminiApiKey);
  }, [geminiApiKey]);

  const handleSaveGeminiConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiApiKey(tempKey.trim());
    setShowGeminiConfig(false);
  };

  // Auto-scan if user clicked a sample from /dataset page
  useEffect(() => {
    try {
      const storedSample = localStorage.getItem('ecoscan_direct_sample');
      if (storedSample) {
        localStorage.removeItem('ecoscan_direct_sample');
        const parsed = JSON.parse(storedSample);
        if (parsed.url) {
          setIsScanning(true);
          analyzeImage({
            imageBase64: parsed.url,
            fileName: parsed.fileName,
            apiKey: geminiApiKey,
            openaiApiKey: openaiApiKey,
          }).then((res) => {
            const saved = addScanResult(res);
            setCurrentResult(saved);
            setIsScanning(false);
          });
        }
      }
    } catch (e) {
      console.warn(e);
    }
  }, [geminiApiKey, openaiApiKey, addScanResult]);

  const handleScanComplete = (result: ScanResult) => {
    // Add to global store & award points
    const saved = addScanResult(result);
    setCurrentResult(saved);
  };

  const handleShareToCommunity = (result: ScanResult) => {
    setItemToShare(result);
    setShareModalOpen(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Vision Studio 2026</span>
          {geminiApiKey ? (
            <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">
              Google Gemini Vision ({chatModel || 'gemini-2.5-flash'})
            </span>
          ) : openaiApiKey ? (
            <span className="text-[10px] bg-teal-600 text-white px-2 py-0.5 rounded-full font-bold">
              ChatGPT Vision
            </span>
          ) : (
            <span className="text-[10px] bg-amber-600 text-white px-2 py-0.5 rounded-full font-bold">
              Chưa nhập Gemini Key
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Quét & Phân Loại Rác Bằng Gemini AI
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Nhận diện trực tiếp vật thể bằng trí tuệ nhân tạo Google Gemini Vision — chính xác từng loại rác, chất liệu và hướng dẫn tái chế.
        </p>

        {/* Direct Gemini Vision Configuration Bar */}
        <div className="pt-2 max-w-xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowGeminiConfig(!showGeminiConfig)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-xs font-bold transition-all shadow-xs cursor-pointer ${
                geminiApiKey
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
              }`}
            >
              {geminiApiKey ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Key className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>
                {geminiApiKey
                  ? `Gemini Vision Đang Bật (${chatModel || 'gemini-2.5-flash'}) • Đổi cấu hình`
                  : 'Nhập Gemini API Key để quét nhận dạng trực tiếp'}
              </span>
              <SlidersHorizontal className="w-3 h-3 ml-0.5" />
            </button>
          </div>

          {(showGeminiConfig || !geminiApiKey) && (
            <form
              onSubmit={handleSaveGeminiConfig}
              className="mt-3 p-4 rounded-2xl bg-white border border-emerald-200 shadow-md text-left space-y-3 animate-in fade-in slide-in-from-top-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Cấu hình Quét Hình Ảnh Trực Tiếp Bằng Google Gemini</span>
                </span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-teal-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>Lấy key miễn phí</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <input
                    type="password"
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder="Dán Google Gemini API Key (AIzaSy...)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                  />
                </div>
                <div>
                  <select
                    value={chatModel.startsWith('gemini') ? chatModel : 'gemini-3.5-flash-lite'}
                    onChange={(e) => setChatModel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                  >
                    <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Khuyên dùng - Nhanh & Ổn định)</option>
                    <option value="gemini-flash-lite-latest">Gemini Flash Lite Latest</option>
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                    <option value="gemini-flash-latest">Gemini Flash Latest</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] text-slate-500">
                  Key chỉ lưu trên trình duyệt của bạn, dùng trực tiếp cho cả Quét AI & EcoBot.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {geminiApiKey && (
                    <button
                      type="button"
                      onClick={() => {
                        setTempKey('');
                        setGeminiApiKey('');
                      }}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Xóa Key
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Lưu & Kích hoạt Gemini
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Main Scanner or Result Card */}
      {currentResult ? (
        <ScanResultCard
          result={currentResult}
          onReset={() => setCurrentResult(null)}
          onShareToCommunity={handleShareToCommunity}
        />
      ) : (
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-lg">
          <ScanUploader
            onScanComplete={handleScanComplete}
            isScanning={isScanning}
            setIsScanning={setIsScanning}
          />
        </div>
      )}

      {/* Recent Scans History Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600" />
            <span>Lịch sử các lần quét gần đây</span>
          </h3>
          <span className="text-xs text-slate-400 font-medium">
            {scans.length} vật phẩm đã phân loại
          </span>
        </div>

        {scans.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 text-slate-400 text-sm">
            Chưa có lần quét nào. Hãy thử tải lên một món đồ ở trên!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {scans.slice(0, 6).map((scan) => (
              <div
                key={scan.id}
                onClick={() => setCurrentResult(scan)}
                className="p-3.5 rounded-2xl glass-card border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group"
              >
                <img
                  src={scan.imageUrl}
                  alt={scan.itemName}
                  className="w-14 h-14 rounded-xl object-cover group-hover:scale-105 transition-transform flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                      {scan.category}
                    </span>
                    <span className="text-[10px] text-slate-400">{scan.timestamp}</span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate group-hover:text-emerald-700 mt-1">
                    {scan.itemName}
                  </h4>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                    <span>Eco Score: <strong>{scan.ecoScore}/100</strong></span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                      <TrendingDown className="w-3 h-3" /> {scan.co2SavedKg}kg CO₂
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Modal */}
      {itemToShare && (
        <CreatePostModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          defaultScanItem={itemToShare.itemName}
          defaultImage={itemToShare.imageUrl}
        />
      )}
    </div>
  );
}
