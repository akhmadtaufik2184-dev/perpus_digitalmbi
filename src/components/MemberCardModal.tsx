import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  Library, 
  Sparkles, 
  KeyRound, 
  QrCode, 
  CheckCircle2, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  Users,
  Copy,
  Share2
} from 'lucide-react';
import { LibraryMember } from '../types';

interface MemberCardModalProps {
  member: LibraryMember | null;
  isOpen: boolean;
  onClose: () => void;
  onCopyCode: (code: string) => void;
}

export const MemberCardModal: React.FC<MemberCardModalProps> = ({
  member,
  isOpen,
  onClose,
  onCopyCode,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !member) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    onCopyCode(member.uniqueCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'siswa':
        return { label: 'Siswa / Pelajar', bg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', icon: GraduationCap };
      case 'guru':
        return { label: 'Guru / Tenaga Pendidik', bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: BookOpen };
      case 'staf':
        return { label: 'Staf / Karyawan', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: Briefcase };
      default:
        return { label: 'Umum / Warga', bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40', icon: Users };
    }
  };

  const roleInfo = getRoleBadge(member.role);
  const RoleIcon = roleInfo.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 text-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-slide-up">
        
        {/* Modal Top Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Kartu Anggota Perpustakaan Digital</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Card Content (Printable ID Card) */}
        <div className="p-6 space-y-5">
          <div 
            ref={cardRef}
            className="relative rounded-3xl p-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border-2 border-indigo-500/40 shadow-2xl overflow-hidden text-slate-100"
          >
            {/* Background pattern */}
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Library className="w-32 h-32 text-indigo-400" />
            </div>

            {/* Card Header */}
            <div className="flex items-start justify-between border-b border-indigo-500/20 pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600 rounded-2xl text-white shadow-md">
                  <Library className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm tracking-wide text-white">PERPUSTAKAAN DIGITAL</h4>
                  <p className="text-[10px] text-indigo-300 font-medium">KARTU ANGGOTA & AKSES RESMI</p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 ${roleInfo.bg}`}>
                <RoleIcon className="w-3 h-3" />
                {roleInfo.label}
              </span>
            </div>

            {/* Member Details */}
            <div className="space-y-3 relative z-10">
              <div>
                <p className="text-[10px] uppercase font-semibold text-slate-400">Nama Anggota</p>
                <h3 className="text-lg font-extrabold text-white tracking-tight">{member.name}</h3>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {member.identifier && (
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400">No. Identitas</p>
                    <p className="font-mono text-slate-200">{member.identifier}</p>
                  </div>
                )}
                {member.institutionOrClass && (
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Kelas / Unit</p>
                    <p className="text-slate-200 font-medium">{member.institutionOrClass}</p>
                  </div>
                )}
              </div>

              {/* Unique Login Code Box */}
              <div className="p-3.5 bg-slate-950/80 border border-amber-500/40 rounded-2xl flex items-center justify-between mt-2 shadow-inner">
                <div>
                  <p className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1">
                    <KeyRound className="w-3 h-3" /> Kode Akses Login Pembaca
                  </p>
                  <p className="font-mono text-base font-extrabold text-white tracking-widest mt-0.5">
                    {member.uniqueCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-2 bg-indigo-600/40 hover:bg-indigo-600 text-indigo-200 hover:text-white rounded-xl border border-indigo-500/40 transition cursor-pointer"
                  title="Salin Kode"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Card Footer Info */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-[10px] text-slate-400">
                <span>Terdaftar: {new Date(member.registeredAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span className="font-mono text-emerald-400 font-semibold uppercase">Status: {member.status === 'active' ? 'AKTIF' : 'NONAKTIF'}</span>
              </div>
            </div>

          </div>

          <p className="text-xs text-center text-slate-400">
            Gunakan kode akses <strong>{member.uniqueCode}</strong> di halaman <em>Akses Pembaca</em> untuk masuk dan meminjam buku.
          </p>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Kode Tersalin!' : 'Salin Kode Unik'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Kartu</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
