import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cloud, 
  RefreshCw, 
  Check, 
  BookOpen, 
  ExternalLink, 
  Key, 
  Search, 
  Folder, 
  AlertCircle, 
  Sparkles, 
  FolderPlus,
  Zap,
  Info,
  CheckCircle2,
  FileCheck,
  Layers,
  ChevronRight,
  Eye
} from 'lucide-react';
import { Book } from '../types';
import { BookCover } from './BookCover';
import { 
  fetchDriveFolderFiles, 
  driveFileToBook, 
  DEFAULT_FOLDER_ID, 
  DEFAULT_FOLDER_URL, 
  DriveFile, 
  extractFolderIdFromUrl 
} from '../lib/googleDrive';
import { getAccessToken } from '../lib/auth';
import { User } from 'firebase/auth';

interface GoogleDriveImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportBooks: (books: Book[]) => void;
  currentUser: User | null;
  onGoogleSignIn: () => Promise<void>;
  existingBookIds: string[];
}

export const GoogleDriveImportModal: React.FC<GoogleDriveImportModalProps> = ({
  isOpen,
  onClose,
  onImportBooks,
  currentUser,
  onGoogleSignIn,
  existingBookIds,
}) => {
  const [folderInput, setFolderInput] = useState<string>(DEFAULT_FOLDER_URL);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [authNeeded, setAuthNeeded] = useState<boolean>(false);
  const [filterSearch, setFilterSearch] = useState<string>('');
  const [previewBookDetail, setPreviewBookDetail] = useState<Book | null>(null);

  const loadFolderFiles = async (inputUrlOrId: string) => {
    setLoading(true);
    setError(null);
    setAuthNeeded(false);

    const folderId = extractFolderIdFromUrl(inputUrlOrId);
    const token = await getAccessToken();

    try {
      const result = await fetchDriveFolderFiles(folderId, token);
      setFiles(result.files);

      if (result.authRequired && !currentUser) {
        setAuthNeeded(true);
      }

      if (result.error) {
        setError(result.error);
      }
      
      // Auto-select all files by default for 1-click full folder import
      const initialSelected = new Set<string>();
      result.files.forEach(f => {
        initialSelected.add(f.id);
      });
      setSelectedFileIds(initialSelected);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat berkas dari Google Drive.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadFolderFiles(folderInput);
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleToggleSelect = (fileId: string) => {
    const next = new Set(selectedFileIds);
    if (next.has(fileId)) {
      next.delete(fileId);
    } else {
      next.add(fileId);
    }
    setSelectedFileIds(next);
  };

  const handleSelectAll = () => {
    if (selectedFileIds.size === files.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(files.map(f => f.id)));
    }
  };

  // Direct 1-Click Import All Folder Files
  const handleImportAllFolder = () => {
    const importedBooks = files.map((f, i) => driveFileToBook(f, i));
    onImportBooks(importedBooks);
    onClose();
  };

  // Selective Import
  const handleImportSelected = () => {
    const selectedFiles = files.filter(f => selectedFileIds.has(f.id));
    const importedBooks = selectedFiles.map((f, i) => driveFileToBook(f, i));
    onImportBooks(importedBooks);
    onClose();
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
    (f.description && f.description.toLowerCase().includes(filterSearch.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-2xl shadow-md">
              <FolderPlus className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Impor 1 Folder Buku Google Drive
                </h3>
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-full text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Auto-Fill Otomatis
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Tambahkan 1 folder e-book sekaligus: Judul, Penulis, Kategori, Sinopsis & Detail diisi otomatis
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Folder Input & Auto-Fill Information */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/60 space-y-3">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Folder className="w-4 h-4 text-indigo-400" />
              <span>Tautan / ID Folder Google Drive:</span>
            </label>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Semua PDF di dalam folder akan diproses & diekstrak</span>
            </span>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono shadow-inner"
              />
            </div>
            <button
              onClick={() => loadFolderFiles(folderInput)}
              disabled={loading}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition disabled:opacity-50 cursor-pointer shrink-0 shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Folder</span>
            </button>
          </div>

          {/* Preset Quick Folders */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-slate-400">Contoh Folder:</span>
              <button
                type="button"
                onClick={() => {
                  setFolderInput(DEFAULT_FOLDER_URL);
                  loadFolderFiles(DEFAULT_FOLDER_URL);
                }}
                className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg text-[11px] font-medium transition cursor-pointer flex items-center gap-1"
              >
                📚 Repositori Buku Digital Madrasah & Sekolah
              </button>
            </div>

            {currentUser ? (
              <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Terhubung Google: {currentUser.email}
              </span>
            ) : (
              <button
                onClick={async () => {
                  await onGoogleSignIn();
                  loadFolderFiles(folderInput);
                }}
                className="text-xs text-indigo-300 hover:text-indigo-200 underline flex items-center gap-1"
              >
                <Key className="w-3.5 h-3.5" /> Masuk Akun Google untuk Akses Drive Penuh
              </button>
            )}
          </div>

          {/* Auto-Fill Feature Highlights Banner */}
          <div className="p-3 bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/80 border border-indigo-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-indigo-200">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                <strong>Sistem Auto-Fill Cerdas:</strong> Menghasilkan Judul Rapi, Penulis, Kategori Otomatis, Sinopsis Edukatif, Halaman, Penerbit, Bab Bacaan & Sampul Thumbnail.
              </span>
            </div>
            {files.length > 0 && (
              <button
                onClick={handleImportAllFolder}
                className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Langsung Impor 1 Folder Penuh ({files.length} Buku)</span>
              </button>
            )}

            <div className="w-full mt-1 pt-2 border-t border-indigo-500/20 text-[11px] text-slate-300 flex items-center gap-1.5">
              <span className="text-amber-400 font-bold shrink-0">💡 Tips Akses HP Guru/Siswa:</span>
              <span className="text-slate-300">
                Pastikan berkas/folder Google Drive diatur ke <strong>"Siapa saja yang memiliki link"</strong> (Akses Publik / Lihat Saja) agar gambar sampul buku dan isi PDF dapat terbuka di HP tanpa kendala login akun Google.
              </span>
            </div>
          </div>
        </div>

        {/* Content Body: Files List & Preview */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          
          {authNeeded && !currentUser && (
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-start gap-3 text-indigo-200 text-xs">
              <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <p>
                  Masuk dengan akun Google Anda untuk menyinkronkan seluruh dokumen terbaru secara langsung dari folder Google Drive pribadi / institusi Anda.
                </p>
                <button
                  onClick={async () => {
                    await onGoogleSignIn();
                    loadFolderFiles(folderInput);
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" /> Masuk Akun Google OAuth
                </button>
              </div>
            </div>
          )}

          {error && !authNeeded && (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-amber-200 text-xs">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Search inside drive folder */}
          {files.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  placeholder="Saring buku di folder (judul, penulis, atau kata kunci)..."
                  className="w-full pl-10 pr-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAll}
                  className="text-xs font-medium text-slate-300 hover:text-white bg-slate-800 px-3 py-2 rounded-xl border border-slate-700 transition cursor-pointer"
                >
                  {selectedFileIds.size === files.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
                <span className="text-xs text-indigo-300 font-semibold px-2">
                  Terpilih: <b>{selectedFileIds.size}</b>/{files.length}
                </span>
              </div>
            </div>
          )}

          {/* Files Grid with Auto-Fill Details Preview */}
          {loading ? (
            <div className="py-16 text-center text-slate-400 space-y-3">
              <RefreshCw className="w-9 h-9 animate-spin mx-auto text-indigo-400" />
              <p className="text-sm font-semibold text-slate-200">Membaca Dokumen & Mengekstrak Detail Buku...</p>
              <p className="text-xs text-slate-500">Menganalisis judul, penulis, kategori, sinopsis, dan sampul thumbnail</p>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="py-16 text-center text-slate-400 space-y-3">
              <BookOpen className="w-12 h-12 mx-auto text-slate-600" />
              <p className="text-base font-bold text-slate-300">Tidak ada berkas yang ditemukan</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Pastikan tautan folder valid dan dapat diakses publik atau melalui akun Google Anda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredFiles.map((file, idx) => {
                const isSelected = selectedFileIds.has(file.id);
                const isAlreadyImported = existingBookIds.includes(`gdrive_${file.id}`);
                const bookMeta = driveFileToBook(file, idx);

                return (
                  <div
                    key={file.id}
                    className={`p-4 rounded-2xl border transition relative flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-950/30 border-indigo-500/60 shadow-lg'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top Row: Checkbox, Cover, and Inferred Title/Author */}
                    <div className="flex items-start gap-3">
                      
                      {/* Checkbox */}
                      <button
                        type="button"
                        onClick={() => handleToggleSelect(file.id)}
                        className="pt-1 cursor-pointer"
                        title={isSelected ? 'Batalkan pilihan' : 'Pilih buku ini'}
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          isSelected 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs' 
                            : 'border-slate-700 bg-slate-950 hover:border-slate-500'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </button>

                      {/* Mini Thumbnail Cover */}
                      <div className="w-14 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-800 border border-slate-700 relative shadow-md">
                        <BookCover
                          src={bookMeta.coverUrl}
                          title={bookMeta.title}
                          author={bookMeta.author}
                          category={bookMeta.category}
                          coverBgColor={bookMeta.coverBgColor}
                          variant="thumb"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[8px] font-bold text-center py-0.5 text-indigo-300 uppercase z-20">
                          PDF
                        </span>
                      </div>

                      {/* Metadata Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-tight">
                            {bookMeta.title}
                          </h4>
                        </div>
                        
                        <p className="text-xs text-indigo-300 font-medium line-clamp-1">
                          ✍️ {bookMeta.author}
                        </p>

                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-400 pt-0.5">
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                            {bookMeta.category}
                          </span>
                          <span className="text-slate-500">&bull;</span>
                          <span>{bookMeta.year}</span>
                          <span className="text-slate-500">&bull;</span>
                          <span>{bookMeta.pageCount} hlm</span>
                        </div>
                      </div>

                    </div>

                    {/* Auto-filled Synopsis Snippet */}
                    <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                      <span className="font-semibold text-indigo-400">Sinopsis Otomatis: </span>
                      {bookMeta.synopsis}
                    </div>

                    {/* Footer tags & Preview trigger */}
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/60">
                      <div className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-semibold">
                          {isAlreadyImported ? 'Sudah di Perpustakaan' : 'Detail Siap Diimpor'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPreviewBookDetail(bookMeta)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat Detail Lengkap</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="p-5 border-t border-slate-800 bg-slate-900/95 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            Terpilih: <span className="font-bold text-indigo-300 text-sm">{selectedFileIds.size}</span> dari {files.length} buku dalam folder
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
            >
              Batal
            </button>

            {/* Quick 1-Click Import All Button */}
            <button
              onClick={handleImportAllFolder}
              disabled={files.length === 0}
              className="px-4 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg hover:shadow-emerald-500/20 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
              title="Tambahkan semua buku di folder tanpa perlu memilih satu-persatu"
            >
              <Zap className="w-4 h-4" />
              <span>Impor 1 Folder ({files.length})</span>
            </button>

            {/* Selected Import Button */}
            <button
              onClick={handleImportSelected}
              disabled={selectedFileIds.size === 0}
              className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl shadow-lg hover:shadow-indigo-500/25 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
            >
              <Cloud className="w-4 h-4" />
              <span>Impor ({selectedFileIds.size}) Terpilih</span>
            </button>
          </div>
        </div>

      </div>

      {/* Book Metadata Preview Submodal */}
      {previewBookDetail && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 text-slate-100 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h4 className="font-bold text-sm text-white">Pratinjau Detail Otomatis</h4>
              </div>
              <button
                onClick={() => setPreviewBookDetail(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-20 h-28 rounded-xl overflow-hidden shadow-md shrink-0 bg-slate-800">
                <BookCover
                  src={previewBookDetail.coverUrl}
                  title={previewBookDetail.title}
                  author={previewBookDetail.author}
                  category={previewBookDetail.category}
                  coverBgColor={previewBookDetail.coverBgColor}
                  variant="thumb"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <h4 className="font-bold text-sm text-white leading-tight">{previewBookDetail.title}</h4>
                <p className="text-xs text-indigo-300 font-medium">Penulis: {previewBookDetail.author}</p>
                <p className="text-[11px] text-slate-400">Penerbit: {previewBookDetail.publisher}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                    {previewBookDetail.category}
                  </span>
                  <span>{previewBookDetail.year}</span>
                  <span>&bull;</span>
                  <span>{previewBookDetail.pageCount} hlm</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-300">Keterangan & Sinopsis Terisi:</label>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 leading-relaxed text-xs max-h-36 overflow-y-auto">
                {previewBookDetail.synopsis}
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-300">Daftar Bab Digital:</label>
              <div className="space-y-1 text-[11px] text-slate-400">
                {previewBookDetail.chapters.map(c => (
                  <div key={c.id} className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800">
                    {c.title}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setPreviewBookDetail(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
