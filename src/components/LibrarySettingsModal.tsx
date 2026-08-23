import React, { useState, useEffect } from 'react';
import { 
  LibraryProfileSettings, 
  DEFAULT_LIBRARY_SETTINGS 
} from '../types';
import { 
  Building2, 
  School, 
  Image as ImageIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  UserCheck, 
  ShieldCheck, 
  Save, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  BookOpen, 
  Sparkles,
  FileText,
  HelpCircle,
  Upload
} from 'lucide-react';

interface LibrarySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: LibraryProfileSettings;
  onSaveSettings: (settings: LibraryProfileSettings) => void;
}

const PRESET_LOGOS = [
  {
    name: 'Logo Buku & Literasi Modern',
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&auto=format&fit=crop&q=80',
    icon: '📚'
  },
  {
    name: 'Logo Madrasah E-Library Hijau',
    url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?w=150&auto=format&fit=crop&q=80',
    icon: '🕌'
  },
  {
    name: 'Logo Pena & Ilmu Pengetahuan',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=150&auto=format&fit=crop&q=80',
    icon: '✍️'
  }
];

export const LibrarySettingsModal: React.FC<LibrarySettingsModalProps> = ({
  isOpen,
  onClose,
  currentSettings,
  onSaveSettings,
}) => {
  const [formData, setFormData] = useState<LibraryProfileSettings>(currentSettings);
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'officials' | 'preview'>('general');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(currentSettings);
      setIsSaved(false);
    }
  }, [isOpen, currentSettings]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  const handleResetToDefault = () => {
    if (window.confirm('Kembalikan profil & identitas ke pengaturan standar MTs Manbaul Islam?')) {
      setFormData(DEFAULT_LIBRARY_SETTINGS);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div 
        className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-4xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col max-h-[90vh] text-slate-100 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header Modal */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-md text-white">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">
                  Identitas & Profil Perpustakaan
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  MTs Manbaul Islam
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Kustomisasi nama madrasah, logo, alamat kop surat, nama kepala madrasah & kepala perpustakaan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 border-b border-slate-800 bg-slate-950/40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('general')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'general'
                ? 'border-indigo-500 text-indigo-300 bg-slate-800/60 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <School className="w-4 h-4" />
            <span>1. Profil & Kop Surat</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('officials')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'officials'
                ? 'border-indigo-500 text-indigo-300 bg-slate-800/60 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>2. Kepala Sekolah & Pustakawan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('preview')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'preview'
                ? 'border-indigo-500 text-indigo-300 bg-slate-800/60 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>3. Pratinjau Dokumen PDF</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: GENERAL & KOP SURAT */}
          {activeSubTab === 'general' && (
            <div className="space-y-5">
              
              {/* Nama Perpustakaan & Lembaga */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Nama Perpustakaan <span className="text-rose-400">*</span></span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.libraryName}
                    onChange={(e) => setFormData({ ...formData, libraryName: e.target.value })}
                    placeholder="e.g. Perpustakaan Digital MTs Manbaul Islam"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Ditampilkan pada judul aplikasi, navbar utama, dan baris utama Kop Surat.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <School className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Nama Madrasah / Sekolah / Institusi <span className="text-rose-400">*</span></span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.institutionName}
                    onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                    placeholder="e.g. MTs Manbaul Islam"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Nama satuan pendidikan resmi.
                  </span>
                </div>
              </div>

              {/* Organisasi Induk / Yayasan / Kemenag */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Yayasan / Instansi Naungan (Baris Atas Kop)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.parentOrganization}
                    onChange={(e) => setFormData({ ...formData, parentOrganization: e.target.value })}
                    placeholder="e.g. Yayasan Pendidikan Islam Manbaul Islam / Kementerian Agama"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                    <span>Status Akreditasi / Keterangan Lembaga</span>
                  </label>
                  <input
                    type="text"
                    value={formData.accreditation || ''}
                    onChange={(e) => setFormData({ ...formData, accreditation: e.target.value })}
                    placeholder="e.g. Akreditasi A (Unggul)"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Logo Perpustakaan / Madrasah */}
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-indigo-400" />
                    <span>Logo Perpustakaan / Lambang Madrasah</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    URL Gambar (PNG/JPG/SVG)
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {/* Logo Preview */}
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 border-2 border-indigo-500/40 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                    {formData.logoUrl ? (
                      <img 
                        src={formData.logoUrl} 
                        alt="Logo Preview" 
                        className="w-full h-full object-contain p-1"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <BookOpen className="w-8 h-8 text-indigo-400" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="url"
                      value={formData.logoUrl}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="Masukkan URL Logo, contoh: https://contoh.com/logo-mts.png"
                      className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 transition"
                    />

                    {/* Preset Logo Quick Select */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] text-slate-400 font-medium">Pilihan Cepat:</span>
                      {PRESET_LOGOS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFormData({ ...formData, logoUrl: preset.url })}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded-lg border border-slate-700 transition flex items-center gap-1 cursor-pointer"
                        >
                          <span>{preset.icon}</span>
                          <span>{preset.name}</span>
                        </button>
                      ))}
                      {formData.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, logoUrl: '' })}
                          className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                        >
                          Hapus Logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Alamat & Kontak Resmi untuk Kop Surat */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>Alamat & Kontak Resmi (Kop Surat PDF)</span>
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Alamat Lengkap Gedung / Madrasah
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. Jl. Raya Manbaul Islam, Kompleks Pendidikan Madrasah Tsanawiyah"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>Telepon / WhatsApp</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. (021) 8899-7766"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span>Email Resmi</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. perpustakaan@mtsmanbaulislam.sch.id"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-400" />
                      <span>Website Madrasah</span>
                    </label>
                    <input
                      type="text"
                      value={formData.website || ''}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      placeholder="e.g. www.mtsmanbaulislam.sch.id"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: OFFICIALS / PENGESAHAN TANDA TANGAN */}
          {activeSubTab === 'officials' && (
            <div className="space-y-6">
              
              <div className="p-3.5 bg-indigo-950/40 border border-indigo-800/40 rounded-2xl text-xs text-indigo-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  Informasi pimpinan berikut akan otomatis tercantum pada <strong>Lembar Pengesahan Tanda Tangan Cetak PDF</strong> di bagian bawah laporan peminjaman dan buku tamu.
                </span>
              </div>

              {/* 1. KEPALA MADRASAH / KEPALA SEKOLAH */}
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
                  <UserCheck className="w-4 h-4" />
                  <span>1. Kepala Madrasah / Kepala Sekolah (Mengetahui)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nama Lengkap & Gelar Kepala Madrasah <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.headmasterName}
                      onChange={(e) => setFormData({ ...formData, headmasterName: e.target.value })}
                      placeholder="e.g. Drs. H. Syamsul Arifin, M.Pd.I."
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      NIP / NPK / NIK Kepala Madrasah
                    </label>
                    <input
                      type="text"
                      value={formData.headmasterNip}
                      onChange={(e) => setFormData({ ...formData, headmasterNip: e.target.value })}
                      placeholder="e.g. NIP. 19750512 200212 1 003"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* 2. KEPALA PERPUSTAKAAN */}
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>2. Kepala Perpustakaan (Penanggung Jawab Teknis)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nama Lengkap & Gelar Kepala Perpustakaan <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.headOfLibraryName}
                      onChange={(e) => setFormData({ ...formData, headOfLibraryName: e.target.value })}
                      placeholder="e.g. Akhmad Taufik, S.Pd., M.Pd."
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      NIP / NPK Kepala Perpustakaan
                    </label>
                    <input
                      type="text"
                      value={formData.headOfLibraryNip}
                      onChange={(e) => setFormData({ ...formData, headOfLibraryNip: e.target.value })}
                      placeholder="e.g. NIP. 19840822 201001 1 008"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* 3. PETUGAS SIRKULASI / ADMINISTRASI */}
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>3. Petugas Sirkulasi / Staf Administrasi (Pembuat Laporan)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nama Petugas Sirkulasi / Operator
                    </label>
                    <input
                      type="text"
                      value={formData.circulationOfficerName}
                      onChange={(e) => setFormData({ ...formData, circulationOfficerName: e.target.value })}
                      placeholder="e.g. Rina Wulandari, S.Kom."
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      NIP / NPK Petugas
                    </label>
                    <input
                      type="text"
                      value={formData.circulationOfficerNip}
                      onChange={(e) => setFormData({ ...formData, circulationOfficerNip: e.target.value })}
                      placeholder="e.g. NIP. 19890824 201402 2 001"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: PREVIEW DOKUMEN PDF */}
          {activeSubTab === 'preview' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-800/80 rounded-xl text-xs text-slate-300 flex items-center justify-between">
                <span>Pratinjau langsung Kop Surat & Kolom Pengesahan Tanda Tangan Cetak PDF:</span>
                <span className="text-[11px] font-mono text-emerald-400 font-bold">● Format Dokumen Resmi</span>
              </div>

              {/* Kop Surat Live Preview Container */}
              <div className="bg-white text-slate-900 p-6 rounded-2xl shadow-xl border border-slate-300 space-y-6">
                
                {/* KOP SURAT PREVIEW */}
                <div className="border-b-4 border-double border-slate-900 pb-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="w-16 h-16 rounded-xl border border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                      {formData.logoUrl ? (
                        <img 
                          src={formData.logoUrl} 
                          alt="Logo" 
                          className="w-full h-full object-contain p-1"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <BookOpen className="w-8 h-8 text-indigo-600" />
                      )}
                    </div>

                    <div className="text-center flex-1">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600">
                        {formData.parentOrganization || 'Yayasan Pendidikan Islam / Kementerian Agama'}
                      </h3>
                      <h2 className="text-lg sm:text-xl font-black uppercase text-slate-900 tracking-tight">
                        {formData.libraryName || 'PERPUSTAKAAN DIGITAL MTS MANBAUL ISLAM'}
                      </h2>
                      <p className="text-[11px] font-bold text-indigo-900 uppercase">
                        {formData.institutionName || 'MTs Manbaul Islam'}
                      </p>
                      <p className="text-[10px] text-slate-600 mt-0.5">
                        {formData.address} • Telp: {formData.phone} • Email: {formData.email}
                      </p>
                    </div>

                    <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center text-[9px] text-slate-500 font-bold uppercase text-center p-1 shrink-0">
                      {formData.accreditation || 'Akreditasi A'}
                    </div>
                  </div>
                </div>

                {/* DUMMY TITLE */}
                <div className="text-center py-2">
                  <h4 className="text-xs font-bold uppercase underline text-slate-800">
                    LAPORAN REKAPITULASI SIRKULASI & BUKU TAMU PERPUSTAKAAN
                  </h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Nomor: LAP-PUS/{new Date().getFullYear()}/08/001
                  </p>
                </div>

                {/* SIGNATURE SECTION PREVIEW */}
                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs">
                  <div>
                    <p className="text-slate-600">Mengetahui,</p>
                    <p className="font-bold text-slate-900">Kepala Madrasah</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="text-[10px] text-slate-400 italic">(Tanda Tangan & Cap)</span>
                    </div>
                    <p className="font-bold underline text-slate-900 mt-1">{formData.headmasterName}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{formData.headmasterNip}</p>
                  </div>

                  <div>
                    <p className="text-slate-600">Disetujui Oleh,</p>
                    <p className="font-bold text-slate-900">Kepala Perpustakaan</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="text-[10px] text-slate-400 italic">(Tanda Tangan & Cap)</span>
                    </div>
                    <p className="font-bold underline text-slate-900 mt-1">{formData.headOfLibraryName}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{formData.headOfLibraryNip}</p>
                  </div>

                  <div>
                    <p className="text-slate-600">Dibuat Oleh,</p>
                    <p className="font-bold text-slate-900">Petugas Sirkulasi</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="text-[10px] text-slate-400 italic">(Tanda Tangan)</span>
                    </div>
                    <p className="font-bold underline text-slate-900 mt-1">{formData.circulationOfficerName}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{formData.circulationOfficerNip}</p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset Standar MTs Manbaul Islam</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Batal
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition cursor-pointer"
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Tersimpan & Realtime Sinkron!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Identitas Perpustakaan</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
