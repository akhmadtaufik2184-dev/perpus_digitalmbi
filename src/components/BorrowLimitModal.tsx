import React from 'react';
import { 
  X, 
  AlertCircle, 
  ArrowRightLeft, 
  BookOpen, 
  RotateCcw, 
  ShieldAlert, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';
import { Book } from '../types';
import { BookCover } from './BookCover';

interface BorrowLimitModalProps {
  isOpen: boolean;
  currentBook: Book | null;
  targetBook: Book | null;
  onClose: () => void;
  onReturnAndBorrow: (currentBookId: string, targetBookId: string) => void;
  onReturnCurrentOnly: (currentBookId: string) => void;
  onOpenCurrentBook: (book: Book) => void;
}

export const BorrowLimitModal: React.FC<BorrowLimitModalProps> = ({
  isOpen,
  currentBook,
  targetBook,
  onClose,
  onReturnAndBorrow,
  onReturnCurrentOnly,
  onOpenCurrentBook,
}) => {
  if (!isOpen || !targetBook) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100 bg-amber-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">Batas Peminjaman: 1 Buku</h3>
              <p className="text-xs text-amber-800 font-medium">Ketentuan Perpustakaan Digital</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200/80 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Aturan Peminjaman: </span>
              Setiap anggota <strong>hanya diperbolehkan meminjam 1 buku sekaligus</strong>. Untuk meminjam buku lain, Anda harus mengembalikan buku yang sedang dipinjam terlebih dahulu.
            </div>
          </div>

          {/* Current Book vs Target Book Comparison Cards */}
          <div className="space-y-3">
            
            {/* 1. Buku yang Sedang Dipinjam */}
            {currentBook && (
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Buku yang Sedang Anda Pinjam:
                </span>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/90 flex items-center gap-3.5">
                  <div className="w-12 h-16 rounded-xl overflow-hidden shrink-0 shadow-xs">
                    <BookCover
                      src={currentBook.coverUrl}
                      title={currentBook.title}
                      author={currentBook.author}
                      category={currentBook.category}
                      coverBgColor={currentBook.coverBgColor}
                      variant="thumb"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                      Aktif Dipinjam
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate mt-1">
                      {currentBook.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate">{currentBook.author}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCurrentBook(currentBook);
                    }}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition text-xs font-semibold shrink-0 cursor-pointer"
                    title="Buka buku yang sedang dipinjam"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. Buku Baru yang Ingin Dipinjam */}
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Buku Baru yang Ingin Dipinjam:
              </span>
              <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-200 flex items-center gap-3.5">
                <div className="w-12 h-16 rounded-xl overflow-hidden shrink-0 shadow-xs">
                  <BookCover
                    src={targetBook.coverUrl}
                    title={targetBook.title}
                    author={targetBook.author}
                    category={targetBook.category}
                    coverBgColor={targetBook.coverBgColor}
                    variant="thumb"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                    Buku Pilihan Baru
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate mt-1">
                    {targetBook.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate">{targetBook.author}</p>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Actions */}
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl transition cursor-pointer"
          >
            Batal
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {currentBook && (
              <button
                type="button"
                onClick={() => {
                  onReturnAndBorrow(currentBook.id, targetBook.id);
                  onClose();
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-indigo-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Kembalikan Buku Lama & Pinjam Ini</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
