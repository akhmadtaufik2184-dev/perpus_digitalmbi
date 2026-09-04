import React, { useState } from 'react';
import { X, Star, Bookmark, BookOpen, Clock, Calendar, Hash, Building2, CheckCircle2, UserCheck, Share2, Trash2, KeyRound, Info, Edit3 } from 'lucide-react';
import { Book, BorrowedBook } from '../types';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  borrowedInfo?: BorrowedBook;
  isFavorite: boolean;
  isGuest?: boolean;
  isSuperAdmin?: boolean;
  activeBorrowedBook?: Book | null;
  onClose: () => void;
  onReadBook: (book: Book) => void;
  onToggleFavorite: (bookId: string) => void;
  onBorrowBook: (bookId: string) => void;
  onReturnBook: (bookId: string) => void;
  onDeleteBook?: (bookId: string) => void;
  onEditBook?: (book: Book) => void;
  onOpenSuperAdminModal?: () => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  borrowedInfo,
  isFavorite,
  isGuest = false,
  isSuperAdmin = false,
  activeBorrowedBook,
  onClose,
  onReadBook,
  onToggleFavorite,
  onBorrowBook,
  onReturnBook,
  onDeleteBook,
  onEditBook,
  onOpenSuperAdminModal,
}) => {
  const [isConfirmDelete, setIsConfirmDelete] = useState(false);

  if (!book) return null;

  const isBorrowed = !!borrowedInfo && !borrowedInfo.returnedAt;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: book.title,
        text: `Membaca buku "${book.title}" karya ${book.author} di Perpustakaan Digital.`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Tautan buku telah disalin ke papan klip!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 my-8">
        
        {/* Header Modal Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100">
              {book.category}
            </span>
            {isGuest && (
              <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-700 text-xs font-medium rounded-full border border-amber-500/20">
                Mode Tamu: Pratinjau Sinopsis
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onEditBook && isSuperAdmin && (
              <button
                onClick={() => {
                  onEditBook(book);
                  onClose();
                }}
                className="px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200/80 transition flex items-center gap-1.5 cursor-pointer"
                title="Edit Keterangan Buku"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit Buku</span>
              </button>
            )}
            <button
              onClick={handleShare}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
              title="Bagikan"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-8 max-h-[80vh] overflow-y-auto">
          <div className="flex flex-col md:flex-row gap-4 sm:gap-8">
            
            {/* Book Cover Visual & Compact Mobile View */}
            <div className="flex flex-row md:flex-col items-center md:items-start gap-3 sm:gap-4 md:w-52 shrink-0">
              <div className="relative aspect-[3/4] w-24 sm:w-32 md:w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-slate-900 shrink-0">
                <BookCover
                  src={book.coverUrl}
                  title={book.title}
                  author={book.author}
                  category={book.category}
                  year={book.year}
                  coverBgColor={book.coverBgColor}
                  variant="modal"
                />
              </div>

              {/* Status Badge & Mobile Info Preview */}
              <div className="flex-1 md:w-full space-y-1.5 sm:space-y-2">
                <div className="md:hidden">
                  <h2 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">{book.title}</h2>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">{book.author}</p>
                </div>

                {isGuest ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg sm:rounded-xl bg-amber-50 text-amber-700 text-[11px] sm:text-xs font-semibold border border-amber-200 w-full justify-center">
                    <BookOpen className="w-3.5 h-3.5" /> Pratinjau Sinopsis
                  </div>
                ) : isBorrowed ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg sm:rounded-xl bg-amber-50 text-amber-700 text-[11px] sm:text-xs font-semibold border border-amber-200 w-full justify-center">
                    <Clock className="w-3.5 h-3.5" /> Sedang Dipinjam
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-700 text-[11px] sm:text-xs font-semibold border border-emerald-200 w-full justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Tersedia Dipinjam
                  </div>
                )}
              </div>
            </div>

            {/* Book Info & Details */}
            <div className="flex-1 space-y-4 sm:space-y-5">
              <div className="hidden md:block">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{book.title}</h2>
                <p className="text-sm font-medium text-slate-600 mt-1">Penulis: <span className="text-indigo-600">{book.author}</span></p>
              </div>

              {/* Rating & Stats */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[11px] sm:text-xs bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{book.rating}</span>
                  <span className="text-slate-400 font-normal">({book.ratingCount})</span>
                </div>
                <div className="w-px h-3.5 bg-slate-200" />
                <div className="flex items-center gap-1 text-slate-600">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  <span>{book.pageCount} Hal</span>
                </div>
                <div className="w-px h-3.5 bg-slate-200" />
                <div className="flex items-center gap-1 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tahun {book.year}</span>
                </div>
              </div>

              {/* Synopsis */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Sinopsis Buku</h3>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  {book.synopsis}
                </p>
              </div>

              {/* Chapter Outline */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Daftar Bab Digital ({book.chapters.length} Bab)</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {book.chapters.map((ch, idx) => (
                    <div key={ch.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/50 text-xs transition border border-slate-100">
                      <span className="font-medium text-slate-800">{ch.title}</span>
                      <span className="text-slate-400 font-mono">Bab {idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs border-t border-slate-100 pt-4">
                <div>
                  <span className="text-slate-400 block">Penerbit:</span>
                  <span className="font-medium text-slate-700 truncate block">{book.publisher}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Kode ISBN:</span>
                  <span className="font-mono text-slate-700">{book.isbn}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Format Dokumen:</span>
                  <span className="font-medium text-indigo-600">
                    {book.driveEmbedUrl ? 'PDF Google Drive' : 'Digital E-Book'}
                  </span>
                </div>
              </div>

              {/* 1-Book Borrow Limit Rule Reminder if user is borrowing another book */}
              {!isGuest && !isBorrowed && activeBorrowedBook && activeBorrowedBook.id !== book.id && (
                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900 animate-fade-in">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="font-bold text-amber-950">Aturan 1 Buku: </span>
                    Anda saat ini sedang meminjam <strong className="text-slate-900">"{activeBorrowedBook.title}"</strong>. Peminjaman buku ini akan otomatis menukar dan mengembalikan buku sebelumnya.
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(book.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition border ${
                isFavorite
                  ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Favorit Saya' : 'Tambah Favorit'}</span>
            </button>

            {onDeleteBook && isSuperAdmin && (
              <>
                {isConfirmDelete ? (
                  <div className="flex items-center gap-1.5 bg-rose-50 p-1 rounded-xl border border-rose-200 animate-fade-in">
                    <span className="text-[11px] font-bold text-rose-700 px-2">Hapus Buku?</span>
                    <button
                      onClick={() => {
                        onDeleteBook(book.id);
                        onClose();
                      }}
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Ya, Hapus
                    </button>
                    <button
                      onClick={() => setIsConfirmDelete(false)}
                      className="px-2 py-1 text-slate-600 hover:bg-rose-100 rounded-lg text-xs font-medium transition cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsConfirmDelete(true)}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
                    title="Hapus Buku Dari Bank"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isGuest ? (
              /* Mode Tamu: Informational notice + Login button */
              <div className="flex items-center gap-2">
                <div className="text-xs text-slate-500 hidden sm:flex items-center gap-1.5 bg-amber-50/80 px-3 py-2 rounded-xl border border-amber-200/60">
                  <Info className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Masuk dengan kode anggota untuk meminjam & membaca</span>
                </div>
                {onOpenSuperAdminModal && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenSuperAdminModal();
                    }}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Masuk Anggota / Admin</span>
                  </button>
                )}
              </div>
            ) : isBorrowed ? (
              <>
                <button
                  onClick={() => onReturnBook(book.id)}
                  className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Kembalikan Buku
                </button>
                <button
                  onClick={() => onReadBook(book)}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-2 transition cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Buka Buku (Dipinjam)</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onBorrowBook(book.id);
                }}
                className="px-6 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>
                  {activeBorrowedBook && activeBorrowedBook.id !== book.id
                    ? 'Tukar & Pinjam Buku Ini'
                    : 'Pinjam Buku untuk Mulai Membaca'}
                </span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
