import React, { useState, useMemo } from 'react';
import { 
  BorrowedBook, 
  VisitorLogRecord, 
  Book, 
  LibraryMember,
  LibraryProfileSettings,
  DEFAULT_LIBRARY_SETTINGS
} from '../types';
import { 
  Printer, 
  Download, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  UserCheck, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRightLeft, 
  FileText, 
  Users, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Building, 
  Sparkles,
  ChevronDown,
  X,
  ShieldCheck,
  Info,
  Settings
} from 'lucide-react';

interface CirculationReportProps {
  borrowedRecords: BorrowedBook[];
  visitorLogs: VisitorLogRecord[];
  books: Book[];
  members: LibraryMember[];
  librarySettings?: LibraryProfileSettings;
  onOpenSettings?: () => void;
  onReturnBook: (bookId: string) => void;
  onAddVisitorLog: (log: Omit<VisitorLogRecord, 'id' | 'enteredAt'>) => void;
  onDeleteBorrowedRecord?: (recordId: string) => void;
  onDeleteVisitorLog?: (logId: string) => void;
}

export const CirculationReport: React.FC<CirculationReportProps> = ({
  borrowedRecords,
  visitorLogs,
  books,
  members,
  librarySettings = DEFAULT_LIBRARY_SETTINGS,
  onOpenSettings,
  onReturnBook,
  onAddVisitorLog,
  onDeleteBorrowedRecord,
  onDeleteVisitorLog,
}) => {
  const [activeReportTab, setActiveReportTab] = useState<'circulation' | 'visitors' | 'summary'>('circulation');
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'returned' | 'overdue'>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<'all' | 'today' | '7days' | '30days'>('all');

  // Print PDF Modal State
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printDocType, setPrintDocType] = useState<'all' | 'circulation' | 'visitors'>('all');

  // Add Visitor Modal State
  const [isAddVisitorModalOpen, setIsAddVisitorModalOpen] = useState(false);
  const [newVisitorName, setNewVisitorName] = useState('');
  const [newVisitorCode, setNewVisitorCode] = useState('');
  const [newVisitorRole, setNewVisitorRole] = useState<'siswa' | 'guru' | 'staf' | 'umum' | 'tamu'>('siswa');
  const [newVisitorInstitution, setNewVisitorInstitution] = useState('');
  const [newVisitorPurpose, setNewVisitorPurpose] = useState('Membaca Buku & Literasi');

  // Book Map Lookup for enriched data
  const bookMap = useMemo(() => {
    const map = new Map<string, Book>();
    books.forEach((b) => map.set(b.id, b));
    return map;
  }, [books]);

  // Helper: Calculate duration between two dates
  const calculateDuration = (borrowedAtStr: string, returnedAtStr?: string, dueDateStr?: string) => {
    const borrowDate = new Date(borrowedAtStr);
    const endDate = returnedAtStr ? new Date(returnedAtStr) : new Date();
    const diffTime = endDate.getTime() - borrowDate.getTime();
    const diffDays = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));
    
    const isReturned = !!returnedAtStr;
    const isOverdue = !isReturned && dueDateStr && new Date().getTime() > new Date(dueDateStr).getTime();

    return {
      days: diffDays,
      text: `${diffDays} Hari`,
      isReturned,
      isOverdue,
      statusLabel: isReturned 
        ? 'Dikembalikan (Selesai)' 
        : isOverdue 
        ? 'Terlambat' 
        : 'Sedang Dipinjam (Aktif)',
    };
  };

  // Helper: Date format Indonesia
  const formatDateIndo = (isoString?: string) => {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch (e) {
      return isoString;
    }
  };

  const formatDateOnlyIndo = (isoString?: string) => {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch (e) {
      return isoString;
    }
  };

  // Filter Date Helper
  const filterByDateRange = (isoString: string) => {
    if (dateRangeFilter === 'all') return true;
    const targetDate = new Date(isoString).getTime();
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    if (dateRangeFilter === 'today') {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      return targetDate >= todayStart.getTime();
    }
    if (dateRangeFilter === '7days') {
      return now - targetDate <= 7 * oneDay;
    }
    if (dateRangeFilter === '30days') {
      return now - targetDate <= 30 * oneDay;
    }
    return true;
  };

  // Filtered Circulation Records
  const filteredCirculation = useMemo(() => {
    return borrowedRecords.filter((record) => {
      const book = bookMap.get(record.bookId);
      const title = (record.bookTitle || book?.title || '').toLowerCase();
      const author = (record.bookAuthor || book?.author || '').toLowerCase();
      const memberName = (record.memberName || '').toLowerCase();
      const memberCode = (record.memberCode || '').toLowerCase();
      const institution = (record.memberInstitution || '').toLowerCase();
      const isbn = (record.bookIsbn || book?.isbn || '').toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        title.includes(q) ||
        author.includes(q) ||
        memberName.includes(q) ||
        memberCode.includes(q) ||
        institution.includes(q) ||
        isbn.includes(q)
      );

      // Status match
      const isReturned = !!record.returnedAt;
      const isOverdue = !isReturned && record.dueDate && new Date().getTime() > new Date(record.dueDate).getTime();
      
      let matchesStatus = true;
      if (statusFilter === 'active') matchesStatus = !isReturned && !isOverdue;
      else if (statusFilter === 'returned') matchesStatus = isReturned;
      else if (statusFilter === 'overdue') matchesStatus = isOverdue;

      // Role match
      const matchesRole = roleFilter === 'all' || record.memberRole === roleFilter;

      // Date match
      const matchesDate = filterByDateRange(record.borrowedAt);

      return matchesSearch && matchesStatus && matchesRole && matchesDate;
    });
  }, [borrowedRecords, searchQuery, statusFilter, roleFilter, dateRangeFilter, bookMap]);

  // Filtered Visitor Logs
  const filteredVisitors = useMemo(() => {
    return visitorLogs.filter((log) => {
      const q = searchQuery.toLowerCase().trim();
      const name = (log.name || '').toLowerCase();
      const code = (log.uniqueCode || '').toLowerCase();
      const institution = (log.institutionOrClass || '').toLowerCase();
      const purpose = (log.purpose || '').toLowerCase();

      const matchesSearch = !q || (
        name.includes(q) ||
        code.includes(q) ||
        institution.includes(q) ||
        purpose.includes(q)
      );

      const matchesRole = roleFilter === 'all' || log.role === roleFilter;
      const matchesDate = filterByDateRange(log.enteredAt);

      return matchesSearch && matchesRole && matchesDate;
    });
  }, [visitorLogs, searchQuery, roleFilter, dateRangeFilter]);

  // Circulation Statistics
  const stats = useMemo(() => {
    const totalBorrows = borrowedRecords.length;
    const activeBorrows = borrowedRecords.filter((b) => !b.returnedAt).length;
    const returnedBorrows = borrowedRecords.filter((b) => !!b.returnedAt).length;
    const overdueBorrows = borrowedRecords.filter(
      (b) => !b.returnedAt && b.dueDate && new Date().getTime() > new Date(b.dueDate).getTime()
    ).length;

    // Calculate average duration in days
    const returnedDurations = borrowedRecords
      .filter((b) => b.returnedAt)
      .map((b) => {
        const start = new Date(b.borrowedAt).getTime();
        const end = new Date(b.returnedAt!).getTime();
        return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
      });
    const avgDuration = returnedDurations.length > 0 
      ? Math.round(returnedDurations.reduce((a, b) => a + b, 0) / returnedDurations.length) 
      : 0;

    return {
      totalBorrows,
      activeBorrows,
      returnedBorrows,
      overdueBorrows,
      avgDuration,
      totalVisitors: visitorLogs.length,
    };
  }, [borrowedRecords, visitorLogs]);

  // Handle Submit New Visitor
  const handleAddVisitorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisitorName.trim()) return;

    onAddVisitorLog({
      name: newVisitorName.trim(),
      uniqueCode: newVisitorCode.trim() || undefined,
      role: newVisitorRole,
      institutionOrClass: newVisitorInstitution.trim() || undefined,
      purpose: newVisitorPurpose.trim() || 'Membaca Buku Digital',
    });

    setNewVisitorName('');
    setNewVisitorCode('');
    setNewVisitorInstitution('');
    setIsAddVisitorModalOpen(false);
  };

  // Export CSV Handler
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (activeReportTab === 'circulation' || activeReportTab === 'summary') {
      csvContent += 'No,Judul Buku,ISBN,Nama Peminjam,Kode Anggota,Peran,Kelas / Institusi,Tanggal Pinjam,Tenggat Kembali,Tanggal Dikembalikan,Lama Dipinjam (Hari),Status,Catatan\n';
      filteredCirculation.forEach((r, idx) => {
        const book = bookMap.get(r.bookId);
        const title = (r.bookTitle || book?.title || '').replace(/,/g, ' ');
        const isbn = r.bookIsbn || book?.isbn || '-';
        const member = r.memberName || 'Anggota';
        const code = r.memberCode || '-';
        const role = r.memberRole || 'siswa';
        const inst = (r.memberInstitution || '-').replace(/,/g, ' ');
        const borrowDate = formatDateIndo(r.borrowedAt);
        const dueDate = formatDateIndo(r.dueDate);
        const returnDate = r.returnedAt ? formatDateIndo(r.returnedAt) : 'Belum Kembali';
        const duration = calculateDuration(r.borrowedAt, r.returnedAt, r.dueDate);
        const notes = (r.notes || '-').replace(/,/g, ' ');

        csvContent += `${idx + 1},"${title}","${isbn}","${member}","${code}","${role}","${inst}","${borrowDate}","${dueDate}","${returnDate}","${duration.days}","${duration.statusLabel}","${notes}"\n`;
      });
    } else {
      csvContent += 'No,Nama Pengunjung,Kode / Identitas,Peran,Kelas / Institusi,Keperluan Kunjungan,Waktu Berkunjung\n';
      filteredVisitors.forEach((v, idx) => {
        const name = (v.name || '').replace(/,/g, ' ');
        const code = v.uniqueCode || '-';
        const role = v.role || 'siswa';
        const inst = (v.institutionOrClass || '-').replace(/,/g, ' ');
        const purpose = (v.purpose || '-').replace(/,/g, ' ');
        const time = formatDateIndo(v.enteredAt);

        csvContent += `${idx + 1},"${name}","${code}","${role}","${inst}","${purpose}","${time}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Perpustakaan_${activeReportTab}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger Print Browser Dialog
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3.5 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl shadow-md">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Laporan Sirkulasi & Buku Tamu
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
                  Super Admin
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
                Rekapitulasi resmi daftar buku yang dipinjam, durasi peminjaman (*berapa lama dipinjam*), serta catatan kehadiran buku tamu pengunjung.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsAddVisitorModalOpen(true)}
              className="px-3.5 py-2.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-slate-600" />
              <span>+ Catat Buku Tamu</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl transition cursor-pointer flex items-center gap-2"
              title="Unduh file spreadsheet CSV"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor CSV</span>
            </button>

            <button
              onClick={() => setIsPrintModalOpen(true)}
              className="px-4 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md hover:shadow-indigo-500/25 transition cursor-pointer flex items-center gap-2"
              title="Buka pratinjau cetak PDF resmi lengkap dengan Kop Surat & Tanda Tangan"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Laporan PDF</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stats Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-100">
          
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Peminjaman</p>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{stats.totalBorrows}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Semua Transaksi</p>
          </div>

          <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100">
            <p className="text-[11px] font-semibold text-indigo-700 uppercase tracking-wider">Sedang Dipinjam</p>
            <p className="text-xl sm:text-2xl font-black text-indigo-600 mt-1">{stats.activeBorrows}</p>
            <p className="text-[10px] text-indigo-600/80 mt-0.5">Buku Aktif</p>
          </div>

          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100">
            <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Dikembalikan</p>
            <p className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{stats.returnedBorrows}</p>
            <p className="text-[10px] text-emerald-600/80 mt-0.5">Selesai Tepat Waktu</p>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100">
            <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">Rata-Rata Durasi</p>
            <p className="text-xl sm:text-2xl font-black text-amber-700 mt-1">{stats.avgDuration} <span className="text-xs font-normal">Hari</span></p>
            <p className="text-[10px] text-amber-600/80 mt-0.5">Lama Waktu Pinjam</p>
          </div>

          <div className="p-3.5 bg-rose-50/70 rounded-2xl border border-rose-100">
            <p className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Terlambat</p>
            <p className="text-xl sm:text-2xl font-black text-rose-600 mt-1">{stats.overdueBorrows}</p>
            <p className="text-[10px] text-rose-600/80 mt-0.5">Lewat Jatuh Tempo</p>
          </div>

          <div className="p-3.5 bg-violet-50/70 rounded-2xl border border-violet-100">
            <p className="text-[11px] font-semibold text-violet-700 uppercase tracking-wider">Buku Tamu</p>
            <p className="text-xl sm:text-2xl font-black text-violet-700 mt-1">{stats.totalVisitors}</p>
            <p className="text-[10px] text-violet-600/80 mt-0.5">Kunjungan Terdata</p>
          </div>

        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 w-fit">
          <button
            onClick={() => setActiveReportTab('circulation')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer flex items-center gap-2 ${
              activeReportTab === 'circulation'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Daftar Peminjaman & Durasi ({filteredCirculation.length})</span>
          </button>

          <button
            onClick={() => setActiveReportTab('visitors')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer flex items-center gap-2 ${
              activeReportTab === 'visitors'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Buku Tamu & Pengunjung ({filteredVisitors.length})</span>
          </button>
        </div>

        {/* Global Filter Tooling */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Status Filter (Only for Circulation Tab) */}
          {activeReportTab === 'circulation' && (
            <select
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer shadow-2xs"
            >
              <option value="all">Semua Status</option>
              <option value="active">Sedang Dipinjam</option>
              <option value="returned">Sudah Dikembalikan</option>
              <option value="overdue">Terlambat</option>
            </select>
          )}

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer shadow-2xs"
          >
            <option value="all">Semua Peran / Kategori</option>
            <option value="siswa">Siswa</option>
            <option value="guru">Guru</option>
            <option value="staf">Staf</option>
            <option value="umum">Umum</option>
            <option value="tamu">Tamu</option>
          </select>

          {/* Date Filter */}
          <select
            value={dateRangeFilter}
            onChange={(e: any) => setDateRangeFilter(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer shadow-2xs"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="7days">7 Hari Terakhir</option>
            <option value="30days">30 Hari Terakhir</option>
          </select>
        </div>

      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            activeReportTab === 'circulation'
              ? 'Cari berdasarkan judul buku, pengarang, ISBN, nama peminjam, kelas, atau kode anggota...'
              : 'Cari berdasarkan nama pengunjung, keperluan kunjungan, institusi/kelas...'
          }
          className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200/90 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ========================================================= */}
      {/* 1. CIRCULATION REPORT TAB (DAFTAR BUKU YANG DIPINJAM) */}
      {/* ========================================================= */}
      {activeReportTab === 'circulation' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Daftar Buku Yang Dipinjam & Durasi Peminjaman
              </h3>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg font-medium">
                {filteredCirculation.length} Data
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Diperbarui secara *real-time* dari seluruh aktivitas peminjaman
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5 text-center w-12">No</th>
                  <th className="px-4 py-3.5">Informasi Buku</th>
                  <th className="px-4 py-3.5">Peminjam / Anggota</th>
                  <th className="px-4 py-3.5">Tgl Pinjam & Jatuh Tempo</th>
                  <th className="px-4 py-3.5">Tgl Dikembalikan</th>
                  <th className="px-4 py-3.5 text-center">Berapa Lama Dipinjam</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCirculation.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <BookOpen className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-600 text-sm">Tidak ada catatan peminjaman yang cocok</p>
                      <p className="text-xs text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter status.</p>
                    </td>
                  </tr>
                ) : (
                  filteredCirculation.map((record, index) => {
                    const book = bookMap.get(record.bookId);
                    const duration = calculateDuration(record.borrowedAt, record.returnedAt, record.dueDate);
                    const title = record.bookTitle || book?.title || 'Judul Tidak Ditemukan';
                    const author = record.bookAuthor || book?.author || '-';
                    const isbn = record.bookIsbn || book?.isbn || '-';
                    const category = record.bookCategory || book?.category || '-';
                    const cover = book?.coverUrl || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=200&auto=format&fit=crop';

                    return (
                      <tr key={record.id || `circ-${index}`} className="hover:bg-slate-50/60 transition">
                        <td className="px-4 py-4 text-center font-bold text-slate-400">
                          {index + 1}
                        </td>

                        {/* Info Buku */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3 min-w-[200px] max-w-[280px]">
                            <img
                              src={cover}
                              alt={title}
                              referrerPolicy="no-referrer"
                              className="w-10 h-14 object-cover rounded-lg bg-slate-200 shrink-0 shadow-2xs"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 text-xs truncate" title={title}>
                                {title}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{author}</p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">
                                  {category}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {isbn}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Info Peminjam */}
                        <td className="px-4 py-4">
                          <div className="min-w-[150px]">
                            <p className="font-bold text-slate-900 text-xs">
                              {record.memberName || 'Anggota Perpustakaan'}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {record.memberCode || 'ANGGOTA'}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider bg-slate-100 text-slate-700">
                                {record.memberRole || 'siswa'}
                              </span>
                              {record.memberInstitution && (
                                <span className="text-[10px] text-slate-500 truncate max-w-[120px]" title={record.memberInstitution}>
                                  {record.memberInstitution}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Tanggal Pinjam & Jatuh Tempo */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="space-y-1 text-[11px]">
                            <div className="flex items-center gap-1 text-slate-700">
                              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                              <span>Pinjam: <strong>{formatDateIndo(record.borrowedAt)}</strong></span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-500">
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                              <span>Jatuh Tempo: {formatDateIndo(record.dueDate)}</span>
                            </div>
                          </div>
                        </td>

                        {/* Tanggal Dikembalikan */}
                        <td className="px-4 py-4 whitespace-nowrap text-[11px]">
                          {record.returnedAt ? (
                            <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              <span>{formatDateIndo(record.returnedAt)}</span>
                            </div>
                          ) : (
                            <span className="text-amber-600 font-semibold italic bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200/60">
                              Belum Dikembalikan
                            </span>
                          )}
                        </td>

                        {/* Durasi: Berapa Lama Dipinjam */}
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          <div className="inline-flex flex-col items-center">
                            <span className={`px-2.5 py-1 rounded-xl text-xs font-black shadow-2xs ${
                              duration.isReturned
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : duration.isOverdue
                                ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                                : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            }`}>
                              {duration.text}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-0.5">
                              {duration.isReturned ? 'Total Durasi' : 'Waktu Berjalan'}
                            </span>
                          </div>
                        </td>

                        {/* Status Tag */}
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          {duration.isReturned ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Selesai
                            </span>
                          ) : duration.isOverdue ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Terlambat
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              <Clock className="w-3.5 h-3.5" />
                              Aktif
                            </span>
                          )}
                        </td>

                        {/* Aksi */}
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            {!record.returnedAt && (
                              <button
                                onClick={() => onReturnBook(record.bookId)}
                                className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1 shadow-2xs"
                                title="Tandai buku telah dikembalikan sekarang"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Kembalikan</span>
                              </button>
                            )}

                            {onDeleteBorrowedRecord && (
                              <button
                                onClick={() => onDeleteBorrowedRecord(record.id || `circ-${index}`)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                title="Hapus catatan sirkulasi ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. VISITOR LOG REPORT TAB (BUKU TAMU / DAFTAR PENGUNJUNG) */}
      {/* ========================================================= */}
      {activeReportTab === 'visitors' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Buku Tamu & Log Kehadiran Pengunjung Perpustakaan
              </h3>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg font-medium">
                {filteredVisitors.length} Kunjungan
              </span>
            </div>
            <button
              onClick={() => setIsAddVisitorModalOpen(true)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Catat Pengunjung Baru
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5 text-center w-12">No</th>
                  <th className="px-4 py-3.5">Waktu Kunjungan</th>
                  <th className="px-4 py-3.5">Nama Pengunjung</th>
                  <th className="px-4 py-3.5">Identitas / Kode</th>
                  <th className="px-4 py-3.5">Kategori / Peran</th>
                  <th className="px-4 py-3.5">Kelas / Asal Institusi</th>
                  <th className="px-4 py-3.5">Keperluan Kunjungan</th>
                  {onDeleteVisitorLog && <th className="px-4 py-3.5 text-center w-16">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVisitors.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Users className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-600 text-sm">Belum ada data buku tamu yang cocok</p>
                      <p className="text-xs text-slate-400 mt-1">Gunakan tombol "+ Catat Buku Tamu" untuk menambah kehadiran baru.</p>
                    </td>
                  </tr>
                ) : (
                  filteredVisitors.map((visitor, index) => (
                    <tr key={visitor.id || `vis-${index}`} className="hover:bg-slate-50/60 transition">
                      <td className="px-4 py-4 text-center font-bold text-slate-400">
                        {index + 1}
                      </td>
                      
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{formatDateIndo(visitor.enteredAt)}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4 font-bold text-slate-900 text-xs">
                        {visitor.name}
                      </td>

                      <td className="px-4 py-4 font-mono text-[11px] text-slate-600">
                        {visitor.uniqueCode || <span className="text-slate-400 italic font-sans">-</span>}
                      </td>

                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          visitor.role === 'siswa'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : visitor.role === 'guru'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : visitor.role === 'staf'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : visitor.role === 'super_admin'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {visitor.role}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-slate-700">
                        {visitor.institutionOrClass || '-'}
                      </td>

                      <td className="px-4 py-4 text-slate-800 font-medium">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px]">
                          {visitor.purpose}
                        </span>
                      </td>

                      {onDeleteVisitorLog && (
                        <td className="px-4 py-4 text-center">
                          <button
                            onClick={() => onDeleteVisitorLog(visitor.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Hapus log kehadiran ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. MODAL CETAK LAPORAN PDF RESMI (KOP SURAT & TANDA TANGAN) */}
      {/* ========================================================= */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200 my-6 flex flex-col max-h-[92vh] print:max-w-none print:max-h-none print:border-none print:shadow-none print:rounded-none">
            
            {/* Modal Control Header (Hidden on Print) */}
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-xl">
                  <Printer className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Pratinjau Dokumen Cetak PDF Laporan Perpustakaan</h3>
                  <p className="text-xs text-slate-400">Dilengkapi format Kop Surat Resmi & Lembar Pengesahan Tanda Tangan</p>
                </div>
              </div>
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Selector in Modal (Hidden on Print) */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-700">Jenis Laporan:</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPrintDocType('all')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                      printDocType === 'all'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Laporan Lengkap (Sirkulasi & Tamu)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocType('circulation')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                      printDocType === 'circulation'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Hanya Peminjaman Buku
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintDocType('visitors')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                      printDocType === 'visitors'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Hanya Buku Tamu
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPrintModalOpen(false);
                      onOpenSettings();
                    }}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Ubah Profil / Pimpinan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePrintPDF}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / Simpan PDF (Ctrl+P)</span>
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="p-8 sm:p-12 overflow-y-auto flex-1 bg-white text-slate-900 print:p-0 print:overflow-visible">
              
              {/* KOP SURAT RESMI PERPUSTAKAAN */}
              <div className="border-b-4 border-double border-slate-900 pb-4 mb-6">
                <div className="flex items-center justify-between gap-6">
                  {/* LOGO PERPUSTAKAAN */}
                  <div className="w-20 h-20 bg-slate-50 border border-slate-300 rounded-2xl flex items-center justify-center overflow-hidden shrink-0">
                    {librarySettings.logoUrl ? (
                      <img 
                        src={librarySettings.logoUrl} 
                        alt="Logo Madrasah" 
                        className="w-full h-full object-contain p-1"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-900 text-white flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-indigo-400" />
                      </div>
                    )}
                  </div>

                  {/* KOP TEKS */}
                  <div className="text-center flex-1">
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-700">
                      {librarySettings.parentOrganization || 'YAYASAN PENDIDIKAN ISLAM / KEMENTERIAN AGAMA'}
                    </h2>
                    <h1 className="text-lg sm:text-2xl font-black uppercase text-slate-900 tracking-tight">
                      {librarySettings.libraryName || 'PERPUSTAKAAN DIGITAL MTS MANBAUL ISLAM'}
                    </h1>
                    <p className="text-xs sm:text-sm font-extrabold uppercase text-indigo-900">
                      {librarySettings.institutionName || 'MTS MANBAUL ISLAM'}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {librarySettings.address} • Telp: {librarySettings.phone} • Email: {librarySettings.email}
                      {librarySettings.website ? ` • Web: ${librarySettings.website}` : ''}
                    </p>
                  </div>

                  {/* AKREDITASI / CAP LOGO KANAN */}
                  <div className="w-20 h-20 border-2 border-dashed border-slate-400 rounded-2xl flex flex-col items-center justify-center text-[10px] text-slate-600 font-bold uppercase text-center p-1 shrink-0">
                    <Sparkles className="w-4 h-4 text-indigo-600 mb-0.5" />
                    <span>{librarySettings.accreditation || 'Terakreditasi A'}</span>
                  </div>
                </div>
              </div>

              {/* JUDUL LAPORAN & NOMOR */}
              <div className="text-center mb-6">
                <h3 className="text-base sm:text-lg font-black uppercase underline underline-offset-4 text-slate-900">
                  {printDocType === 'all'
                    ? 'LAPORAN REKAPITULASI SIRKULASI PEMINJAMAN & BUKU TAMU PENGUNJUNG'
                    : printDocType === 'circulation'
                    ? 'LAPORAN REKAPITULASI SIRKULASI PEMINJAMAN BUKU'
                    : 'LAPORAN DAFTAR HADIR BUKU TAMU PENGUNJUNG PERPUSTAKAAN'}
                </h3>
                <p className="text-xs text-slate-600 mt-1 font-mono">
                  Nomor: LAP-PUS/{new Date().getFullYear()}/VIII/{Math.floor(100 + Math.random() * 900)}
                </p>
                <p className="text-xs text-slate-500">
                  Periode Cetak: <strong>{formatDateOnlyIndo(new Date().toISOString())}</strong>
                </p>
              </div>

              {/* RINGKASAN STATISTIK DOKUMEN */}
              <div className="grid grid-cols-4 gap-3 mb-6 p-3.5 bg-slate-50 border border-slate-300 rounded-xl text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Total Peminjaman</p>
                  <p className="text-base font-bold text-slate-900">{stats.totalBorrows} Eksemplar</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Sedang Dipinjam</p>
                  <p className="text-base font-bold text-slate-900">{stats.activeBorrows} Buku</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Sudah Kembali</p>
                  <p className="text-base font-bold text-slate-900">{stats.returnedBorrows} Buku</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Total Pengunjung</p>
                  <p className="text-base font-bold text-slate-900">{stats.totalVisitors} Orang</p>
                </div>
              </div>

              {/* TABEL 1: PEMINJAMAN BUKU (PRINT) */}
              {(printDocType === 'all' || printDocType === 'circulation') && (
                <div className="mb-8">
                  <h4 className="font-bold text-xs uppercase text-slate-800 mb-2 border-b border-slate-300 pb-1">
                    A. Daftar Sirkulasi Peminjaman & Durasi Pinjam
                  </h4>
                  <table className="w-full text-left text-[11px] border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                        <th className="border border-slate-400 p-2 text-center w-8">No</th>
                        <th className="border border-slate-400 p-2">Judul Buku & Penulis</th>
                        <th className="border border-slate-400 p-2">ISBN</th>
                        <th className="border border-slate-400 p-2">Nama Peminjam / Kelas</th>
                        <th className="border border-slate-400 p-2">Tgl Pinjam</th>
                        <th className="border border-slate-400 p-2">Tgl Kembali</th>
                        <th className="border border-slate-400 p-2 text-center">Lama Pinjam</th>
                        <th className="border border-slate-400 p-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCirculation.map((r, i) => {
                        const book = bookMap.get(r.bookId);
                        const dur = calculateDuration(r.borrowedAt, r.returnedAt, r.dueDate);
                        return (
                          <tr key={i} className="border-b border-slate-300">
                            <td className="border border-slate-400 p-2 text-center font-bold">{i + 1}</td>
                            <td className="border border-slate-400 p-2 font-medium">
                              {r.bookTitle || book?.title || '-'}
                              <span className="block text-[10px] text-slate-500">{r.bookAuthor || book?.author}</span>
                            </td>
                            <td className="border border-slate-400 p-2 font-mono text-[10px]">{r.bookIsbn || book?.isbn || '-'}</td>
                            <td className="border border-slate-400 p-2">
                              <strong>{r.memberName || 'Anggota'}</strong>
                              <span className="block text-[10px] text-slate-500">
                                {r.memberCode} • {r.memberInstitution || r.memberRole}
                              </span>
                            </td>
                            <td className="border border-slate-400 p-2 whitespace-nowrap">{formatDateIndo(r.borrowedAt)}</td>
                            <td className="border border-slate-400 p-2 whitespace-nowrap">
                              {r.returnedAt ? formatDateIndo(r.returnedAt) : <em className="text-amber-700">Aktif</em>}
                            </td>
                            <td className="border border-slate-400 p-2 text-center font-bold">{dur.text}</td>
                            <td className="border border-slate-400 p-2 text-center font-medium">
                              {dur.statusLabel}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TABEL 2: BUKU TAMU PENGUNJUNG (PRINT) */}
              {(printDocType === 'all' || printDocType === 'visitors') && (
                <div className="mb-8">
                  <h4 className="font-bold text-xs uppercase text-slate-800 mb-2 border-b border-slate-300 pb-1">
                    {printDocType === 'all' ? 'B. Daftar Kehadiran Buku Tamu Perpustakaan' : 'Daftar Kehadiran Buku Tamu Perpustakaan'}
                  </h4>
                  <table className="w-full text-left text-[11px] border-collapse border border-slate-400">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                        <th className="border border-slate-400 p-2 text-center w-8">No</th>
                        <th className="border border-slate-400 p-2">Waktu Kunjungan</th>
                        <th className="border border-slate-400 p-2">Nama Pengunjung</th>
                        <th className="border border-slate-400 p-2">Kode / Identitas</th>
                        <th className="border border-slate-400 p-2">Kategori / Peran</th>
                        <th className="border border-slate-400 p-2">Kelas / Institusi</th>
                        <th className="border border-slate-400 p-2">Keperluan Kunjungan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVisitors.map((v, i) => (
                        <tr key={i} className="border-b border-slate-300">
                          <td className="border border-slate-400 p-2 text-center font-bold">{i + 1}</td>
                          <td className="border border-slate-400 p-2 whitespace-nowrap">{formatDateIndo(v.enteredAt)}</td>
                          <td className="border border-slate-400 p-2 font-bold">{v.name}</td>
                          <td className="border border-slate-400 p-2 font-mono text-[10px]">{v.uniqueCode || '-'}</td>
                          <td className="border border-slate-400 p-2 uppercase font-medium text-[10px]">{v.role}</td>
                          <td className="border border-slate-400 p-2">{v.institutionOrClass || '-'}</td>
                          <td className="border border-slate-400 p-2">{v.purpose}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* LEMBAR TANDA TANGAN RESMI PENGESAHAN (3 KOLOM RESMI) */}
              <div className="mt-10 pt-6 border-t border-slate-300 grid grid-cols-3 gap-4 text-center text-xs text-slate-900 break-inside-avoid">
                {/* 1. KEPALA MADRASAH */}
                <div className="flex flex-col items-center justify-between min-h-[140px]">
                  <div>
                    <p className="text-slate-600">Mengetahui,</p>
                    <p className="font-bold text-slate-900">Kepala Madrasah / Sekolah</p>
                  </div>
                  <div className="h-14 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">(Tanda Tangan & Cap)</span>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-900">{librarySettings.headmasterName || 'Kepala Madrasah'}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{librarySettings.headmasterNip || '-'}</p>
                  </div>
                </div>

                {/* 2. KEPALA PERPUSTAKAAN */}
                <div className="flex flex-col items-center justify-between min-h-[140px]">
                  <div>
                    <p className="text-slate-600">Disetujui Oleh,</p>
                    <p className="font-bold text-slate-900">Kepala Perpustakaan</p>
                  </div>
                  <div className="h-14 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">(Tanda Tangan & Cap)</span>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-900">{librarySettings.headOfLibraryName || 'Kepala Perpustakaan'}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{librarySettings.headOfLibraryNip || '-'}</p>
                  </div>
                </div>

                {/* 3. PETUGAS SIRKULASI / ADMINISTRASI */}
                <div className="flex flex-col items-center justify-between min-h-[140px]">
                  <div>
                    <p className="text-slate-600">Dibuat Pada: {formatDateOnlyIndo(new Date().toISOString())}</p>
                    <p className="font-bold text-slate-900">Petugas Sirkulasi / Staf</p>
                  </div>
                  <div className="h-14 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">(Tanda Tangan)</span>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-900">{librarySettings.circulationOfficerName || 'Petugas Perpustakaan'}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{librarySettings.circulationOfficerNip || '-'}</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Bottom Actions (Hidden on Print) */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between print:hidden">
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Tutup Pratinjau
              </button>

              <button
                type="button"
                onClick={handlePrintPDF}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Buka Dialog Cetak / Simpan PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. MODAL TAMBAH BUKU TAMU / PENGUNJUNG BARU */}
      {/* ========================================================= */}
      {isAddVisitorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600 text-white rounded-xl">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Catat Buku Tamu Baru</h3>
                  <p className="text-xs text-slate-500">Form Kehadiran Kunjungan Perpustakaan</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddVisitorModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddVisitorSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Pengunjung <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newVisitorName}
                  onChange={(e) => setNewVisitorName(e.target.value)}
                  placeholder="Contoh: Muhammad Hafiz / Dra. Siti Aminah"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori / Peran
                  </label>
                  <select
                    value={newVisitorRole}
                    onChange={(e: any) => setNewVisitorRole(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="siswa">Siswa</option>
                    <option value="guru">Guru</option>
                    <option value="staf">Staf</option>
                    <option value="umum">Umum</option>
                    <option value="tamu">Tamu Luar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kode Unik / NISN / NIP
                  </label>
                  <input
                    type="text"
                    value={newVisitorCode}
                    onChange={(e) => setNewVisitorCode(e.target.value)}
                    placeholder="Opsional"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kelas / Unit / Asal Institusi
                </label>
                <input
                  type="text"
                  value={newVisitorInstitution}
                  onChange={(e) => setNewVisitorInstitution(e.target.value)}
                  placeholder="Contoh: Kelas XII MIPA 2 / Dinas Pendidikan"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Keperluan Kunjungan
                </label>
                <input
                  type="text"
                  value={newVisitorPurpose}
                  onChange={(e) => setNewVisitorPurpose(e.target.value)}
                  placeholder="Contoh: Membaca E-Book, Tugas Kelompok, Peminjaman"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddVisitorModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
                >
                  Simpan Buku Tamu
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
