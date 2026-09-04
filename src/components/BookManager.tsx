import React, { useState, useMemo, useEffect } from 'react';
import { 
  Book, 
  Category, 
  BorrowedBook 
} from '../types';
import { BookCover } from './BookCover';
import { 
  Database, 
  PlusCircle, 
  Trash2, 
  Search, 
  Filter, 
  SlidersHorizontal, 
  CheckSquare, 
  Square, 
  Eye, 
  BookOpen, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Layers, 
  Sparkles,
  Info,
  ShieldCheck,
  KeyRound,
  FolderPlus,
  Cloud,
  Edit3
} from 'lucide-react';

interface BookManagerProps {
  books: Book[];
  borrowedBooks: BorrowedBook[];
  onAddBook: (book: Book) => void;
  onDeleteBook: (bookId: string) => void;
  onEditBook?: (book: Book) => void;
  onBatchDeleteBooks: (bookIds: string[]) => void;
  onResetDefaultBooks: () => void;
  onOpenAddModal: () => void;
  onOpenDriveModal: () => void;
  onSelectBookDetail: (book: Book) => void;
  onReadBook: (book: Book) => void;
  isSuperAdmin?: boolean;
  onOpenSuperAdminModal?: () => void;
}

export const BookManager: React.FC<BookManagerProps> = ({
  books,
  borrowedBooks,
  onDeleteBook,
  onEditBook,
  onBatchDeleteBooks,
  onResetDefaultBooks,
  onOpenAddModal,
  onOpenDriveModal,
  onSelectBookDetail,
  onReadBook,
  isSuperAdmin = true,
  onOpenSuperAdminModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Semua');
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [isBatchDeleteConfirmOpen, setIsBatchDeleteConfirmOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Dynamically compute available categories that actually have books
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const cat = (b.category || '').trim();
      if (cat) set.add(cat);
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b, 'id-ID'));
    return ['Semua', ...sorted];
  }, [books]);

  // Keep category in sync
  useEffect(() => {
    if (selectedCategory !== 'Semua' && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory('Semua');
    }
  }, [availableCategories, selectedCategory]);

  // Active borrowed lookup
  const activeBorrowedSet = useMemo(() => {
    const set = new Set<string>();
    borrowedBooks.forEach((item) => {
      if (!item.returnedAt) {
        set.add(item.bookId);
      }
    });
    return set;
  }, [borrowedBooks]);

  // Filtered books
  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchesCategory = selectedCategory === 'Semua' || b.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const tokens = q.split(/\s+/).filter(Boolean);
      const fullText = `${b.title} ${b.author} ${b.isbn || ''} ${b.publisher || ''} ${b.category} ${b.synopsis} ${b.year || ''}`.toLowerCase();
      const matchesSearch = tokens.every((token) => fullText.includes(token));

      return matchesCategory && matchesSearch;
    });
  }, [books, searchQuery, selectedCategory]);

  // Checkbox handlers
  const handleToggleSelect = (id: string) => {
    if (selectedBookIds.includes(id)) {
      setSelectedBookIds(selectedBookIds.filter((item) => item !== id));
    } else {
      setSelectedBookIds([...selectedBookIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedBookIds.length === filteredBooks.length && filteredBooks.length > 0) {
      setSelectedBookIds([]);
    } else {
      setSelectedBookIds(filteredBooks.map((b) => b.id));
    }
  };

  // Delete Handlers
  const handleConfirmSingleDelete = () => {
    if (bookToDelete) {
      onDeleteBook(bookToDelete.id);
      setSelectedBookIds((prev) => prev.filter((id) => id !== bookToDelete.id));
      setBookToDelete(null);
    }
  };

  const handleConfirmBatchDelete = () => {
    if (selectedBookIds.length > 0) {
      onBatchDeleteBooks(selectedBookIds);
      setSelectedBookIds([]);
      setIsBatchDeleteConfirmOpen(false);
    }
  };

  const handleConfirmReset = () => {
    onResetDefaultBooks();
    setSelectedBookIds([]);
    setIsResetConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Summary */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold tracking-wider uppercase mb-2">
              <Database className="w-4 h-4" />
              <span>Manajemen Bank Buku Digital</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Kelola Koleksi & Repositori E-Book
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Pusat kendali bank buku perpustakaan. Anda dapat menambah judul e-book baru, memperbarui naskah bacaan, atau menghapus buku dari katalog publik.
            </p>

            {/* Quick Metrics */}
            <div className="flex flex-wrap items-center gap-4 mt-5 pt-5 border-t border-slate-800 text-xs text-slate-300">
              {isSuperAdmin ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Super Admin Aktif</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSuperAdminModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-full font-bold cursor-pointer transition"
                >
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span>Akses Terbatas: Buka Kode Super Admin</span>
                </button>
              )}
              <span className="text-slate-700">&bull;</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-base">{books.length}</span>
                <span>Total Buku</span>
              </div>
              <span className="text-slate-700">&bull;</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-indigo-400 text-base">{activeBorrowedSet.size}</span>
                <span>Sedang Dipinjam</span>
              </div>
              <span className="text-slate-700">&bull;</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-400 text-base">
                  {new Set(books.map((b) => b.category)).size}
                </span>
                <span>Kategori Aktif</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              onClick={onOpenDriveModal}
              className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
              title="Tambahkan 1 folder e-book dari Google Drive sekaligus dengan keterangan otomatis terisi"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Impor 1 Folder G-Drive</span>
              <span className="px-1.5 py-0.5 bg-white/20 text-[10px] rounded-md uppercase font-black">
                Auto-Fill
              </span>
            </button>
            <button
              onClick={onOpenAddModal}
              className="w-full sm:w-auto px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Tambah Buku</span>
            </button>
            <button
              onClick={() => setIsResetConfirmOpen(true)}
              className="w-full sm:w-auto px-4 py-3 bg-slate-800 hover:bg-rose-950/40 text-slate-200 hover:text-rose-200 border border-slate-700 hover:border-rose-700/50 rounded-2xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              title="Hapus semua buku yang terdata di bank buku"
            >
              <RotateCcw className="w-4 h-4 text-rose-400" />
              <span>Reset Bank Buku</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Category Filter, and Batch Delete */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Internal Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, pengarang, ISBN, atau penerbit..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Hapus
              </button>
            )}
          </div>

          {/* Batch Delete Action Button */}
          <div className="flex items-center gap-3">
            {selectedBookIds.length > 0 && (
              <button
                onClick={() => setIsBatchDeleteConfirmOpen(true)}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition cursor-pointer animate-fade-in"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus ({selectedBookIds.length}) Buku Terpilih</span>
              </button>
            )}
            <span className="text-xs text-slate-500 font-medium">
              Menampilkan <b>{filteredBooks.length}</b> dari {books.length} buku
            </span>
          </div>

        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider pr-2 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Kategori:
          </span>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Book Repository Table / List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {filteredBooks.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-800">Tidak Ada Buku di Bank Buku</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Tidak ditemukan buku yang cocok dengan kriteria pencarian atau filter kategori saat ini.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Reset Filter
              </button>
              <button
                onClick={onOpenDriveModal}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Impor 1 Folder G-Drive</span>
              </button>
              <button
                onClick={onOpenAddModal}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                + Tambah Buku
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-10 text-center">
                    <button
                      onClick={handleSelectAll}
                      className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                      title={selectedBookIds.length === filteredBooks.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                    >
                      {selectedBookIds.length > 0 && selectedBookIds.length === filteredBooks.length ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Buku & Penulis</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Kategori</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">Penerbit / ISBN</th>
                  <th className="py-3.5 px-4 hidden sm:table-cell">Tahun & Halaman</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredBooks.map((book) => {
                  const isSelected = selectedBookIds.includes(book.id);
                  const isBorrowed = activeBorrowedSet.has(book.id);

                  return (
                    <tr 
                      key={book.id} 
                      className={`hover:bg-slate-50/70 transition-colors ${isSelected ? 'bg-indigo-50/40' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleSelect(book.id)}
                          className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Cover, Title & Author */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-14 rounded-lg overflow-hidden shadow-xs shrink-0">
                            <BookCover
                              src={book.coverUrl}
                              title={book.title}
                              author={book.author}
                              category={book.category}
                              coverBgColor={book.coverBgColor}
                              variant="thumb"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs sm:max-w-sm">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 
                                onClick={() => onSelectBookDetail(book)}
                                className="font-bold text-slate-900 text-xs sm:text-sm hover:text-indigo-600 transition cursor-pointer truncate"
                                title={book.title}
                              >
                                {book.title}
                              </h4>
                              {book.driveEmbedUrl && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  PDF Drive
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate mt-0.5">{book.author}</p>
                            <span className="inline-block md:hidden mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                              {book.category}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 hidden md:table-cell">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/60">
                          {book.category}
                        </span>
                      </td>

                      {/* Publisher & ISBN */}
                      <td className="py-3.5 px-4 hidden lg:table-cell text-xs text-slate-600">
                        <p className="font-medium text-slate-800 truncate max-w-[150px]">{book.publisher}</p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">{book.isbn}</p>
                      </td>

                      {/* Year & Pages */}
                      <td className="py-3.5 px-4 hidden sm:table-cell text-xs text-slate-600">
                        <p>{book.year}</p>
                        <p className="text-[11px] text-slate-400">{book.pageCount} hlm</p>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        {isBorrowed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Dipinjam
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Tersedia
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* Edit Book Button */}
                          {onEditBook && (
                            <button
                              onClick={() => onEditBook(book)}
                              className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                              title="Edit Keterangan Buku"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}

                          {/* View Detail Button */}
                          <button
                            onClick={() => onSelectBookDetail(book)}
                            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition cursor-pointer"
                            title="Pratinjau Detail Buku"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Read Book Button */}
                          <button
                            onClick={() => onReadBook(book)}
                            className="p-2 rounded-xl text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                            title="Buka / Uji Naskah Bacaan"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>

                          {/* Delete Book Button */}
                          <button
                            onClick={() => setBookToDelete(book)}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Hapus Buku Dari Bank"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* --- CONFIRMATION MODALS --- */}

      {/* 1. Single Book Delete Confirmation Modal */}
      {bookToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-2xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Hapus Buku Dari Bank</h3>
                <p className="text-xs text-slate-500">Tindakan ini akan menghapus buku secara permanen dari katalog.</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="w-12 h-16 rounded-lg overflow-hidden shadow-xs shrink-0">
                <BookCover
                  src={bookToDelete.coverUrl}
                  title={bookToDelete.title}
                  author={bookToDelete.author}
                  category={bookToDelete.category}
                  coverBgColor={bookToDelete.coverBgColor}
                  variant="thumb"
                />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-sm text-slate-900 truncate">{bookToDelete.title}</h4>
                <p className="text-xs text-slate-500 truncate">{bookToDelete.author}</p>
                <p className="text-[11px] text-slate-400 mt-1">{bookToDelete.category} &bull; {bookToDelete.isbn}</p>
              </div>
            </div>

            {activeBorrowedSet.has(bookToDelete.id) && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <b>Peringatan:</b> Buku ini saat ini sedang berada dalam status dipinjam. Menghapusnya akan membatalkan status pinjaman aktif secara otomatis.
                </span>
              </div>
            )}

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                onClick={() => setBookToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmSingleDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
              >
                Ya, Hapus Buku Ini
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Batch Delete Confirmation Modal */}
      {isBatchDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-2xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Hapus {selectedBookIds.length} Buku Terpilih</h3>
                <p className="text-xs text-slate-500">Buku yang dipilih akan dihapus dari bank buku perpustakaan.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Apakah Anda yakin ingin menghapus sebanyak <b>{selectedBookIds.length} buku</b> yang telah dipilih? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                onClick={() => setIsBatchDeleteConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmBatchDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
              >
                Hapus Semua ({selectedBookIds.length}) Buku
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Reset All Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-2xl">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Reset & Hapus Semua Buku</h3>
                <p className="text-xs text-slate-500">Kosongkan seluruh data buku yang terdata di Bank Buku ({books.length} buku).</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus <b>SEMUA ({books.length}) buku</b> yang terdata saat ini? Tindakan ini akan mengosongkan bank buku perpustakaan secara permanen sehingga Anda dapat mengelola atau mengimpor buku baru dari awal.
            </p>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus Semua Buku Terdata</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
