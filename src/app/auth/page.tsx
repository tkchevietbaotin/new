'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEcoStore } from '@/lib/store';
import {
  Leaf,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Server,
  KeyRound,
} from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const { loginWithServer, registerWithServer } = useEcoStore();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const resetFormState = (registerMode: boolean) => {
    setIsRegister(registerMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    setErrorCode(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setErrorCode(null);

    if (isRegister) {
      // Validate Registration
      if (!name.trim()) {
        setErrorMessage('Vui lòng nhập Họ và tên của bạn.');
        return;
      }
      if (!identifier.trim()) {
        setErrorMessage('Vui lòng nhập Email hoặc Tên tài khoản mong muốn.');
        return;
      }
      if (!password || password.length < 6) {
        setErrorMessage('Mật khẩu bảo mật phải có ít nhất 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Mật khẩu xác nhận không trùng khớp. Vui lòng nhập lại!');
        return;
      }

      setLoading(true);
      const res = await registerWithServer(name.trim(), identifier.trim(), password);
      setLoading(false);

      if (!res.success) {
        setErrorMessage(res.error || 'Đăng ký tài khoản thất bại.');
        return;
      }

      setSuccessMessage('Đăng ký tài khoản thành công! Dữ liệu đã lưu lên Server. Đang chuyển hướng...');
      setTimeout(() => {
        router.push('/scan');
      }, 900);
    } else {
      // Validate Login
      if (!identifier.trim()) {
        setErrorMessage('Vui lòng nhập Email hoặc Tên tài khoản đã đăng ký.');
        return;
      }
      if (!password) {
        setErrorMessage('Vui lòng nhập Mật khẩu đăng nhập.');
        return;
      }

      setLoading(true);
      const res = await loginWithServer(identifier.trim(), password);
      setLoading(false);

      if (!res.success) {
        setErrorMessage(res.error || 'Đăng nhập không thành công.');
        if (res.error?.includes('chưa được tạo')) {
          setErrorCode('NOT_FOUND');
        } else if (res.error?.includes('Mật khẩu không chính xác')) {
          setErrorCode('WRONG_PASSWORD');
        }
        return;
      }

      setSuccessMessage(`Đăng nhập thành công! Chào mừng ${res.user?.name || 'bạn'} trở lại.`);
      setTimeout(() => {
        router.push('/scan');
      }, 600);
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 sm:py-10 space-y-6 animate-in fade-in duration-200">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/25">
          <Leaf className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {isRegister ? 'Tạo Tài Khoản Mới' : 'Đăng Nhập Hệ Thống'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Xác thực bảo mật tập trung qua máy chủ EcoScan AI
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-slate-100/90 p-1 rounded-2xl border border-slate-200 shadow-inner">
        <button
          type="button"
          onClick={() => resetFormState(false)}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            !isRegister
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Đăng Nhập
        </button>
        <button
          type="button"
          onClick={() => resetFormState(true)}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            isRegister
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Đăng Ký Tài Khoản
        </button>
      </div>

      {/* Notification Alerts */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-xs leading-relaxed animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1.5 flex-1">
            <p className="font-bold">{errorMessage}</p>
            {errorCode === 'NOT_FOUND' && (
              <button
                type="button"
                onClick={() => resetFormState(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 underline mt-1"
              >
                <span>Chuyển sang form Đăng Ký ngay</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Auth Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-xl space-y-5 bg-white/95">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name (Registration only) */}
          {isRegister && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Họ và tên của bạn:
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  required
                />
              </div>
            </div>
          )}

          {/* Identifier (Email / Username) */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {isRegister ? 'Email hoặc Tên tài khoản:' : 'Email hoặc Tên tài khoản đã tạo:'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder={isRegister ? 'baotin@gmail.com hoặc baotin' : 'Nhập đúng email hoặc tên tài khoản'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                required
              />
            </div>
            {!isRegister && (
              <p className="text-[11px] text-slate-400 mt-1">
                * Chỉ những tài khoản đã tạo trên máy chủ mới có thể đăng nhập.
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Mật khẩu:
              </label>
              {isRegister && (
                <span className="text-[10px] text-slate-400">Tối thiểu 6 ký tự</span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Registration only) */}
          {isRegister && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Xác nhận lại mật khẩu:
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Nhập lại mật khẩu giống bên trên"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Đang xử lý trên Server...</span>
              </span>
            ) : (
              <>
                <span>{isRegister ? 'Tạo Tài Khoản & Lưu Lên Server' : 'Đăng Nhập'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Server & Security Info Box */}
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-slate-600 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <Server className="w-4 h-4 text-emerald-600" />
            <span>Xác thực Server Tập Trung:</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Mọi tài khoản được đồng bộ và lưu trữ trực tiếp trên máy chủ. Người dùng bắt buộc phải đăng ký trước và nhập chính xác tên tài khoản cùng mật khẩu để được cấp quyền truy cập.
          </p>
        </div>

        {/* Switch Register / Login Footnote */}
        <div className="text-center pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => resetFormState(!isRegister)}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-bold transition-colors"
          >
            {isRegister
              ? 'Đã có tài khoản? Nhấn để Đăng nhập'
              : 'Chưa có tài khoản? Nhấn để Đăng ký ngay'}
          </button>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Bảo mật dữ liệu tài khoản theo tiêu chuẩn EcoScan AI</span>
      </div>
    </div>
  );
}
