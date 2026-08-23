import React, { useState } from 'react';
import { 
  ShieldCheck, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Library, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  ArrowRight, 
  Database, 
  Cloud, 
  Info,
  Users,
  UserCheck,
  GraduationCap
} from 'lucide-react';
import { PortalUserSession, SUPER_ADMIN_CODE, LibraryMember, LibraryProfileSettings, DEFAULT_LIBRARY_SETTINGS } from '../types';

interface PortalGateProps {
  onEnter: (session: PortalUserSession, remember: boolean) => void;
  members: LibraryMember[];
  initialAdminCode?: string;
  librarySettings?: LibraryProfileSettings;
}

export const PortalGate: React.FC<PortalGateProps> = ({
  onEnter,
  members,
  initialAdminCode = '',
  librarySettings = DEFAULT_LIBRARY_SETTINGS,
}) => {
  const [activePortalTab, setActivePortalTab] = useState<'reader' | 'guest' | 'admin'>('reader');
  const [adminCodeInput, setAdminCodeInput] = useState(initialAdminCode);
  const [showCode, setShowCode] = useState(false);
  
  // Reader Form States
  const [readerCodeInput, setReaderCodeInput] = useState('');
  
  // Guest Form States
  const [guestName, setGuestName] = useState('');
  const [guestRole, setGuestRole] = useState<'siswa' | 'guru' | 'umum'>('siswa');

  const [rememberSession, setRememberSession] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanInput = adminCodeInput.trim();

    if (!cleanInput) {
      setErrorMessage('Silakan masukkan kode unik Super Admin.');
      return;
    }

    if (cleanInput === SUPER_ADMIN_CODE) {
      setSuccessMessage('Kode Super Admin valid! Mengarahkan ke Otoritas Penuh...');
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
        onEnter(adminSession, rememberSession);
      }, 700);
    } else {
      setErrorMessage('Kode unik Super Admin tidak sesuai. Gunakan kode unik yang sah.');
    }
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const name = guestName.trim() || 'Pengunjung Tamu';
    setSuccessMessage(`Selamat datang, ${name}! Mengarahkan ke Mode Tamu (Pratinjau Sinopsis)...`);
    setTimeout(() => {
      const guestSession: PortalUserSession = {
        role: 'guest',
        name: name,
        enteredAt: new Date().toISOString(),
        isSuperAdmin: false,
        institutionName: guestRole === 'siswa' ? 'Siswa / Peserta Didik' : guestRole === 'guru' ? 'Tenaga Pendidik' : 'Pengunjung Umum',
      };
      onEnter(guestSession, rememberSession);
    }, 600);
  };

  const handleReaderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Login with Registered Member Unique Code
    const cleanCode = readerCodeInput.trim().toUpperCase();

    if (!cleanCode) {
      setErrorMessage('Silakan masukkan kode unik anggota yang telah terdaftar.');
      return;
    }

    // Look up in members list
    const matchedMember = members.find(
      (m) => m.uniqueCode.toUpperCase() === cleanCode
    );

    if (!matchedMember) {
      setErrorMessage(`Kode unik "${cleanCode}" tidak terdaftar. Hubungi administrator/pustakawan untuk mendapatkan kode unik anggota atau gunakan Mode Tamu.`);
      return;
    }

    if (matchedMember.status === 'inactive') {
      setErrorMessage(`Status keanggotaan untuk ${matchedMember.name} (${cleanCode}) sedang dinonaktifkan oleh Administrator.`);
      return;
    }

    // Success login with member profile!
    const roleLabel = matchedMember.role === 'siswa' ? 'Siswa' : matchedMember.role === 'guru' ? 'Guru' : matchedMember.role === 'staf' ? 'Staf' : 'Umum';
    setSuccessMessage(`Selamat datang, ${matchedMember.name} (${roleLabel})! Mengarahkan ke perpustakaan...`);

    setTimeout(() => {
      const readerSession: PortalUserSession = {
        role: 'member',
        name: matchedMember.name,
        uniqueCode: matchedMember.uniqueCode,
        email: matchedMember.email,
        enteredAt: new Date().toISOString(),
        isSuperAdmin: false,
        institutionName: matchedMember.institutionOrClass || `Anggota ${roleLabel}`,
        memberId: matchedMember.id,
        memberRole: matchedMember.role,
      };
      onEnter(readerSession, rememberSession);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 flex flex-col justify-center items-center px-4 py-8 sm:px-6 relative overflow-hidden">
      {/* Background Decorative Lighting */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 border border-slate-700/80 rounded-3xl shadow-xl shadow-indigo-500/20 overflow-hidden mb-1 p-1">
            {librarySettings.logoUrl ? (
              <img 
                src={librarySettings.logoUrl} 
                alt={librarySettings.libraryName}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl flex items-center justify-center text-white">
                <Library className="w-8 h-8" />
              </div>
            )}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-indigo-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{librarySettings.institutionName || 'MTs Manbaul Islam'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              {librarySettings.libraryName || 'Perpustakaan MTs Manbaul Islam'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              Silakan pilih mode akses pembaca, mode tamu, atau super admin
            </p>
          </div>
        </div>

        {/* Portal Card Container */}
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-black/40 space-y-5">
          
          {/* 3-Role Tab Selector */}
          <div className="grid grid-cols-3 p-1 bg-slate-950/80 rounded-2xl border border-slate-800 text-[11px] sm:text-xs font-semibold gap-1">
            
            {/* 1. Akses Pembaca */}
            <button
              type="button"
              onClick={() => {
                setActivePortalTab('reader');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-2 rounded-xl transition cursor-pointer text-center ${
                activePortalTab === 'reader'
                  ? 'bg-indigo-600 text-white shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Akses Pembaca</span>
            </button>

            {/* 2. Mode Tamu */}
            <button
              type="button"
              onClick={() => {
                setActivePortalTab('guest');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-2 rounded-xl transition cursor-pointer text-center ${
                activePortalTab === 'guest'
                  ? 'bg-amber-600 text-white shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>Mode Tamu</span>
            </button>

            {/* 3. Super Admin */}
            <button
              type="button"
              onClick={() => {
                setActivePortalTab('admin');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-2 rounded-xl transition cursor-pointer text-center ${
                activePortalTab === 'admin'
                  ? 'bg-emerald-600 text-white shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Super Admin</span>
            </button>
          </div>

          {/* Feedback Messages */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-start gap-2.5 animate-shake">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs flex items-center gap-2.5 animate-pulse">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ROLE 1: AKSES PEMBACA FORM */}
          {activePortalTab === 'reader' && (
            <form onSubmit={handleReaderSubmit} className="space-y-4">
              <div className="p-3 bg-indigo-950/40 border border-indigo-800/40 rounded-2xl text-xs text-indigo-200 flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Hak Akses Pembaca:</p>
                  <p className="text-[11px] text-indigo-300 mt-0.5">
                    Dapat mengakses Katalog Utama, Buku Dipinjam, Favorit Saya, dan Riwayat Peminjaman.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Kode Unik Anggota Terdaftar *</span>
                  </span>
                </label>

                <input
                  type="text"
                  required
                  value={readerCodeInput}
                  onChange={(e) => setReaderCodeInput(e.target.value.toUpperCase())}
                  placeholder="Masukkan kode unik (cth: SISWA-1024)"
                  autoFocus
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-indigo-500/50 rounded-xl text-sm font-mono font-bold text-amber-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase tracking-wide"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Gunakan kode unik yang telah didaftarkan oleh Super Admin (contoh: SISWA-1024, GURU-2048, MHS-3091, UMUM-4820).
                </p>
              </div>

              {/* Remember Session Checkbox */}
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Ingat sesi masuk di perangkat ini</span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <BookOpen className="w-4 h-4" />
                <span>Masuk sebagai Anggota Pembaca</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* ROLE 2: MODE TAMU FORM */}
          {activePortalTab === 'guest' && (
            <form onSubmit={handleGuestSubmit} className="space-y-4">
              <div className="p-3 bg-amber-950/40 border border-amber-800/40 rounded-2xl text-xs text-amber-200 flex items-start gap-2.5">
                <Eye className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Hak Akses Mode Tamu:</p>
                  <p className="text-[11px] text-amber-300 mt-0.5">
                    Hanya dapat melihat Katalog Utama dan membaca sinopsis buku. Tidak dapat meminjam buku atau membaca secara penuh.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nama Lengkap Pengunjung Tamu (Opsional)
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="cth: Pengunjung Tamu Perpustakaan"
                  autoFocus
                  className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Kategori Pengunjung
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setGuestRole('siswa')}
                    className={`py-2 px-1 text-xs rounded-xl border font-medium text-center transition cursor-pointer ${
                      guestRole === 'siswa'
                        ? 'bg-amber-600/30 border-amber-400 text-amber-200'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Siswa
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuestRole('guru')}
                    className={`py-2 px-1 text-xs rounded-xl border font-medium text-center transition cursor-pointer ${
                      guestRole === 'guru'
                        ? 'bg-amber-600/30 border-amber-400 text-amber-200'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Guru / Dosen
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuestRole('umum')}
                    className={`py-2 px-1 text-xs rounded-xl border font-medium text-center transition cursor-pointer ${
                      guestRole === 'umum'
                        ? 'bg-amber-600/30 border-amber-400 text-amber-200'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Masyarakat Umum
                  </button>
                </div>
              </div>

              {/* Remember Session Checkbox */}
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-amber-600 focus:ring-amber-500"
                />
                <span>Ingat sesi masuk di perangkat ini</span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-amber-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <Eye className="w-4 h-4" />
                <span>Masuk Mode Tamu (Pratinjau Sinopsis)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* ROLE 3: SUPER ADMIN FORM */}
          {activePortalTab === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-2xl text-xs text-emerald-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Hak Akses Super Admin:</p>
                  <p className="text-[11px] text-emerald-300 mt-0.5">
                    Otoritas tertinggi: Akses seluruh fitur, Bank Buku, Kelola Anggota, dan Impor Cloud.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kode Unik Super Admin *</span>
                </label>

                <div className="relative">
                  <input
                    type={showCode ? 'text' : 'password'}
                    value={adminCodeInput}
                    onChange={(e) => setAdminCodeInput(e.target.value)}
                    placeholder="Masukkan kode unik Super Admin..."
                    autoFocus
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-mono tracking-wide"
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

              {/* Remember Session Checkbox */}
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Ingat sesi masuk di perangkat ini</span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Masuk sebagai Super Admin</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

        </div>

        {/* Footer Feature Highlights */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-slate-400">
          <div className="p-2.5 bg-slate-900/50 border border-slate-800/80 rounded-2xl">
            <BookOpen className="w-4 h-4 mx-auto mb-1 text-indigo-400" />
            <span>Katalog E-Book</span>
          </div>
          <div className="p-2.5 bg-slate-900/50 border border-slate-800/80 rounded-2xl">
            <Users className="w-4 h-4 mx-auto mb-1 text-sky-400" />
            <span>Akses Kode Anggota</span>
          </div>
          <div className="p-2.5 bg-slate-900/50 border border-slate-800/80 rounded-2xl">
            <Database className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
            <span>Bank Buku Digital</span>
          </div>
        </div>

      </div>
    </div>
  );
};

