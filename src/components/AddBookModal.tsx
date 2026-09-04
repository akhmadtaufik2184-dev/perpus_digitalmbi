import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  X, 
  Plus, 
  Sparkles, 
  FileText, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  CheckCircle2, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  HelpCircle,
  BookOpen,
  Wand2,
  RefreshCw
} from 'lucide-react';
import { Book, Category } from '../types';
import { 
  extractDriveFileId, 
  generateDrivePreviewUrl, 
  generateDriveThumbnailUrl, 
  parseBookMetadataFromInput,
  fetchDriveFileDetails,
  formatBookTitle
} from '../lib/googleDrive';
import { getAccessToken } from '../lib/auth';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBook: (book: Book) => void;
  onOpenDriveModal?: () => void;
  existingCategories?: string[];
}

const SUGGESTED_CATEGORIES: string[] = [
  'Agama & Keislaman',
  'Pelajaran & Buku Teks',
  'Sains & Teknologi',
  'Fiksi & Sastra',
  'Sejarah & Budaya',
  'Pengembangan Diri',
  'Bisnis & Ekonomi',
  'Biografi',
  'Anak & Remaja',
  'Umum & Referensi',
];

const COVER_PRESETS = [
  {
    name: 'Sastra Biru',
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Sains & Alam',
    url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Sejarah Klasik',
    url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Bisnis & Inovasi',
    url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Pengembangan Diri',
    url: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=600',
  },
];

export const AddBookModal: React.FC<AddBookModalProps> = ({
  isOpen,
  onClose,
  onAddBook,
  onOpenDriveModal,
  existingCategories = [],
}) => {
  const [activeTab, setActiveTab] = useState<'drive' | 'manual'>('drive');
  const [gdriveInputUrl, setGdriveInputUrl] = useState('');
  const [detectedFileId, setDetectedFileId] = useState<string | null>(null);
  const [showTestPreview, setShowTestPreview] = useState(false);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [autoFillSuccess, setAutoFillSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Category>('Pelajaran & Buku Teks');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState(2023);
  const [pageCount, setPageCount] = useState(214);
  const [pdfEmbedUrl, setPdfEmbedUrl] = useState('');
  const [chapter1Title, setChapter1Title] = useState('Bab 1: Pendahuluan');
  const [chapter1Content, setChapter1Content] = useState('');
  const [chapter2Title, setChapter2Title] = useState('Bab 2: Pokok Pembahasan');
  const [chapter2Content, setChapter2Content] = useState('');

  // Combined unique category options
  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    existingCategories.forEach((c) => { if (c && c.trim()) set.add(c.trim()); });
    SUGGESTED_CATEGORIES.forEach((c) => set.add(c));
    if (category && category.trim() && !set.has(category.trim())) {
      set.add(category.trim());
    }
    return Array.from(set);
  }, [existingCategories, category]);

  // Function to apply inferred metadata
  const applyInferredData = useCallback((meta: ReturnType<typeof parseBookMetadataFromInput>, reason?: string) => {
    if (meta.title) setTitle(meta.title);
    if (meta.author) setAuthor(meta.author);
    if (meta.category) {
      setCategory(meta.category);
      setIsCustomCategory(false);
    }
    if (meta.year) setYear(meta.year);
    if (meta.pageCount) setPageCount(meta.pageCount);
    if (meta.publisher) setPublisher(meta.publisher);
    if (meta.synopsis) setSynopsis(meta.synopsis);
    if (meta.coverUrl) setCoverUrl(meta.coverUrl);
    if (meta.chapter1Title) setChapter1Title(meta.chapter1Title);
    if (meta.chapter1Content) setChapter1Content(meta.chapter1Content);
    if (meta.chapter2Title) setChapter2Title(meta.chapter2Title);
    if (meta.chapter2Content) setChapter2Content(meta.chapter2Content);

    setAutoFillSuccess(reason || 'Data buku berhasil diisi otomatis!');
    setTimeout(() => {
      setAutoFillSuccess(null);
    }, 4000);
  }, []);

  // Auto-detect file ID and automatically populate all fields whenever gdriveInputUrl changes
  useEffect(() => {
    const handleUrlChange = async () => {
      if (!gdriveInputUrl.trim()) {
        setDetectedFileId(null);
        return;
      }

      const fileId = extractDriveFileId(gdriveInputUrl);
      if (fileId) {
        setDetectedFileId(fileId);
        const generatedEmbed = `https://drive.google.com/file/d/${fileId}/preview`;
        setPdfEmbedUrl(generatedEmbed);

        setIsAutoFilling(true);

        // Try to fetch file details from Google Drive API if user is authenticated
        let remoteFileName = '';
        try {
          const token = await getAccessToken();
          const driveDetails = await fetchDriveFileDetails(fileId, token);
          if (driveDetails && driveDetails.name) {
            remoteFileName = driveDetails.name;
          }
        } catch (err) {
          // ignore
        }

        // Infer metadata from URL, filename, or subject
        const sourceForInference = remoteFileName || gdriveInputUrl;
        const meta = parseBookMetadataFromInput(sourceForInference);
        
        // Ensure cover thumbnail is set from drive
        meta.coverUrl = generateDriveThumbnailUrl(fileId);

        applyInferredData(meta, 'Data buku (Judul, Penulis, Kategori, Tahun, Halaman, Penerbit) berhasil diisi otomatis!');
        setIsAutoFilling(false);
      } else {
        setDetectedFileId(null);
      }
    };

    handleUrlChange();
  }, [gdriveInputUrl, applyInferredData]);

  // Trigger manual auto-fill from Title text
  const handleAutoFillFromTitle = () => {
    if (!title.trim()) {
      alert('Ketikkan judul atau nama berkas terlebih dahulu untuk mengisi data otomatis.');
      return;
    }
    const meta = parseBookMetadataFromInput(title.trim());
    if (detectedFileId) {
      meta.coverUrl = generateDriveThumbnailUrl(detectedFileId);
    }
    applyInferredData(meta, `Data buku otomatis disesuaikan berdasarkan "${title}"!`);
  };

  const handleApplyDriveCover = () => {
    if (detectedFileId) {
      setCoverUrl(generateDriveThumbnailUrl(detectedFileId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !author.trim()) {
      alert('Harap isi judul dan penulis buku.');
      return;
    }

    const effectiveCover = coverUrl.trim() || (
      detectedFileId ? generateDriveThumbnailUrl(detectedFileId) : COVER_PRESETS[0].url
    );

    const effectiveEmbedUrl = pdfEmbedUrl.trim() || (
      detectedFileId ? `https://drive.google.com/file/d/${detectedFileId}/preview` : undefined
    );

    const effectiveSynopsis = synopsis.trim() || (
      detectedFileId 
        ? `Naskah e-book digital "${title}" yang tersinkronisasi dari Google Drive. Pembaca yang meminjam buku ini dapat mengakses dokumen PDF lengkap dalam mode pembaca terproteksi.`
        : `Buku "${title}" karya ${author}.`
    );

    const chapters = [
      {
        id: 1,
        title: chapter1Title.trim() || 'Bab 1: Ikhtisar Naskah',
        content: chapter1Content.trim() || `Selamat membaca naskah digital "${title}".\n\nBuku ini membahas konsep penting mengenai ${category}.\n\nRingkasan: ${effectiveSynopsis}\n\nSilakan gunakan mode tampilan PDF di bilah atas untuk membaca naskah lengkap secara interaktif.`,
      },
    ];

    if (chapter2Content.trim()) {
      chapters.push({
        id: 2,
        title: chapter2Title.trim() || 'Bab 2: Pembahasan Lanjutan',
        content: chapter2Content.trim(),
      });
    }

    const finalCategory = isCustomCategory && customCategoryText.trim()
      ? customCategoryText.trim()
      : (category.trim() || 'Umum & Referensi');

    const newBook: Book = {
      id: 'book_' + (detectedFileId ? `gdrive_${detectedFileId}` : Date.now()),
      title: title.trim(),
      author: author.trim(),
      category: finalCategory,
      coverUrl: effectiveCover,
      coverBgColor: 'from-slate-800 to-indigo-950',
      rating: 5.0,
      ratingCount: 1,
      year: Number(year) || new Date().getFullYear(),
      pageCount: Number(pageCount) || 120,
      publisher: publisher.trim() || 'Penerbit Digital Mandiri',
      isbn: `EBOOK-${(detectedFileId || Math.random().toString(36).substring(2, 8)).substring(0, 8).toUpperCase()}`,
      language: 'Bahasa Indonesia',
      isAvailable: true,
      popularScore: 90,
      synopsis: effectiveSynopsis,
      driveEmbedUrl: effectiveEmbedUrl,
      driveFileId: detectedFileId || undefined,
      driveWebViewLink: gdriveInputUrl.trim() || effectiveEmbedUrl,
      chapters,
      source: detectedFileId ? 'google_drive' : 'local',
    };

    onAddBook(newBook);
    onClose();

    // Reset Form
    setTitle('');
    setAuthor('');
    setSynopsis('');
    setCoverUrl('');
    setPublisher('');
    setGdriveInputUrl('');
    setDetectedFileId(null);
    setPdfEmbedUrl('');
    setChapter1Content('');
    setChapter2Content('');
    setShowTestPreview(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 my-8 animate-slide-up">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">Tambah Buku ke Bank Buku</h3>
              <p className="text-xs text-slate-400">Daftarkan e-book dari tautan PDF Google Drive dengan pengisian otomatis</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 bg-slate-50 px-6 pt-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('drive')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition cursor-pointer ${
              activeTab === 'drive'
                ? 'bg-white border-indigo-600 text-indigo-600 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LinkIcon className="w-4 h-4 text-indigo-600" />
            <span>Dari Link PDF Google Drive</span>
            <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] rounded-md font-bold">
              Isi Otomatis Aktif
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition cursor-pointer ${
              activeTab === 'manual'
                ? 'bg-white border-indigo-600 text-indigo-600 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Input Naskah Teks Manual</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[72vh] overflow-y-auto text-xs sm:text-sm text-slate-700">
          
          {/* FOLDER IMPORT PROMPT BANNER */}
          {onOpenDriveModal && (
            <div className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-emerald-900 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-base">📁</span>
                <span>
                  <strong>Punya 1 folder penuh buku di Google Drive?</strong> Impor seluruh folder sekaligus dengan detail terisi otomatis.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDriveModal();
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shrink-0 transition cursor-pointer shadow-xs"
              >
                Buka Impor 1 Folder
              </button>
            </div>
          )}

          {/* AUTO FILL SUCCESS BANNER */}
          {autoFillSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2 text-emerald-800 text-xs animate-slide-up shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">{autoFillSuccess}</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-md">
                Auto-Filled
              </span>
            </div>
          )}

          {/* SECTION: GOOGLE DRIVE LINK INPUT (ALWAYS SHOWN IN DRIVE TAB) */}
          {activeTab === 'drive' && (
            <div className="p-4 bg-gradient-to-br from-indigo-50/90 via-sky-50/60 to-white rounded-2xl border border-indigo-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-900 font-bold">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
                    G
                  </div>
                  <span>Tautan Preview / Berbagi Dokumen Google Drive</span>
                </div>
                <span className="text-[11px] text-indigo-600 font-medium">Auto-Fill Otomatis</span>
              </div>

              <div>
                <input
                  type="url"
                  value={gdriveInputUrl}
                  onChange={(e) => setGdriveInputUrl(e.target.value)}
                  placeholder="Tempel link Google Drive di sini (misal: https://drive.google.com/file/d/.../view)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs font-mono"
                />
              </div>

              {/* Quick Preset Example Links */}
              <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-500">
                <span className="font-semibold text-slate-600 flex items-center gap-1">
                  <Wand2 className="w-3 h-3 text-indigo-600" /> Contoh Cepat:
                </span>
                <button
                  type="button"
                  onClick={() => setGdriveInputUrl('https://drive.google.com/file/d/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I/view?title=Sejarah_Kebudayaan_Islam_Kelas_XII')}
                  className="px-2 py-0.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md font-medium border border-indigo-200 transition cursor-pointer"
                >
                  📖 SKI Kelas XII Madrasah
                </button>
                <button
                  type="button"
                  onClick={() => setGdriveInputUrl('https://drive.google.com/file/d/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I/view?title=Panduan_Literasi_Digital_Indonesia_2023')}
                  className="px-2 py-0.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-md font-medium border border-slate-200 transition cursor-pointer"
                >
                  💻 Panduan Literasi & Digital
                </button>
              </div>

              {/* Status Badge & Helpers */}
              {detectedFileId ? (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>ID File Terdeteksi: <strong className="font-mono">{detectedFileId.substring(0, 12)}...</strong></span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleApplyDriveCover}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Pakai Sampul Drive</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowTestPreview(!showTestPreview)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      {showTestPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showTestPreview ? 'Tutup Uji Pratinjau' : 'Uji Pratinjau PDF'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-white/80 p-2.5 rounded-xl border border-slate-100">
                  <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <p>
                    Tempelkan tautan Google Drive PDF di atas. Sistem akan <strong>mengisi Judul, Penulis, Kategori, Tahun Terbit, Estimasi Halaman, dan Penerbit secara otomatis</strong>.
                  </p>
                </div>
              )}

              {/* Collapsible PDF Preview Tester */}
              {showTestPreview && detectedFileId && (
                <div className="pt-2">
                  <div className="text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                    <span>Pratinjau Nyata Naskah PDF Google Drive:</span>
                    <a
                      href={gdriveInputUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline flex items-center gap-1 text-[11px]"
                    >
                      Buka di Tab Baru <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-300 bg-white shadow-inner">
                    <iframe
                      src={`https://drive.google.com/file/d/${detectedFileId}/preview`}
                      title="Uji Pratinjau PDF"
                      className="w-full h-full"
                      allow="autoplay"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BASIC METADATA FIELDS (AUTO FILLED) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-800">Judul Buku *</label>
              <button
                type="button"
                onClick={handleAutoFillFromTitle}
                className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                title="Sesuaikan Penulis, Kategori, Tahun, & Penerbit otomatis berdasarkan judul ini"
              >
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>Isi Otomatis dari Judul</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Sejarah Kebudayaan Islam Kelas XII"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Penulis *</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nama Penulis atau Penyusun (misal: Direktorat KSKK Madrasah / Kemenag RI)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-800">Kategori *</label>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomCategory(!isCustomCategory);
                    if (!isCustomCategory && !customCategoryText) {
                      setCustomCategoryText(category);
                    }
                  }}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold hover:underline cursor-pointer"
                >
                  {isCustomCategory ? 'Pilih dari Daftar' : '+ Kategori Kustom'}
                </button>
              </div>

              {isCustomCategory ? (
                <input
                  type="text"
                  required
                  value={customCategoryText}
                  onChange={(e) => {
                    setCustomCategoryText(e.target.value);
                    setCategory(e.target.value);
                  }}
                  placeholder="Ketik kategori baru (misal: Agama & Keislaman, Riset, dll)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-indigo-50/50 text-slate-800 font-medium"
                />
              ) : (
                <select
                  value={category}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setIsCustomCategory(true);
                      setCustomCategoryText('');
                    } else {
                      setCategory(e.target.value);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="__custom__">+ Tambah Kategori Baru...</option>
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Tahun Terbit</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Estimasi Halaman</label>
              <input
                type="number"
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Penerbit</label>
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Nama Penerbit / Institusi"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800 font-medium"
              />
            </div>
          </div>

          {/* Cover URL & Presets */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1 flex items-center justify-between">
              <span>URL / Gambar Sampul Buku</span>
              <span className="text-[11px] text-slate-400">Thumbnail Drive, upload, atau preset</span>
            </label>
            <div className="flex items-center gap-2.5 mb-2">
              {coverUrl && (
                <div className="relative aspect-[3/4] w-11 rounded-lg overflow-hidden border border-slate-300 bg-slate-100 shrink-0 shadow-xs">
                  <img
                    src={coverUrl}
                    alt="Preview Sampul"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... atau tautan gambar sampul"
                className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <ImageIcon className="w-3 h-3" /> Pilihan Sampul Cepat:
              </span>
              {detectedFileId && (
                <button
                  type="button"
                  onClick={handleApplyDriveCover}
                  className="px-2 py-1 text-[11px] font-bold rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition cursor-pointer"
                >
                  📸 Thumbnail Drive
                </button>
              )}
              {COVER_PRESETS.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setCoverUrl(preset.url)}
                  className={`px-2 py-1 text-[11px] rounded-lg border transition cursor-pointer ${
                    coverUrl === preset.url
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Synopsis */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">Sinopsis / Ringkasan Buku</label>
            <textarea
              rows={2}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="Tuliskan ringkasan isi buku untuk pembaca perpustakaan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 text-slate-800"
            />
          </div>

          {/* MANUAL TEXT CHAPTERS (SHOW IN MANUAL TAB OR AS OPTIONAL COMPANION) */}
          {activeTab === 'manual' && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Naskah Bacaan Teks (Mode Pembaca)</span>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Judul Bab 1</label>
                <input
                  type="text"
                  value={chapter1Title}
                  onChange={(e) => setChapter1Title(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs mb-2"
                />
                <label className="block font-medium text-slate-700 mb-1">Teks Isi Bab 1</label>
                <textarea
                  rows={3}
                  value={chapter1Content}
                  onChange={(e) => setChapter1Content(e.target.value)}
                  placeholder="Tuliskan naskah isi bab 1 agar pembaca yang meminjam buku dapat membaca langsung..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-serif"
                />
              </div>

              <div className="pt-2 border-t border-slate-200">
                <label className="block font-medium text-slate-700 mb-1">Judul Bab 2 (Opsional)</label>
                <input
                  type="text"
                  value={chapter2Title}
                  onChange={(e) => setChapter2Title(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs mb-2"
                />
                <label className="block font-medium text-slate-700 mb-1">Teks Isi Bab 2 (Opsional)</label>
                <textarea
                  rows={3}
                  value={chapter2Content}
                  onChange={(e) => setChapter2Content(e.target.value)}
                  placeholder="Tuliskan naskah isi bab 2..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-serif"
                />
              </div>
            </div>
          )}

          {/* Submit Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>Otomatis tersedia di Katalog & Bank Buku</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md hover:shadow-indigo-500/25 flex items-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Simpan ke Bank Buku</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
