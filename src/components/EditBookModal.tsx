import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Save, 
  Image, 
  Upload, 
  BookOpen, 
  Calendar, 
  Hash, 
  Building2, 
  Layers, 
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Link,
  Plus,
  Trash2,
  FileText
} from 'lucide-react';
import { Book, Chapter } from '../types';
import { extractDriveFileId, generateDriveThumbnailUrl } from '../lib/googleDrive';

interface EditBookModalProps {
  isOpen: boolean;
  book: Book | null;
  existingCategories?: string[];
  onClose: () => void;
  onSaveBook: (updatedBook: Book) => void;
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
  {
    name: 'Khazanah Islam',
    url: 'https://images.unsplash.com/photo-1585036156171-384164a8c675?auto=format&fit=crop&q=80&w=600',
  },
];

export const EditBookModal: React.FC<EditBookModalProps> = ({
  isOpen,
  book,
  existingCategories = [],
  onClose,
  onSaveBook,
}) => {
  if (!isOpen || !book) return null;

  const [title, setTitle] = useState(book.title || '');
  const [author, setAuthor] = useState(book.author || '');
  const [category, setCategory] = useState(book.category || 'Pelajaran & Buku Teks');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [publisher, setPublisher] = useState(book.publisher || '');
  const [isbn, setIsbn] = useState(book.isbn || '');
  const [year, setYear] = useState(book.year || new Date().getFullYear());
  const [pageCount, setPageCount] = useState(book.pageCount || 100);
  const [synopsis, setSynopsis] = useState(book.synopsis || '');
  const [coverUrl, setCoverUrl] = useState(book.coverUrl || '');
  const [driveEmbedUrl, setDriveEmbedUrl] = useState(book.driveEmbedUrl || '');
  const [chapters, setChapters] = useState<Chapter[]>(book.chapters || []);
  const [activeTab, setActiveTab] = useState<'info' | 'cover' | 'chapters'>('info');
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync state whenever the selected book changes
  useEffect(() => {
    if (book) {
      setTitle(book.title || '');
      setAuthor(book.author || '');
      setCategory(book.category || 'Pelajaran & Buku Teks');
      setIsCustomCategory(false);
      setCustomCategoryText('');
      setPublisher(book.publisher || '');
      setIsbn(book.isbn || '');
      setYear(book.year || new Date().getFullYear());
      setPageCount(book.pageCount || 100);
      setSynopsis(book.synopsis || '');
      setCoverUrl(book.coverUrl || '');
      setDriveEmbedUrl(book.driveEmbedUrl || '');
      setChapters(book.chapters ? [...book.chapters] : []);
      setActiveTab('info');
      setSavedNotice(false);
    }
  }, [book]);

  // Combined category options
  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    existingCategories.forEach((c) => { if (c && c.trim()) set.add(c.trim()); });
    SUGGESTED_CATEGORIES.forEach((c) => set.add(c));
    if (category && category.trim() && !set.has(category.trim())) {
      set.add(category.trim());
    }
    return Array.from(set);
  }, [existingCategories, category]);

  // Local File Upload Handler for Cover
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        alert('Ukuran file foto sampul maksimal 3MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCoverUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Extract Drive Thumbnail
  const handleExtractDriveThumbnail = () => {
    if (!driveEmbedUrl) return;
    const fId = extractDriveFileId(driveEmbedUrl);
    if (fId) {
      const thumb = generateDriveThumbnailUrl(fId);
      setCoverUrl(thumb);
    } else {
      alert('Tidak ditemukan ID Google Drive yang valid pada tautan dokumen.');
    }
  };

  // Chapter management handlers
  const handleAddChapter = () => {
    const nextId = chapters.length > 0 ? Math.max(...chapters.map((c) => c.id)) + 1 : 1;
    setChapters([
      ...chapters,
      {
        id: nextId,
        title: `Bab ${chapters.length + 1}: Judul Bab Baru`,
        content: `Teks materi untuk bab ${chapters.length + 1}...`
      }
    ]);
  };

  const handleUpdateChapterTitle = (idx: number, newTitle: string) => {
    const updated = [...chapters];
    updated[idx].title = newTitle;
    setChapters(updated);
  };

  const handleUpdateChapterContent = (idx: number, newContent: string) => {
    const updated = [...chapters];
    updated[idx].content = newContent;
    setChapters(updated);
  };

  const handleDeleteChapter = (idx: number) => {
    if (chapters.length <= 1) {
      alert('Buku minimal harus memiliki 1 bab.');
      return;
    }
    const updated = chapters.filter((_, i) => i !== idx);
    setChapters(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Judul buku tidak boleh kosong.');
      return;
    }
    if (!author.trim()) {
      alert('Nama penulis tidak boleh kosong.');
      return;
    }

    const finalCategory = isCustomCategory && customCategoryText.trim()
      ? customCategoryText.trim()
      : (category.trim() || 'Umum & Referensi');

    const effectiveCover = coverUrl.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';

    const updatedBook: Book = {
      ...book,
      title: title.trim(),
      author: author.trim(),
      category: finalCategory,
      publisher: publisher.trim() || 'Penerbit Perpustakaan Digital',
      isbn: isbn.trim() || book.isbn || `978-${Math.floor(100000000 + Math.random() * 900000000)}`,
      year: Number(year) || new Date().getFullYear(),
      pageCount: Number(pageCount) || 100,
      synopsis: synopsis.trim() || 'Sinopsis dan keterangan buku digital.',
      coverUrl: effectiveCover,
      driveEmbedUrl: driveEmbedUrl.trim() || undefined,
      chapters: chapters.length > 0 ? chapters : book.chapters,
    };

    onSaveBook(updatedBook);
    setSavedNotice(true);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 my-8 flex flex-col max-h-[92vh]">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base sm:text-lg">Edit Keterangan Buku</h2>
              <p className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">Perbarui detail judul, penulis, penerbit, sampul, dan sinopsis</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-6 shrink-0 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'info'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Keterangan Utama</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cover')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'cover'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Image className="w-4 h-4" />
            <span>Sampul Buku</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('chapters')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'chapters'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Bab & Naskah Digital ({chapters.length})</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          
          {/* TAB 1: KETERANGAN UTAMA */}
          {activeTab === 'info' && (
            <div className="space-y-5 animate-fade-in text-xs sm:text-sm">
              
              {/* Quick Preview mini banner */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-4">
                <img
                  src={coverUrl || book.coverUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="w-14 h-20 object-cover rounded-xl shadow-xs bg-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {category}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm truncate mt-1">{title || 'Judul Belum Diisi'}</h4>
                  <p className="text-xs text-slate-500 truncate">{author || 'Penulis Belum Diisi'} • {publisher || 'Penerbit'}</p>
                </div>
              </div>

              {/* Judul Buku */}
              <div>
                <label className="block font-semibold text-slate-800 mb-1.5">
                  Judul Buku <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Sejarah Kebudayaan Islam Kelas X"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                />
              </div>

              {/* Penulis & Penerbit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    Penulis / Pengarang <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Contoh: Tim Direktorat KSKK Madrasah"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    Penerbit
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={publisher}
                      onChange={(e) => setPublisher(e.target.value)}
                      placeholder="Contoh: Kementerian Agama RI"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Kategori & ISBN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-semibold text-slate-800">
                      Kategori Buku <span className="text-rose-500">*</span>
                    </label>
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
                      {isCustomCategory ? 'Pilih dari Daftar' : '+ Kategori Baru'}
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
                      placeholder="Ketik kategori kustom..."
                      className="w-full px-4 py-2.5 rounded-xl border border-indigo-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-indigo-50/50 text-slate-800 font-medium"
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
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="__custom__">+ Tambah Kategori Baru...</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    Nomor Register / ISBN
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={isbn}
                      onChange={(e) => setIsbn(e.target.value)}
                      placeholder="Contoh: 978-623-00-1234-5"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Tahun & Jumlah Halaman */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    Tahun Terbit
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="number"
                      min={1900}
                      max={2099}
                      value={year}
                      onChange={(e) => setYear(parseInt(e.target.value) || 2023)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1.5">
                    Jumlah Halaman
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={pageCount}
                      onChange={(e) => setPageCount(parseInt(e.target.value) || 100)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Sinopsis */}
              <div>
                <label className="block font-semibold text-slate-800 mb-1.5">
                  Sinopsis & Deskripsi Naskah
                </label>
                <textarea
                  rows={4}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  placeholder="Tuliskan ringkasan pokok materi, bab utama, dan tujuan buku ini..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 leading-relaxed font-normal"
                />
              </div>

              {/* Tautan Google Drive Embed URL */}
              <div>
                <label className="block font-semibold text-slate-800 mb-1.5 flex items-center justify-between">
                  <span>Tautan Dokumen / Google Drive PDF (Opsional)</span>
                  {driveEmbedUrl && (
                    <a
                      href={driveEmbedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1 font-normal"
                    >
                      Buka Tautan <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </label>
                <div className="relative">
                  <Link className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="url"
                    value={driveEmbedUrl}
                    onChange={(e) => setDriveEmbedUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/.../preview"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 font-mono text-xs"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: EDIT SAMPUL BUKU */}
          {activeTab === 'cover' && (
            <div className="space-y-4 sm:space-y-6 animate-fade-in text-xs sm:text-sm">
              <div className="flex flex-row sm:flex-row gap-3 sm:gap-6 items-start">
                
                {/* Live Preview Card */}
                <div className="w-24 sm:w-48 shrink-0 flex flex-col items-center">
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mb-1.5">Pratinjau</p>
                  <div className="aspect-[3/4] w-24 sm:w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-md sm:shadow-lg border border-slate-200 bg-slate-100 relative group">
                    <img
                      src={coverUrl}
                      alt="Pratinjau Sampul"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';
                      }}
                    />
                  </div>
                </div>

                {/* Cover Controls */}
                <div className="flex-1 space-y-3 sm:space-y-4 w-full">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      URL Gambar Sampul
                    </label>
                    <input
                      type="url"
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50/50 text-slate-800 text-xs font-mono"
                    />
                  </div>

                  {/* Extract from GDrive */}
                  {driveEmbedUrl && (
                    <button
                      type="button"
                      onClick={handleExtractDriveThumbnail}
                      className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>Generate Sampul Otomatis dari Google Drive PDF</span>
                    </button>
                  )}

                  {/* Upload Local Image */}
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1.5">
                      Atau Unggah Gambar dari Perangkat
                    </label>
                    <label className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/20 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer transition text-center">
                      <Upload className="w-5 h-5 text-indigo-600 mb-1" />
                      <span className="text-xs font-semibold text-slate-700">Pilih Berkas Foto / Desain Sampul</span>
                      <span className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, WebP (Maks. 3MB)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Presets */}
                  <div>
                    <label className="block font-semibold text-slate-800 mb-2">
                      Pilih dari Pustaka Sampul HD
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {COVER_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setCoverUrl(preset.url)}
                          className={`group relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                            coverUrl === preset.url ? 'border-indigo-600 ring-2 ring-indigo-600/30' : 'border-transparent hover:opacity-90'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent p-1.5 flex items-end">
                            <span className="text-[10px] font-bold text-white leading-tight">{preset.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 3: EDIT BAB & NASKAH DIGITAL */}
          {activeTab === 'chapters' && (
            <div className="space-y-4 animate-fade-in text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Struktur Bab Naskah Bacaan</h3>
                  <p className="text-xs text-slate-500">Sesuaikan judul bab dan isi konten teks untuk pembaca digital</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddChapter}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Bab</span>
                </button>
              </div>

              <div className="space-y-4">
                {chapters.map((ch, idx) => (
                  <div key={ch.id || idx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        Bab {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteChapter(idx)}
                        className="text-slate-400 hover:text-rose-600 transition p-1 cursor-pointer"
                        title="Hapus Bab Ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Judul Bab</label>
                      <input
                        type="text"
                        value={ch.title}
                        onChange={(e) => handleUpdateChapterTitle(idx, e.target.value)}
                        placeholder={`Judul Bab ${idx + 1}`}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Isi Naskah / Materi Teks</label>
                      <textarea
                        rows={3}
                        value={ch.content}
                        onChange={(e) => handleUpdateChapterContent(idx, e.target.value)}
                        placeholder={`Teks bacaan materi untuk bab ${idx + 1}...`}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-indigo-500/25 flex items-center gap-2 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
