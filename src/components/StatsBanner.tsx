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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 hover:shadow-md transition">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Book className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-800">{totalBooks}</p>
          <p className="text-xs text-slate-500 font-medium">Total Koleksi Buku</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 hover:shadow-md transition">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-baseline gap-1">
            <p className="text-2xl font-bold text-slate-800">{borrowedCount}</p>
            <span className="text-[11px] text-slate-400 font-semibold">/ 1 maks</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">Sedang Dipinjam</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 hover:shadow-md transition">
        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
          <BookmarkCheck className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-800">{favoritesCount}</p>
          <p className="text-xs text-slate-500 font-medium">Buku Favorit</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 hover:shadow-md transition">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-800">{completedCount}</p>
          <p className="text-xs text-slate-500 font-medium">Selesai Dibaca</p>
        </div>
      </div>
    </div>
  );
};
