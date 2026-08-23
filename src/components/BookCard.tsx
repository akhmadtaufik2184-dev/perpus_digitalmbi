import React from 'react';
import { Star, Bookmark, BookOpen, Clock, CheckCircle2, UserCheck, Eye } from 'lucide-react';
import { Book, BorrowedBook } from '../types';

interface BookCardProps {
  book: Book;
  borrowedInfo?: BorrowedBook;
  isFavorite: boolean;
  isGuest?: boolean;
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
  onSelectBook,
  onReadBook,
  onToggleFavorite,
  onBorrowBook,
  onReturnBook,
}) => {
  const isBorrowed = !!borrowedInfo && !borrowedInfo.returnedAt;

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
      className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer relative"
    >
      {/* Top Cover Section */}
      <div>
        <div className="relative aspect-[3/4] w-full bg-slate-100 overflow-hidden">
          <img
            src={book.coverUrl}
            alt={book.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              // Fallback gradient if image fails
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          {/* Fallback gradient styling when image loading */}
          <div className={`absolute inset-0 bg-gradient-to-br ${book.coverBgColor || 'from-indigo-900 to-slate-900'} p-4 flex flex-col justify-between -z-10`}>
            <span className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">{book.category}</span>
            <div>
              <h3 className="font-serif font-bold text-lg text-white line-clamp-2">{book.title}</h3>
              <p className="text-xs text-slate-300 mt-1">{book.author}</p>
            </div>
          </div>

          {/* Category & Source Tag */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/80 backdrop-blur-md text-white shadow-xs">
              {book.category}
            </span>
            <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-indigo-600/90 backdrop-blur-md text-white shadow-xs">
              E-Book
            </span>
          </div>

          {/* Favorite Toggle Button (Shown with tooltip or disabled feel for guest) */}
          <button
            onClick={(e) => onToggleFavorite(book.id, e)}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition shadow-xs ${
              isFavorite
                ? 'bg-rose-500 text-white'
                : 'bg-slate-900/60 text-slate-200 hover:bg-slate-900/90 hover:text-white'
            }`}
            title={isGuest ? 'Mode Tamu: Masuk anggota untuk favorit' : isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          >
            <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Borrow Status Badge Overlay */}
          {isBorrowed && !isGuest && (
            <div className="absolute bottom-0 inset-x-0 bg-amber-600/95 backdrop-blur-md text-white text-xs py-1.5 px-3 flex items-center justify-between font-medium">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Dipinjam ({daysRemaining} hari lagi)
              </span>
              <span className="text-[10px] uppercase bg-amber-700/80 px-1.5 py-0.5 rounded">Aktif</span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium text-slate-600">{book.author}</span>
            <div className="flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{book.rating}</span>
            </div>
          </div>

          <h3 className="font-semibold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition">
            {book.title}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
            {book.synopsis}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center gap-2">
        {isGuest ? (
          /* Mode Tamu: HANYA melihat sinopsis */
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectBook(book);
            }}
            className="w-full py-2.5 px-3 text-xs font-semibold bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-indigo-600" />
            <span>Lihat Sinopsis</span>
          </button>
        ) : isBorrowed ? (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReadBook(book);
              }}
              className="flex-1 py-2 px-3 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Baca (Dipinjam)</span>
            </button>
            <button
              onClick={(e) => onReturnBook(book.id, e)}
              className="py-2 px-3 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
              title="Kembalikan buku ini"
            >
              Kembalikan
            </button>
          </>
        ) : (
          <button
            onClick={(e) => onBorrowBook(book.id, e)}
            className="w-full py-2.5 px-3 text-xs font-medium bg-slate-900 hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Pinjam Buku untuk Membaca</span>
          </button>
        )}
      </div>
    </div>
  );
};
