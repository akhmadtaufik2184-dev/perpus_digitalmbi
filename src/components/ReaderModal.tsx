import React, { useState, useEffect } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Moon, 
  Sun, 
  BookOpen, 
  Bookmark, 
  List, 
  FileText,
  ShieldCheck,
  FileCheck
} from 'lucide-react';
import { Book } from '../types';

interface ReaderModalProps {
  book: Book | null;
  onClose: () => void;
  onSaveProgress?: (bookId: string, chapterIndex: number, progressPercent: number) => void;
}

export const ReaderModal: React.FC<ReaderModalProps> = ({
  book,
  onClose,
  onSaveProgress,
}) => {
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [readerTheme, setReaderTheme] = useState<'light' | 'sepia' | 'dark'>('light');
  const [showToc, setShowToc] = useState(false);
  const [bookmarkedChapters, setBookmarkedChapters] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'text' | 'pdf'>(book?.driveEmbedUrl ? 'pdf' : 'text');

  useEffect(() => {
    if (book) {
      setCurrentChapterIndex(0);
      setViewMode(book.driveEmbedUrl ? 'pdf' : 'text');
    }
  }, [book?.id]);

  if (!book) return null;

  const chapters = book.chapters && book.chapters.length > 0 ? book.chapters : [
    {
      id: 1,
      title: 'Bab 1: Ikhtisar Buku',
      content: book.synopsis || 'Tidak ada teks pratinjau tersedia untuk buku ini.'
    }
  ];

  const currentChapter = chapters[currentChapterIndex] || chapters[0];
  const totalChapters = chapters.length;
  const progressPercent = Math.round(((currentChapterIndex + 1) / totalChapters) * 100);

  const handleNextChapter = () => {
    if (currentChapterIndex < totalChapters - 1) {
      const nextIdx = currentChapterIndex + 1;
      setCurrentChapterIndex(nextIdx);
      if (onSaveProgress) {
        onSaveProgress(book.id, nextIdx, Math.round(((nextIdx + 1) / totalChapters) * 100));
      }
    }
  };

  const handlePrevChapter = () => {
    if (currentChapterIndex > 0) {
      const prevIdx = currentChapterIndex - 1;
      setCurrentChapterIndex(prevIdx);
      if (onSaveProgress) {
        onSaveProgress(book.id, prevIdx, Math.round(((prevIdx + 1) / totalChapters) * 100));
      }
    }
  };

  const toggleBookmark = () => {
    if (bookmarkedChapters.includes(currentChapterIndex)) {
      setBookmarkedChapters(bookmarkedChapters.filter((c) => c !== currentChapterIndex));
    } else {
      setBookmarkedChapters([...bookmarkedChapters, currentChapterIndex]);
    }
  };

  // Theme styling classes
  const themeClasses = {
    light: 'bg-amber-50/40 text-slate-800 border-slate-200',
    sepia: 'bg-[#f8f1e5] text-[#433422] border-[#e6d8c3]',
    dark: 'bg-slate-950 text-slate-200 border-slate-800',
  };

  const fontSizeClasses = {
    sm: 'text-sm leading-relaxed',
    md: 'text-base leading-relaxed sm:text-lg sm:leading-loose',
    lg: 'text-lg leading-loose sm:text-xl sm:leading-loose',
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-md animate-fade-in">
      
      {/* Top Controls Toolbar */}
      <div className={`px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between border-b ${themeClasses[readerTheme]} shadow-sm gap-2`}>
        
        {/* Title & Back */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-500/10 transition cursor-pointer"
            title="Tutup Pembaca"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold truncate max-w-xs sm:max-w-md">{book.title}</h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" /> Pinjaman Aktif
              </span>
            </div>
            <p className="text-xs opacity-75">{book.author} &bull; {viewMode === 'text' ? `Bab ${currentChapterIndex + 1} dari ${totalChapters}` : 'Tampilan PDF Buku'}</p>
          </div>
        </div>

        {/* Mode Selector & Controls */}
        <div className="flex items-center gap-2">
          
          {/* Mode Switcher (Mode Teks vs PDF Reader Buku) */}
          {book.driveEmbedUrl && (
            <div className="flex items-center bg-slate-500/10 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setViewMode('pdf')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>PDF Buku</span>
              </button>
              <button
                onClick={() => setViewMode('text')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === 'text'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Teks Digital</span>
              </button>
            </div>
          )}

          {viewMode === 'text' && (
            <>
              {/* TOC Toggle */}
              <button
                onClick={() => setShowToc(!showToc)}
                className={`p-2 rounded-xl transition cursor-pointer ${showToc ? 'bg-indigo-600 text-white' : 'hover:bg-slate-500/10'}`}
                title="Daftar Isi Bab"
              >
                <List className="w-4 h-4" />
              </button>

              {/* Bookmark Toggle */}
              <button
                onClick={toggleBookmark}
                className={`p-2 rounded-xl transition cursor-pointer ${
                  bookmarkedChapters.includes(currentChapterIndex) ? 'bg-amber-500 text-white' : 'hover:bg-slate-500/10'
                }`}
                title="Tandai Bab Ini"
              >
                <Bookmark className="w-4 h-4" />
              </button>

              <div className="w-px h-5 bg-slate-400/30 mx-1 hidden sm:block" />

              {/* Font Size Selector */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-500/10 p-1 rounded-xl">
                <button
                  onClick={() => setFontSize('sm')}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg cursor-pointer ${fontSize === 'sm' ? 'bg-indigo-600 text-white' : 'opacity-70'}`}
                >
                  A-
                </button>
                <button
                  onClick={() => setFontSize('md')}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg cursor-pointer ${fontSize === 'md' ? 'bg-indigo-600 text-white' : 'opacity-70'}`}
                >
                  A
                </button>
                <button
                  onClick={() => setFontSize('lg')}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg cursor-pointer ${fontSize === 'lg' ? 'bg-indigo-600 text-white' : 'opacity-70'}`}
                >
                  A+
                </button>
              </div>

              {/* Theme Selector */}
              <div className="flex items-center gap-1 bg-slate-500/10 p-1 rounded-xl">
                <button
                  onClick={() => setReaderTheme('light')}
                  className={`p-1.5 rounded-lg text-xs cursor-pointer ${readerTheme === 'light' ? 'bg-white text-slate-900 shadow-xs' : 'opacity-70'}`}
                  title="Tema Terang"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setReaderTheme('sepia')}
                  className={`px-2 py-0.5 rounded-lg text-xs font-serif cursor-pointer ${readerTheme === 'sepia' ? 'bg-[#e6d8c3] text-[#433422] shadow-xs' : 'opacity-70'}`}
                  title="Tema Sepia"
                >
                  Sepia
                </button>
                <button
                  onClick={() => setReaderTheme('dark')}
                  className={`p-1.5 rounded-lg text-xs cursor-pointer ${readerTheme === 'dark' ? 'bg-slate-800 text-white shadow-xs' : 'opacity-70'}`}
                  title="Tema Gelap"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-500/10 transition ml-2 cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

        </div>
      </div>

      {/* Reader Body / Content View */}
      <div className={`flex-1 overflow-y-auto relative ${themeClasses[readerTheme]} flex justify-center`}>
        
        {/* Sidebar Table of Contents Drawer */}
        {showToc && viewMode === 'text' && (
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-slate-900 text-slate-100 z-20 p-4 border-r border-slate-800 shadow-2xl overflow-y-auto animate-slide-right">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" /> Daftar Isi Bab
              </h3>
              <button onClick={() => setShowToc(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    setCurrentChapterIndex(idx);
                    setShowToc(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                    idx === currentChapterIndex
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <span className="truncate pr-2">{ch.title}</span>
                  {bookmarkedChapters.includes(idx) && (
                    <Bookmark className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* View Mode 1: EMBEDDED PDF ONLY (Isolated to this single borrowed book) */}
        {viewMode === 'pdf' && book.driveEmbedUrl ? (
          <div className="w-full max-w-5xl h-full p-2 sm:p-4 flex flex-col items-center">
            <div className="w-full flex-1 min-h-[600px] h-full rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-800 shadow-xl bg-white">
              <iframe
                src={book.driveEmbedUrl}
                title={book.title}
                className="w-full h-full min-h-[600px]"
                allow="autoplay"
              />
            </div>
          </div>
        ) : (
          /* View Mode 2: DIGITAL TEXT READER MODE */
          <div className="max-w-2xl w-full px-6 py-8 sm:py-12">
            <div className="mb-8 pb-4 border-b border-slate-400/20 text-center">
              <span className="text-xs uppercase tracking-widest opacity-60 font-mono">Bab {currentChapterIndex + 1}</span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold mt-1">{currentChapter.title}</h1>
            </div>

            <div className={`font-serif ${fontSizeClasses[fontSize]} whitespace-pre-line text-justify tracking-wide`}>
              {currentChapter.content}
            </div>

            {/* Bottom Chapter Navigator */}
            <div className="mt-16 pt-8 border-t border-slate-400/20 flex items-center justify-between">
              <button
                onClick={handlePrevChapter}
                disabled={currentChapterIndex === 0}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  currentChapterIndex === 0
                    ? 'opacity-30 cursor-not-allowed'
                    : 'hover:bg-slate-500/10 cursor-pointer'
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> Bab Sebelumnya
              </button>

              <span className="text-xs font-mono opacity-60">{progressPercent}% Dibaca</span>

              <button
                onClick={handleNextChapter}
                disabled={currentChapterIndex === totalChapters - 1}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  currentChapterIndex === totalChapters - 1
                    ? 'opacity-30 cursor-not-allowed'
                    : 'hover:bg-slate-500/10 cursor-pointer'
                }`}
              >
                Bab Selanjutnya <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Reading Progress Bar */}
      <div className="h-1 bg-slate-800 w-full">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

    </div>
  );
};
