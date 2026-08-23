import React, { useState, useEffect } from 'react';
import { 
  X, 
  UserPlus, 
  Sparkles, 
  RefreshCw, 
  KeyRound, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  Users, 
  Mail, 
  Phone, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Building
} from 'lucide-react';
import { LibraryMember, MemberRole } from '../types';
import { generateUniqueMemberCode } from '../utils/memberCodeGenerator';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMember: (member: LibraryMember) => void;
  existingMembers: LibraryMember[];
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  onAddMember,
  existingMembers,
}) => {
  const [role, setRole] = useState<MemberRole>('siswa');
  const [name, setName] = useState('');
  const [uniqueCode, setUniqueCode] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [institutionOrClass, setInstitutionOrClass] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [borrowLimit, setBorrowLimit] = useState<number>(5);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isCodeManuallyEdited, setIsCodeManuallyEdited] = useState(false);

  // Generate initial code when opening or when role changes (if not manually edited)
  useEffect(() => {
    if (isOpen) {
      if (!isCodeManuallyEdited || !uniqueCode) {
        const newCode = generateUniqueMemberCode(role, existingMembers);
        setUniqueCode(newCode);
      }
    } else {
      // Reset form on close
      setName('');
      setIdentifier('');
      setInstitutionOrClass('');
      setEmail('');
      setPhone('');
      setNotes('');
      setError(null);
      setIsCodeManuallyEdited(false);
    }
  }, [isOpen, role]);

  const handleRoleChange = (newRole: MemberRole) => {
    setRole(newRole);
    const newCode = generateUniqueMemberCode(newRole, existingMembers);
    setUniqueCode(newCode);
    setIsCodeManuallyEdited(false);
    
    // Set default borrow limits based on role
    if (newRole === 'guru') setBorrowLimit(10);
    else if (newRole === 'siswa') setBorrowLimit(5);
    else if (newRole === 'staf') setBorrowLimit(5);
    else setBorrowLimit(3);
  };

  const handleRegenerateCode = () => {
    const newCode = generateUniqueMemberCode(role, existingMembers);
    setUniqueCode(newCode);
    setIsCodeManuallyEdited(false);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanCode = uniqueCode.trim().toUpperCase();

    if (!cleanName) {
      setError('Nama lengkap anggota wajib diisi.');
      return;
    }

    if (!cleanCode) {
      setError('Kode unik akses pembaca wajib diisi.');
      return;
    }

    // Check duplicate code
    const isDuplicate = existingMembers.some(
      (m) => m.uniqueCode.toUpperCase() === cleanCode
    );

    if (isDuplicate) {
      setError(`Kode unik "${cleanCode}" sudah digunakan oleh anggota lain. Silakan acak kode baru.`);
      return;
    }

    const newMember: LibraryMember = {
      id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: cleanName,
      uniqueCode: cleanCode,
      role,
      identifier: identifier.trim() || undefined,
      institutionOrClass: institutionOrClass.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      status: 'active',
      registeredAt: new Date().toISOString(),
      borrowLimit,
      notes: notes.trim() || undefined,
    };

    onAddMember(newMember);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/90 text-white rounded-3xl max-w-xl w-full my-8 shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/30 border border-indigo-500/40 rounded-2xl text-indigo-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Tambah Anggota Perpustakaan</h2>
              <p className="text-xs text-slate-400">Pendaftaran pembaca dengan generate kode unik otomatis</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {error && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Pilih Kategori / Peran */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Kategori Keanggotaan *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleRoleChange('siswa')}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-xs font-semibold transition cursor-pointer gap-1.5 ${
                  role === 'siswa'
                    ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Siswa / Pelajar</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('guru')}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-xs font-semibold transition cursor-pointer gap-1.5 ${
                  role === 'guru'
                    ? 'bg-emerald-600/30 border-emerald-400 text-emerald-200 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Guru / Pendidik</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('staf')}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-xs font-semibold transition cursor-pointer gap-1.5 ${
                  role === 'staf'
                    ? 'bg-amber-600/30 border-amber-400 text-amber-200 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Staf / Karyawan</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('umum')}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-xs font-semibold transition cursor-pointer gap-1.5 ${
                  role === 'umum'
                    ? 'bg-purple-600/30 border-purple-400 text-purple-200 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Umum / Warga</span>
              </button>
            </div>
          </div>

          {/* 2. Nama Lengkap */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Nama Lengkap Anggota *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Muhammad Ilham Pratama"
              className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* 3. Generate Kode Unik Pembaca */}
          <div className="p-4 bg-indigo-950/30 border border-indigo-800/40 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-indigo-200 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Kode Unik Akses Login Pembaca *</span>
              </label>
              <button
                type="button"
                onClick={handleRegenerateCode}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white bg-indigo-600/40 hover:bg-indigo-600 px-2.5 py-1 rounded-lg border border-indigo-500/40 transition cursor-pointer"
                title="Generate acak kode baru"
              >
                <RefreshCw className="w-3 h-3 text-amber-300 animate-spin-reverse" />
                <span>Acak Kode Baru</span>
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                required
                value={uniqueCode}
                onChange={(e) => {
                  setUniqueCode(e.target.value.toUpperCase());
                  setIsCodeManuallyEdited(true);
                }}
                placeholder="Contoh: SISWA-4892"
                className="w-full pl-3.5 pr-4 py-2.5 bg-slate-950/90 border border-indigo-500/40 rounded-xl text-sm font-mono font-bold text-amber-300 tracking-wider placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 uppercase"
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Kode ini digenerate secara otomatis dan akan digunakan oleh anggota untuk masuk ke portal Akses Pembaca.
            </p>
          </div>

          {/* 4. Nomor Identitas & Instansi/Kelas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {role === 'siswa' ? 'Nomor Induk Siswa (NISN / NIS)' : role === 'guru' || role === 'staf' ? 'NIP / NUPTK / ID Staf' : 'Nomor Identitas (NIK / KTP)'}
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={role === 'siswa' ? 'NISN 0081234567' : '19850101...'}
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <Building className="w-3 h-3 text-slate-400" />
                <span>{role === 'siswa' ? 'Kelas / Rombel' : 'Unit Kerja / Asal Instansi'}</span>
              </label>
              <input
                type="text"
                value={institutionOrClass}
                onChange={(e) => setInstitutionOrClass(e.target.value)}
                placeholder={role === 'siswa' ? 'Kelas X MIPA 1' : 'Guru Matematika / SMPN 1'}
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* 5. Kontak (Email & Phone) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                <span>Email (Opsional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>No. WhatsApp / Telepon</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08123456789"
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* 6. Batas Peminjaman & Catatan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Batas Pinjam (Buku)
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={borrowLimit}
                onChange={(e) => setBorrowLimit(parseInt(e.target.value) || 3)}
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <FileText className="w-3 h-3 text-slate-400" />
                <span>Catatan Tambahan (Opsional)</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Pengurus OSIS, Aktif Klub Sains"
                className="w-full px-3.5 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

        </form>

        {/* Modal Footer */}
        <div className="p-4 sm:p-6 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer active:scale-98"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Daftarkan & Simpan Anggota</span>
          </button>
        </div>

      </div>
    </div>
  );
};
