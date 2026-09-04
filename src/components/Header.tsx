import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  BookOpen, 
  Search, 
  Bookmark, 
  History, 
  PlusCircle, 
  Library, 
  Sparkles, 
  Cloud, 
  LogOut, 
  Database,
  ShieldCheck,
  KeyRound,
  Lock,
  UserCheck,
  Users,
  UserPlus,
  FolderPlus,
  X,
  ArrowRight,
  SlidersHorizontal,
  Tag,
  BookMarked,
  FileText,
  Building2,
  Settings
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { Book, PortalUserSession, LibraryProfileSettings, DEFAULT_LIBRARY_SETTINGS, SearchField } from '../types';
import { BookCover } from './BookCover';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchField?: SearchField;
  setSearchField?: (field: SearchField) => void;
  activeTab: 'catalog' | 'borrowed' | 'favorites' | 'history' | 'manage' | 'members' | 'reports';
  setActiveTab: (tab: 'catalog' | 'borrowed' | 'favorites' | 'history' | 'manage' | 'members' | 'reports') => void;
  borrowedCount: number;
  favoritesCount: number;
  totalBooksCount: number;
  membersCount: number;
  onOpenAddModal: () => void;
  onOpenAddMemberModal: () => void;
  onOpenDriveModal: () => void;
  onOpenLibrarySettings?: () => void;
  librarySettings?: LibraryProfileSettings;
  currentUser: FirebaseUser | null;
  portalSession: PortalUserSession | null;
  onGoogleSignIn: () => Promise<void>;
  onLogout: () => Promise<void>;
  onLockPortal: () => void;
  onOpenSuperAdminModal: () => void;
  books?: Book[];
  onSelectBookDetail?: (book: Book) => void;
  onStartReading?: (book: Book) => void;
  cloudSyncStatus?: 'connected' | 'syncing' | 'offline';
}

const QUICK_SEARCH_TAGS = ['Agama', 'Fikih', 'SKI', 'Sains', 'Sejarah', 'Kemendikbud', 'Kemenag', 'Novel'];

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  searchField = 'all',
  setSearchField,
  activeTab,
  setActiveTab,
  borrowedCount,
  favoritesCount,
  totalBooksCount,
  membersCount,
  onOpenAddModal,
  onOpenAddMemberModal,
  onOpenDriveModal,
  onOpenLibrarySettings,
  librarySettings = DEFAULT_LIBRARY_SETTINGS,
  currentUser,
  portalSession,
  onGoogleSignIn,
  onLogout,
  onLockPortal,
  onOpenSuperAdminModal,
  books = [],
  onSelectBookDetail,
  onStartReading,
  cloudSyncStatus = 'connected',
}) => {
  const isSuperAdmin = portalSession?.role === 'super_admin' || portalSession?.isSuperAdmin === true;
  const isGuest = portalSession?.role === 'guest';
  const isMember = portalSession?.role === 'member';

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Global Keyboard Shortcut: '/' or 'Ctrl+K' / 'Cmd+K' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if currently typing in an input, textarea, or modal
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      if ((e.key === '/' && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      } else if (e.key === 'Escape' && isSearchFocused) {
        setIsSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchFocused]);

  // Click outside listener to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Instant search preview matching top 4 books
  const quickSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    const tokens = q.split(/\s+/).filter(Boolean);

    return books.filter((b) => {
      let searchTarget = '';
      if (searchField === 'title') {
        searchTarget = (b.title || '').toLowerCase();
      } else if (searchField === 'author') {
        searchTarget = (b.author || '').toLowerCase();
      } else if (searchField === 'publisher') {
        searchTarget = (b.publisher || '').toLowerCase();
      } else {
        searchTarget = `${b.title} ${b.author} ${b.publisher || ''} ${b.category || ''} ${b.isbn || ''} ${b.synopsis || ''}`.toLowerCase();
      }
      return tokens.every((token) => searchTarget.includes(token));
    }).slice(0, 4);
  }, [books, searchQuery, searchField]);

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4 gap-4">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-slate-800/90 border border-slate-700/80 rounded-xl shadow-md flex items-center justify-center overflow-hidden shrink-0">
                {librarySettings?.logoUrl ? (
                  <img 
                    src={librarySettings.logoUrl} 
                    alt={librarySettings.libraryName || 'Logo'} 
                    className="w-full h-full object-contain p-0.5"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-lg text-white">
                    <Library className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                    {librarySettings?.libraryName || 'Perpustakaan MTs Manbaul Islam'}
                  </h1>
                  
                  {/* Role Status Badge */}
                  {isSuperAdmin ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                      Super Admin
                    </span>
                  ) : isGuest ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <BookOpen className="w-3 h-3 mr-1 text-amber-400" /> Mode Tamu (Sinopsis)
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      <Sparkles className="w-3 h-3 mr-1 text-indigo-300" /> {portalSession?.name || 'Akses Pembaca'}
                    </span>
                  )}
                  {/* Cloud Realtime Sync Status Badge */}
                  <span 
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                      cloudSyncStatus === 'connected'
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                        : cloudSyncStatus === 'syncing'
                        ? 'bg-sky-950/60 text-sky-300 border-sky-500/40 animate-pulse'
                        : 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                    }`}
                    title={
                      cloudSyncStatus === 'connected'
                        ? 'Firebase Firestore Realtime Aktif: Semua perubahan tersinkron otomatis ke seluruh perangkat'
                        : 'Menyinkronkan data dengan Cloud Database...'
                    }
                  >
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                      cloudSyncStatus === 'connected'
                        ? 'bg-emerald-400 animate-pulse'
                        : cloudSyncStatus === 'syncing'
                        ? 'bg-sky-400 animate-spin'
                        : 'bg-amber-400'
                    }`} />
                    <Cloud className="w-3 h-3 mr-1 text-emerald-400" />
                    <span className="hidden sm:inline">Firebase:</span> Aktif
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {librarySettings?.institutionName ? `${librarySettings.institutionName} • ` : ''}
                  {isSuperAdmin 
                    ? 'Otoritas Penuh: Kelola buku, anggota, peminjaman & cloud database realtime'
                    : isGuest 
                    ? 'Pratinjau Katalog: Melihat daftar dan sinopsis koleksi buku'
                    : 'Peminjaman buku digital & pembaca PDF terintegrasi'}
                </p>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="md:hidden flex items-center gap-2">
              {/* Only Super Admin can edit settings / add members / books */}
              {isSuperAdmin && (
                <>
                  {onOpenLibrarySettings && (
                    <button
                      onClick={onOpenLibrarySettings}
                      className="p-1.5 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 border border-indigo-500/40 rounded-lg transition cursor-pointer"
                      title="Pengaturan Identitas & Logo Perpustakaan"
                    >
                      <Building2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={onOpenDriveModal}
                    className="p-1.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 border border-emerald-500/40 rounded-lg transition cursor-pointer"
                    title="Impor 1 Folder Google Drive"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onOpenAddMemberModal}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 border border-indigo-500/40 rounded-lg transition"
                    title="Tambah Anggota"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span className="hidden xs:inline">Anggota</span>
                  </button>
                  <button
                    onClick={onOpenAddModal}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Buku</span>
                  </button>
                </>
              )}

              {/* For Guest / Reader on mobile: button to switch to super admin or switch account */}
              {!isSuperAdmin && (
                <button
                  type="button"
                  onClick={onOpenSuperAdminModal}
                  className="p-1.5 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-lg text-xs"
                  title="Masuk Super Admin"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={onLockPortal}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700"
                title="Kunci / Keluar Portal"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar with Live Suggestions Dropdown */}
          <div ref={searchContainerRef} className="flex-1 max-w-lg relative">
            <div className="relative">
              <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition ${
                isSearchFocused ? 'text-indigo-400' : 'text-slate-400'
              }`} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!isSearchFocused) setIsSearchFocused(true);
                }}
                placeholder={isGuest ? "Cari buku, penulis, kategori, atau topik... (/ atau ⌘K)" : "Cari judul buku, penulis, penerbit, ISBN... (/ atau ⌘K)"}
                className="w-full pl-10 pr-16 py-2 text-xs sm:text-sm bg-slate-800/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-inner"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-700 rounded-full transition cursor-pointer"
                    title="Hapus pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-700/60 border border-slate-600/60 rounded">
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Live Interactive Search Dropdown */}
            {isSearchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden z-50 text-slate-200 animate-fade-in divide-y divide-slate-800">
                
                {/* Search Target Mode Selector */}
                {setSearchField && (
                  <div className="p-2.5 bg-slate-950/70 flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                      <SlidersHorizontal className="w-3 h-3 text-indigo-400" /> Cari di:
                    </span>
                    <div className="flex items-center gap-1 text-[11px]">
                      {(
                        [
                          { id: 'all', label: 'Semua Bidang' },
                          { id: 'title', label: 'Judul Buku' },
                          { id: 'author', label: 'Penulis' },
                          { id: 'publisher', label: 'Penerbit' },
                        ] as const
                      ).map((field) => (
                        <button
                          key={field.id}
                          type="button"
                          onClick={() => {
                            setSearchField(field.id);
                            searchInputRef.current?.focus();
                          }}
                          className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
                            searchField === field.id
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          {field.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 1. Quick Tag Pills if search query is empty or short */}
                {!searchQuery.trim() && (
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-indigo-400" /> Kata Kunci Populer
                      </span>
                      <span className="text-[10px] lowercase font-normal text-slate-500">klik untuk mencari</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_SEARCH_TAGS.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setSearchQuery(tag);
                            setActiveTab('catalog');
                            setIsSearchFocused(false);
                          }}
                          className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-300 rounded-lg border border-slate-700 transition cursor-pointer"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Quick Results when typing */}
                {searchQuery.trim() && (
                  <div className="p-2 space-y-1 max-h-80 overflow-y-auto">
                    <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                      <span>Hasil Cepat ({quickSearchResults.length})</span>
                      <span className="text-[10px] text-indigo-400">Tekan Enter untuk melihat semua</span>
                    </div>

                    {quickSearchResults.length > 0 ? (
                      quickSearchResults.map((book) => (
                        <div
                          key={book.id}
                          onClick={() => {
                            if (onSelectBookDetail) onSelectBookDetail(book);
                            setIsSearchFocused(false);
                          }}
                          className="flex items-center gap-3 p-2 hover:bg-slate-800/90 rounded-xl transition cursor-pointer group"
                        >
                          <div className="w-9 h-12 rounded-md overflow-hidden shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                            <BookCover
                              src={book.coverUrl}
                              title={book.title}
                              author={book.author}
                              category={book.category}
                              coverBgColor={book.coverBgColor}
                              variant="thumb"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h5 className="font-semibold text-xs text-slate-100 group-hover:text-indigo-300 truncate">
                              {book.title}
                            </h5>
                            <p className="text-[11px] text-slate-400 truncate">
                              {book.author} • <span className="text-slate-500">{book.category}</span>
                            </p>
                          </div>
                          <div className="shrink-0 flex items-center gap-1.5">
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 group-hover:bg-indigo-900 group-hover:text-indigo-200 border border-slate-700">
                              Lihat
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 px-4 text-center">
                        <p className="text-xs text-slate-400">
                          Tidak ditemukan buku dengan kata kunci <span className="text-indigo-300 font-semibold">"{searchQuery}"</span>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">Coba gunakan nama penulis, penerbit, atau topik lainnya.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Footer of Dropdown */}
                {searchQuery.trim() && (
                  <div className="p-2.5 bg-slate-950/60 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('catalog');
                        setIsSearchFocused(false);
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1.5 cursor-pointer text-xs"
                    >
                      <span>Lihat Semua Hasil di Katalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setIsSearchFocused(false);
                      }}
                      className="text-slate-400 hover:text-slate-200 text-[11px] cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                )}

              </div>
            )}
          </div>

            {/* Desktop Actions & Portal / Auth Status */}
          <div className="hidden md:flex items-center gap-2.5">
            
            {/* Super Admin ONLY actions */}
            {isSuperAdmin && (
              <>
                {/* Edit Library Settings Button */}
                {onOpenLibrarySettings && (
                  <button
                    onClick={onOpenLibrarySettings}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-500/40 rounded-xl shadow-xs transition cursor-pointer"
                    title="Ubah Nama Perpustakaan, Logo Madrasah, Kepala Madrasah & Kepala Perpustakaan"
                  >
                    <Building2 className="w-4 h-4 text-indigo-400" />
                    <span>Profil & Kop PDF</span>
                  </button>
                )}

                {/* Import 1 Folder Google Drive Button */}
                <button
                  onClick={onOpenDriveModal}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl shadow-md transition cursor-pointer"
                  title="Impor 1 Folder Google Drive sekaligus dengan detail terisi otomatis"
                >
                  <Cloud className="w-4 h-4" />
                  <span>Impor 1 Folder G-Drive</span>
                </button>

                {/* Add Member Button */}
                <button
                  onClick={onOpenAddMemberModal}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white border border-indigo-500/30 rounded-xl transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-indigo-400" />
                  <span>+ Anggota</span>
                </button>

                {/* Add Book Button */}
                <button
                  onClick={onOpenAddModal}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-md hover:shadow-indigo-500/20 transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Buku</span>
                </button>
              </>
            )}

            {/* Portal Session Indicator Pill */}
            {portalSession && (
              <div className="flex items-center gap-1.5 pl-2.5 border-l border-slate-800">
                {isSuperAdmin ? (
                  <div className="flex items-center gap-2 bg-emerald-950/50 border border-emerald-700/50 rounded-xl px-2.5 py-1.5 text-xs text-emerald-200 shadow-xs">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="text-left">
                      <p className="font-bold text-[11px] leading-tight text-emerald-300">Super Admin</p>
                      <p className="text-[10px] text-emerald-400/80">Akses Penuh</p>
                    </div>
                  </div>
                ) : isGuest ? (
                  <div className="flex items-center gap-2">
                    <div className="bg-amber-950/40 border border-amber-600/40 rounded-xl px-2.5 py-1 text-xs text-amber-200 text-left">
                      <p className="font-bold text-[11px] leading-tight text-amber-300">Mode Tamu</p>
                      <p className="text-[10px] text-amber-400/80">Hanya Sinopsis</p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenSuperAdminModal}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                      title="Masuk dengan Kode Anggota / Super Admin"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Masuk Anggota/Admin</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-200 text-left">
                      <p className="font-bold text-[11px] leading-tight text-indigo-300">{portalSession.name}</p>
                      <p className="text-[10px] text-slate-400">{portalSession.uniqueCode || 'Akses Pembaca'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenSuperAdminModal}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                      title="Tingkatkan ke Akses Super Admin"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                      <span>Super Admin</span>
                    </button>
                  </div>
                )}

                {/* Lock / Exit Portal Button */}
                <button
                  onClick={onLockPortal}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl border border-slate-800 transition cursor-pointer"
                  title="Ganti Mode / Keluar Portal"
                >
                  <Lock className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Optional Google Profile */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <img
                  src={currentUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.uid}`}
                  alt={currentUser.displayName || 'Pengguna'}
                  className="w-7 h-7 rounded-full border border-indigo-500/40 object-cover"
                />
                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                  title="Keluar Akun Google"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs - STRICTLY RESTRICTED BY 3 ROLES */}
        <div className="flex items-center space-x-1 border-t border-slate-800/80 pt-2 overflow-x-auto no-scrollbar">
          
          {/* 1. KATALOG UTAMA (Accessible by Super Admin, Akses Pembaca, & Mode Tamu) */}
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
              activeTab === 'catalog'
                ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-t-lg'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Katalog Utama</span>
          </button>

          {/* 2. BUKU DIPINJAM (Super Admin & Akses Pembaca ONLY, Hidden for Mode Tamu) */}
          {!isGuest && (
            <button
              onClick={() => setActiveTab('borrowed')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'borrowed'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-t-lg'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Buku Dipinjam</span>
              {borrowedCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-500 text-white">
                  {borrowedCount}
                </span>
              )}
            </button>
          )}

          {/* 3. FAVORIT SAYA (Super Admin & Akses Pembaca ONLY, Hidden for Mode Tamu) */}
          {!isGuest && (
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'favorites'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-t-lg'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Favorit Saya</span>
              {favoritesCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {favoritesCount}
                </span>
              )}
            </button>
          )}

          {/* 4. RIWAYAT PEMINJAMAN (Super Admin & Akses Pembaca ONLY, Hidden for Mode Tamu) */}
          {!isGuest && (
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'history'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-t-lg'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Riwayat</span>
            </button>
          )}

          {/* 5. KELOLA ANGGOTA (Super Admin ONLY) */}
          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('members')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'members'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-t-lg'
              }`}
            >
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Kelola Anggota</span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
                {membersCount}
              </span>
            </button>
          )}

          {/* 6. BANK BUKU (Super Admin ONLY) */}
          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('manage')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'manage'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-t-lg'
              }`}
            >
              <Database className="w-4 h-4 text-indigo-400" />
              <span>Bank Buku</span>
              <span className="px-1.5 py-0.2 bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 text-[10px] rounded font-bold uppercase">
                Admin
              </span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
                {totalBooksCount}
              </span>
            </button>
          )}

          {/* 7. LAPORAN & BUKU TAMU (Super Admin ONLY) */}
          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === 'reports'
                  ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg font-bold'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-t-lg'
              }`}
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Laporan & Buku Tamu</span>
              <span className="px-1.5 py-0.5 bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 text-[10px] rounded-full font-bold">
                PDF
              </span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
};


