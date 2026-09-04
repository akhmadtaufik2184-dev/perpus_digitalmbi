import React from 'react';
import { Book, BookmarkCheck, Clock, Award } from 'lucide-react';

interface StatsBannerProps {
  totalBooks: number;
  borrowedCount: number;
  favoritesCount: number;
  completedCount: number;
}

export const StatsBanner: React.FC<StatsBannerProps> = ({
  totalBooks,
  borrowedCount,
  favoritesCount,
  completedCount,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-4 sm:mb-8">
      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2.5 sm:gap-3.5 hover:shadow-md transition">
        <div className="p-2 sm:p-3 bg-indigo-50 text-indigo-600 rounded-lg sm:rounded-xl shrink-0">
          <Book className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg sm:text-2xl font-bold text-slate-800 leading-tight">{totalBooks}</p>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Total Koleksi</p>
        </div>
      </div>

      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2.5 sm:gap-3.5 hover:shadow-md transition">
        <div className="p-2 sm:p-3 bg-amber-50 text-amber-600 rounded-lg sm:rounded-xl shrink-0">
          <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <p className="text-lg sm:text-2xl font-bold text-slate-800 leading-tight">{borrowedCount}</p>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-semibold">/ 1</span>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Dipinjam</p>
        </div>
      </div>

      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2.5 sm:gap-3.5 hover:shadow-md transition">
        <div className="p-2 sm:p-3 bg-rose-50 text-rose-600 rounded-lg sm:rounded-xl shrink-0">
          <BookmarkCheck className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg sm:text-2xl font-bold text-slate-800 leading-tight">{favoritesCount}</p>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Favorit</p>
        </div>
      </div>

      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-2.5 sm:gap-3.5 hover:shadow-md transition">
        <div className="p-2 sm:p-3 bg-emerald-50 text-emerald-600 rounded-lg sm:rounded-xl shrink-0">
          <Award className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-lg sm:text-2xl font-bold text-slate-800 leading-tight">{completedCount}</p>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Selesai Baca</p>
        </div>
      </div>
    </div>
  );
};
