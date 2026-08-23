import React, { useState } from 'react';
import { 
  ShieldCheck, 
  KeyRound, 
  Eye, 
  EyeOff, 
  X, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { SUPER_ADMIN_CODE, PortalUserSession } from '../types';

interface SuperAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: PortalUserSession) => void;
}

export const SuperAdminModal: React.FC<SuperAdminModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [adminCode, setAdminCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const clean = adminCode.trim();
    if (!clean) {
      setError('Silakan ketikkan kode unik Super Admin.');
      return;
    }

    if (clean === SUPER_ADMIN_CODE) {
      setSuccess('Kode Super Admin valid! Hak akses penuh diaktifkan.');
      setTimeout(() => {
        const adminSession: PortalUserSession = {
          role: 'super_admin',
          name: 'Super Admin (Pustakawan Utama)',
          uniqueCode: SUPER_ADMIN_CODE,
          email: 'akhmadtaufik2184@gmail.com',
          enteredAt: new Date().toISOString(),
          isSuperAdmin: true,
          institutionName: 'Perpustakaan Digital Mandiri',
        };
        onSuccess(adminSession);
        onClose();
      }, 700);
    } else {
      setError('Kode unik salah. Silakan periksa kembali kode unik Super Admin Anda.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 text-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-slide-up">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">Verifikasi Super Admin</h3>
              <p className="text-xs text-slate-400">Masukkan kode unik untuk membuka otoritas penuh</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          
          {error && (
            <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Kode Unik Super Admin *</span>
            </label>

            <div className="relative">
              <input
                type={showCode ? 'text' : 'password'}
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Masukkan kode unik Super Admin..."
                autoFocus
                className="w-full pl-3.5 pr-10 py-2.5 bg-slate-950/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCode(!showCode)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer p-1"
                title={showCode ? 'Sembunyikan kode' : 'Tampilkan kode'}
              >
                {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verifikasi Akses</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
