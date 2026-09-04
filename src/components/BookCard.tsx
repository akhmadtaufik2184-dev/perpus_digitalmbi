import React from 'react';
import { Star, Bookmark, BookOpen, Clock, CheckCircle2, UserCheck, Eye } from 'lucide-react';
import { Book, BorrowedBook } from '../types';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  borrowedInfo?: BorrowedBook;
  isFavorite: boolean;
  isGuest?: boolean;
  density?: 'compact' | 'normal';
  onSelectBook: (book: Book) => void;
  onReadBook: (book: Book) => void;
  onToggleFavorite: (bookId: string, e: React.MouseEvent) => void;
  onBorrowBook: (bookId: string, e: React.MouseEvent) => void;
  onReturnBook: (bookId: string, e: React.MouseEvent) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  borrowedInfo,
  isFavorite,
  isGuest = false,
  density = 'compact',
  onSelectBook,
  onReadBook,
  onToggleFavorite,
  onBorrowBook,
  onReturnBook,
}) => {
  const isBorrowed = !!borrowedInfo && !borrowedInfo.returnedAt;
  const isCompact = density === 'compact';

  // Calculate days remaining if borrowed
  let daysRemaining = 0;
  if (isBorrowed && borrowedInfo) {
    const due = new Date(borrowedInfo.dueDate).getTime();
    const now = new Date().getTime();
    daysRemaining = Math.max(0, Math.ceil((due - now) / (1000 * 60 * 60 * 24)));
  }

  return (
    <div 
      onClick={() => onSelectBook(book)}
      className="group bg-white rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer relative"
    >
      {/* Top Cover Section */}
      <div>
        <div className="relative aspect-[3/4] w-full bg-slate-900 overflow-hidden">
          <BookCover
            src={book.coverUrl}
            title={book.title}
            author={book.author}
            category={book.category}
            year={book.year}
            coverBgColor={book.coverBgColor}
            variant="card"
            imgClassName="group-hover:scale-105 transition-transform duration-500"
          />

          {/* Category & Source Tag */}
          <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 flex items-center gap-1">
            <span className="px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-md text-[9px] sm:text-[10px] font-semibold bg-slate-900/85 backdrop-blur-md text-white shadow-xs max-w-[85px] sm:max-w-[100px] truncate">
              {book.category}
            </span>
          </div>

          {/* Favorite Toggle Button */}
          <button
            onClick={(e) => onToggleFavorite(book.id, e)}
            className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 p-1 sm:p-1.5 rounded-full backdrop-blur-md transition shadow-xs cursor-pointer ${
              isFavorite
                ? 'bg-rose-500 text-white'
                : 'bg-slate-900/60 text-slate-200 hover:bg-slate-900/90 hover:text-white'
            }`}
            title={isGuest ? 'Mode Tamu: Masuk anggota untuk favorit' : isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          >
            <Bookmark className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Borrow Status Badge Overlay */}
          {isBorrowed && !isGuest && (
            <div className="absolute bottom-0 inset-x-0 bg-amber-600/95 backdrop-blur-md text-white text-[9px] sm:text-[10px] py-0.5 sm:py-1 px-1.5 sm:px-2 flex items-center justify-between font-medium">
              <span className="flex items-center gap-1 truncate">
                <Clock className="w-2.5 h-2.5 shrink-0" /> {daysRemaining}h lagi
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase bg-amber-700/80 px-1 py-0.2 rounded font-bold">Aktif</span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className={isCompact ? "p-2 sm:p-2.5" : "p-2.5 sm:p-3.5"}>
          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-0.5 gap-1">
            <span className="font-medium text-slate-600 truncate">{book.author}</span>
            <div className="flex items-center gap-0.5 text-amber-500 font-semibold shrink-0">
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              <span>{book.rating}</span>
            </div>
          </div>

          <h3 className={`font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-indigo-600 transition ${
            isCompact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
          }`}>
            {book.title}
          </h3>

          {book.publisher && (
            <p className="text-[9px] sm:text-[10px] text-indigo-600 font-medium truncate mt-0.5">
              {book.publisher}
            </p>
          )}

          {!isCompact && (
            <p className="hidden sm:block text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
              {book.synopsis}
            </p>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className={`border-t border-slate-100 flex items-center gap-1 ${
        isCompact ? 'px-2 pb-2 pt-1.5' : 'px-2.5 pb-2.5 pt-2'
      }`}>
        {isGuest ? (
          /* Mode Tamu: HANYA melihat sinopsis */
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectBook(book);
            }}
            className="w-full py-1 sm:py-1.5 px-1.5 text-[10px] sm:text-[11px] font-semibold bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 rounded-lg flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
          >
            <Eye className="w-3 h-3 text-indigo-600 shrink-0" />
            <span>Sinopsis</span>
          </button>
        ) : isBorrowed ? (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReadBook(book);
              }}
              className="flex-1 py-1 sm:py-1.5 px-1 text-[10px] sm:text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center gap-1 shadow-xs transition cursor-pointer"
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="truncate">Baca</span>
            </button>
            <button
              onClick={(e) => onReturnBook(book.id, e)}
              className="py-1 sm:py-1.5 px-1.5 text-[9px] sm:text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition cursor-pointer shrink-0"
              title="Kembalikan buku ini"
            >
              Kembali
            </button>
          </>
        ) : (
          <button
            onClick={(e) => onBorrowBook(book.id, e)}
            className="w-full py-1 sm:py-1.5 px-1.5 text-[10px] sm:text-[11px] font-semibold bg-slate-900 hover:bg-indigo-600 text-white rounded-lg flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
          >
            <UserCheck className="w-3 h-3 shrink-0" />
            <span className="truncate">Pinjam</span>
          </button>
        )}
      </div>
    </div>
  );
};
