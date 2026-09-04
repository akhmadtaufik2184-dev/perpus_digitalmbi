import React, { useState, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import { extractDriveFileId } from '../lib/googleDrive';

interface BookCoverProps {
  src?: string;
  title: string;
  author?: string;
  category?: string;
  year?: number | string;
  coverBgColor?: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  variant?: 'card' | 'modal' | 'thumb';
  showCategoryTag?: boolean;
}

export const BookCover: React.FC<BookCoverProps> = ({
  src,
  title,
  author = '',
  category = '',
  year,
  coverBgColor = 'from-indigo-800 via-indigo-950 to-slate-950',
  alt,
  className = '',
  imgClassName = '',
  variant = 'card',
  showCategoryTag = false,
}) => {
  // Extract Drive ID if source is a Google Drive URL
  const driveFileId = src ? extractDriveFileId(src) : null;

  // Primary URL generator: prioritize lh3.googleusercontent.com CDN for public Drive files
  const getInitialSrc = (url?: string) => {
    if (!url) return '';
    const trimmed = url.trim();
    const id = extractDriveFileId(trimmed);
    if (id) {
      return `https://lh3.googleusercontent.com/d/${id}`;
    }
    return trimmed;
  };

  const [currentSrc, setCurrentSrc] = useState<string>(() => getInitialSrc(src));
  const [retryStage, setRetryStage] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(!src);

  // Synchronize when src prop changes
  useEffect(() => {
    const initial = getInitialSrc(src);
    setCurrentSrc(initial);
    setRetryStage(0);
    setHasError(!initial);
  }, [src]);

  const handleImageError = () => {
    if (driveFileId && retryStage === 0) {
      // Try secondary Google Drive thumbnail endpoint
      setRetryStage(1);
      setCurrentSrc(`https://drive.google.com/thumbnail?id=${driveFileId}&sz=w600`);
    } else {
      // Both failed or non-drive image failed to load -> display guaranteed digital cover fallback
      setHasError(true);
    }
  };

  const isThumb = variant === 'thumb';

  return (
    <div className={`relative w-full h-full overflow-hidden bg-slate-900 select-none ${className}`}>
      {/* 1. Actual Image Element */}
      {!hasError && currentSrc && (
        <img
          src={currentSrc}
          alt={alt || title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 relative z-10 ${imgClassName}`}
          onError={handleImageError}
        />
      )}

      {/* 2. Guaranteed Stylized Digital Cover Fallback */}
      <div
        className={`w-full h-full bg-gradient-to-br ${coverBgColor} flex flex-col justify-between relative shadow-inner overflow-hidden ${
          !hasError && currentSrc ? 'absolute inset-0 z-0' : 'relative z-10'
        }`}
      >
        {/* Book spine accent */}
        <div className="absolute top-0 bottom-0 left-0 w-2 sm:w-2.5 bg-black/35 border-r border-white/10 z-10" />

        {/* Subtle decorative background watermark */}
        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -left-4 top-1/3 w-16 h-16 rounded-full bg-white/5 pointer-events-none" />

        {isThumb ? (
          /* Thumbnail variant (compact) */
          <div className="p-1.5 pl-3 flex flex-col justify-between h-full relative z-20">
            <BookOpen className="w-3 h-3 text-white/60 shrink-0" />
            <div>
              <p className="text-[9px] font-bold text-white line-clamp-2 leading-tight drop-shadow-xs">
                {title}
              </p>
            </div>
          </div>
        ) : variant === 'modal' ? (
          /* Modal variant (spacious) */
          <div className="p-3.5 sm:p-4 pl-4.5 sm:pl-5 flex flex-col justify-between h-full relative z-20 text-white">
            <div>
              <div className="flex items-center justify-between gap-1">
                {showCategoryTag && category ? (
                  <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider text-amber-300 bg-black/40 px-2 py-0.5 rounded border border-white/10 backdrop-blur-xs max-w-[100px] truncate">
                    {category}
                  </span>
                ) : (
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-indigo-200 font-semibold flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-indigo-300" />
                    <span>E-Pustaka</span>
                  </span>
                )}
                {year && (
                  <span className="text-[9px] sm:text-[10px] text-white/60 font-mono">
                    {year}
                  </span>
                )}
              </div>
            </div>

            <div className="my-auto py-2">
              <h3 className="font-serif font-bold text-sm sm:text-base md:text-lg text-white line-clamp-3 leading-snug drop-shadow-md">
                {title}
              </h3>
              {author && (
                <p className="text-[10px] sm:text-xs text-indigo-200 mt-1 font-medium line-clamp-1">
                  {author}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[9px] sm:text-[10px] text-white/50">
              <span className="font-mono text-[8px] sm:text-[9px] uppercase tracking-widest text-indigo-200/80">
                Digital Library
              </span>
              <BookOpen className="w-3.5 h-3.5 text-white/40" />
            </div>
          </div>
        ) : (
          /* Card variant (compact & high-density) */
          <div className="p-2 sm:p-2.5 pl-3 sm:pl-3.5 flex flex-col justify-between h-full relative z-20 text-white">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[8px] sm:text-[9px] uppercase tracking-wider text-indigo-200 font-semibold flex items-center gap-1 truncate">
                <BookOpen className="w-2.5 h-2.5 text-indigo-300 shrink-0" />
                <span className="truncate">E-Pustaka</span>
              </span>
              {year && (
                <span className="text-[8px] sm:text-[9px] text-white/60 font-mono shrink-0">
                  {year}
                </span>
              )}
            </div>

            <div className="my-auto py-1">
              <h3 className="font-serif font-bold text-[11px] sm:text-xs md:text-sm text-white line-clamp-3 leading-tight drop-shadow-sm">
                {title}
              </h3>
              {author && (
                <p className="text-[9px] sm:text-[10px] text-indigo-200 mt-0.5 font-medium line-clamp-1">
                  {author}
                </p>
              )}
            </div>

            <div className="pt-1 border-t border-white/15 flex items-center justify-between text-[8px] sm:text-[9px] text-white/50">
              <span className="font-mono text-[7px] sm:text-[8px] uppercase tracking-widest text-indigo-200/80">
                MTs Digital
              </span>
              <BookOpen className="w-2.5 h-2.5 text-white/40" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
