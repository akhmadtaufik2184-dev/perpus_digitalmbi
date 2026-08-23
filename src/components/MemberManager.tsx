import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Trash2, 
  Copy, 
  CheckCircle2, 
  KeyRound, 
  GraduationCap, 
  BookOpen, 
  Briefcase, 
  ShieldCheck, 
  FileText, 
  Sparkles, 
  AlertCircle, 
  CreditCard, 
  Filter, 
  Check, 
  X, 
  Eye, 
  Phone, 
  Mail,
  Building,
  Calendar,
  Lock,
  Unlock,
  Printer
} from 'lucide-react';
import { LibraryMember, MemberRole, MemberStatus } from '../types';
import { MemberCardModal } from './MemberCardModal';

interface MemberManagerProps {
  members: LibraryMember[];
  onOpenAddModal: () => void;
  onDeleteMember: (memberId: string) => void;
  onToggleMemberStatus: (memberId: string) => void;
  isSuperAdmin: boolean;
  onOpenSuperAdminModal?: () => void;
}

export const MemberManager: React.FC<MemberManagerProps> = ({
  members,
  onOpenAddModal,
  onDeleteMember,
  onToggleMemberStatus,
  isSuperAdmin,
  onOpenSuperAdminModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  
  // Selected member for ID card modal
  const [cardModalMember, setCardModalMember] = useState<LibraryMember | null>(null);
  
  // Member to delete
  const [memberToDelete, setMemberToDelete] = useState<LibraryMember | null>(null);

  // Copy code handler with feedback
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2500);
  };

  // Metrics
  const stats = useMemo(() => {
    const total = members.length;
    const students = members.filter((m) => m.role === 'siswa').length;
    const teachers = members.filter((m) => m.role === 'guru').length;
    const activeCount = members.filter((m) => m.status === 'active').length;
    const inactiveCount = members.filter((m) => m.status === 'inactive').length;
    return { total, students, teachers, activeCount, inactiveCount };
  }, [members]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchSearch =
        searchQuery.trim() === '' ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.uniqueCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.identifier && m.identifier.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.institutionOrClass && m.institutionOrClass.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.email && m.email.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchRole = selectedRole === 'all' || m.role === selectedRole;
      const matchStatus = selectedStatus === 'all' || m.status === selectedStatus;

      return matchSearch && matchRole && matchStatus;
    });
  }, [members, searchQuery, selectedRole, selectedStatus]);

  const getRoleBadge = (role: MemberRole) => {
    switch (role) {
      case 'siswa':
        return {
          label: 'Siswa',
          bg: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-400/30',
          icon: GraduationCap,
        };
      case 'guru':
        return {
          label: 'Guru / Dosen',
          bg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
          icon: BookOpen,
        };
      case 'staf':
        return {
          label: 'Staf / TU',
          bg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
          icon: Briefcase,
        };
      default:
        return {
          label: 'Umum',
          bg: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-400/30',
          icon: Users,
        };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Banner & Action Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-xs font-semibold text-indigo-300">
              <Users className="w-3.5 h-3.5" />
              <span>Manajemen Keanggotaan & Akses Login</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Daftar Anggota Perpustakaan
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Kelola data pembaca, pantau status keaktifan, dan bagikan <strong>kode unik akses</strong> yang digenerate secara otomatis agar siswa dan guru dapat masuk ke portal bacaan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-lg shadow-indigo-500/30 transition cursor-pointer active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Anggota Baru</span>
            </button>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800 text-slate-300">
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-2xl">
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Total Anggota</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{stats.total}</p>
          </div>
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-2xl">
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Siswa / Pelajar</p>
            <p className="text-xl font-extrabold text-indigo-300 mt-0.5">{stats.students}</p>
          </div>
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-2xl">
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Guru & Pendidik</p>
            <p className="text-xl font-extrabold text-emerald-300 mt-0.5">{stats.teachers}</p>
          </div>
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-2xl">
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Anggota Aktif</p>
            <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{stats.activeCount} <span className="text-xs font-normal text-slate-400">/ {stats.total}</span></p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama anggota, kode unik, NISN, atau kelas..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              Hapus
            </button>
          )}
        </div>

        {/* Filter Role & Status */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Role Filter */}
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Semua Peran</option>
            <option value="siswa">Siswa / Pelajar</option>
            <option value="guru">Guru / Pendidik</option>
            <option value="staf">Staf / TU</option>
            <option value="umum">Umum</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Member Cards Grid */}
      {filteredMembers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Tidak Ada Anggota yang Ditemukan
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery || selectedRole !== 'all' || selectedStatus !== 'all'
              ? 'Coba sesuaikan kata kunci pencarian atau filter yang dipilih.'
              : 'Belum ada anggota perpustakaan yang terdaftar. Klik tombol di bawah untuk mendaftarkan anggota.'}
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Anggota Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => {
            const roleBadge = getRoleBadge(member.role);
            const RoleIcon = roleBadge.icon;
            const isCopied = copiedCode === member.uniqueCode;

            return (
              <div
                key={member.id}
                className={`bg-white dark:bg-slate-900 border rounded-3xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4 relative ${
                  member.status === 'inactive'
                    ? 'border-slate-200 dark:border-slate-800/80 opacity-75'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400/40'
                }`}
              >
                {/* Header item */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 font-bold text-sm">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                          {member.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${roleBadge.bg}`}>
                            <RoleIcon className="w-3 h-3" />
                            {roleBadge.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            member.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          }`}>
                            {member.status === 'active' ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details (NISN / Class) */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 pt-1">
                    {member.identifier && (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">ID / NISN:</span>
                        <span className="font-mono text-slate-800 dark:text-slate-200">{member.identifier}</span>
                      </div>
                    )}
                    {member.institutionOrClass && (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate text-slate-800 dark:text-slate-200">{member.institutionOrClass}</span>
                      </div>
                    )}
                    {member.email && (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate text-slate-600 dark:text-slate-300">{member.email}</span>
                      </div>
                    )}
                  </div>

                  {/* PROMINENT UNIQUE CODE BOX */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-indigo-200 dark:border-indigo-900/60 rounded-2xl flex items-center justify-between gap-2 shadow-inner">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <KeyRound className="w-3 h-3 text-amber-500" />
                        Kode Akses Login:
                      </span>
                      <span className="font-mono text-sm font-extrabold text-indigo-600 dark:text-amber-300 tracking-wider">
                        {member.uniqueCode}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(member.uniqueCode)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600/10 hover:bg-indigo-600 text-indigo-600 hover:text-white dark:bg-indigo-950 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white border border-indigo-200 dark:border-indigo-800'
                      }`}
                      title="Salin Kode Akses"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-white" />
                          <span>Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  {/* Status toggle */}
                  <button
                    type="button"
                    onClick={() => onToggleMemberStatus(member.id)}
                    className="text-[11px] text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                    title={member.status === 'active' ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
                  >
                    {member.status === 'active' ? (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Status: Aktif</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-rose-500" />
                        <span className="text-rose-500">Status: Nonaktif</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    {/* View Card */}
                    <button
                      type="button"
                      onClick={() => setCardModalMember(member)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                      title="Lihat & Cetak Kartu Anggota"
                    >
                      <CreditCard className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => setMemberToDelete(member)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                      title="Hapus Anggota"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Cetak Kartu Anggota */}
      <MemberCardModal
        isOpen={!!cardModalMember}
        member={cardModalMember}
        onClose={() => setCardModalMember(null)}
        onCopyCode={handleCopyCode}
      />

      {/* Delete Confirmation Modal */}
      {memberToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 text-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-rose-500/20 text-rose-400 border border-rose-500/40 rounded-2xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Hapus Anggota Perpustakaan?</h3>
                <p className="text-xs text-slate-400">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-1 text-xs">
              <p className="text-slate-400">Nama Anggota: <strong className="text-white">{memberToDelete.name}</strong></p>
              <p className="text-slate-400">Kode Unik Akses: <strong className="text-amber-300 font-mono">{memberToDelete.uniqueCode}</strong></p>
              {memberToDelete.institutionOrClass && (
                <p className="text-slate-400">Unit / Kelas: <span className="text-slate-200">{memberToDelete.institutionOrClass}</span></p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMember(memberToDelete.id);
                  setMemberToDelete(null);
                }}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-lg shadow-rose-600/30 transition cursor-pointer"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
