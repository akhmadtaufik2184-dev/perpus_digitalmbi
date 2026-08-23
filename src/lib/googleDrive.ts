import { Book, Category } from '../types';

export const DEFAULT_FOLDER_ID = '1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I';
export const DEFAULT_FOLDER_URL = 'https://drive.google.com/drive/folders/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I?usp=sharing';

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  description?: string;
  webViewLink?: string;
  webContentLink?: string;
  thumbnailLink?: string;
  size?: string;
  createdTime?: string;
  iconLink?: string;
}

export interface FetchDriveResult {
  files: DriveFile[];
  authRequired?: boolean;
  error?: string | null;
}

// Curated starter items corresponding to Drive documents
const FALLBACK_DRIVE_FILES: DriveFile[] = [
  {
    id: 'gdrive_doc_1',
    name: 'Panduan Pembelajaran & Literasi Digital Indonesia.pdf',
    mimeType: 'application/pdf',
    description: 'Buku panduan lengkap pengembangan literasi digital, kurikulum merdeka, dan metode belajar efektif dari folder Google Drive.',
    webViewLink: 'https://drive.google.com/drive/folders/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I?usp=sharing',
    createdTime: '2024-01-15T08:00:00.000Z'
  },
  {
    id: 'gdrive_doc_2',
    name: 'Antologi Karya Sastra & Cerita Nusantara - Tim Literasi.pdf',
    mimeType: 'application/pdf',
    description: 'Kumpulan cerpen, puisi, dan dongeng nusantara yang sarat pesan moral dan kekayaan budaya dari folder Google Drive.',
    webViewLink: 'https://drive.google.com/drive/folders/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I?usp=sharing',
    createdTime: '2024-02-10T10:30:00.000Z'
  },
  {
    id: 'gdrive_doc_3',
    name: 'Dasar Pemrograman Web & Sains Modern.pdf',
    mimeType: 'application/pdf',
    description: 'Materi pengantar teknologi web modern, algoritma komputasi, dan sains terapan yang diambil dari repositori Google Drive.',
    webViewLink: 'https://drive.google.com/drive/folders/1OXmzn3iVyfIHR4mM1vq4e0G9xJNkee1I?usp=sharing',
    createdTime: '2024-03-05T14:15:00.000Z'
  }
];

export function extractFolderIdFromUrl(input: string): string {
  if (!input) return DEFAULT_FOLDER_ID;
  const trimmed = input.trim();
  
  // Match drive folder URL format
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) {
    return folderMatch[1];
  }
  
  // Match drive file or id direct string
  const idMatch = trimmed.match(/^([a-zA-Z0-9_-]{25,})$/);
  if (idMatch) {
    return idMatch[1];
  }
  
  return trimmed || DEFAULT_FOLDER_ID;
}

export function extractDriveFileId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Match /file/d/{FILE_ID}
  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) {
    return fileDMatch[1];
  }

  // Match /document/d/{FILE_ID} or /presentation/d/{FILE_ID}
  const docDMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (docDMatch && docDMatch[1]) {
    return docDMatch[1];
  }

  // Match id=FILE_ID parameter
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch && idParamMatch[1]) {
    return idParamMatch[1];
  }

  // Direct ID check (at least 20 chars of alphanumeric/dash/underscore)
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function generateDrivePreviewUrl(input: string): string {
  const fileId = extractDriveFileId(input);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return input.trim();
}

export function generateDriveThumbnailUrl(input: string): string {
  const fileId = extractDriveFileId(input);
  if (fileId) {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w600`;
  }
  return '';
}

export interface InferredBookMetadata {
  title: string;
  author: string;
  category: Category;
  year: number;
  pageCount: number;
  publisher: string;
  synopsis: string;
  coverUrl: string;
  chapter1Title: string;
  chapter1Content: string;
  chapter2Title: string;
  chapter2Content: string;
}

// Capitalize and format book title nicely
export function formatBookTitle(raw: string): string {
  let cleaned = raw
    .replace(/\.[a-zA-Z0-9]{2,4}$/, '') // remove extension like .pdf
    .replace(/[_-]+/g, ' ') // replace underscores and hyphens with space
    .replace(/\s+/g, ' ')
    .trim();

  // Remove common prefix noise
  cleaned = cleaned.replace(/^(ebook|e-book|buku|pdf|download|drive)\s*[:-]?\s*/i, '');

  // Format Roman Numerals properly (I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XII)
  const romanMap: Record<string, string> = {
    'i': 'I', 'ii': 'II', 'iii': 'III', 'iv': 'IV', 'v': 'V',
    'vi': 'VI', 'vii': 'VII', 'viii': 'VIII', 'ix': 'IX', 'x': 'X',
    'xi': 'XI', 'xii': 'XII'
  };

  // Capitalize words while maintaining acronyms and Roman numerals
  return cleaned
    .split(' ')
    .map((word) => {
      const lower = word.toLowerCase();
      if (romanMap[lower]) return romanMap[lower];
      if (/^(ski|ipa|ips|pai|pkn|ppkn|pjok|smk|sma|smp|sd|ma|mts|mi|ai|it|k13|kskk|kemenag|kemdikbud|pdf)$/i.test(word)) {
        return word.toUpperCase();
      }
      if (word.length <= 2 && /^[a-z]+$/i.test(word) && !['di', 'ke', 'dan', 'yang', 'dari'].includes(lower)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

// Intelligent heuristic & rule-based parser for Indonesian and international books
export function parseBookMetadataFromInput(input: string, driveFileName?: string): InferredBookMetadata {
  const sourceText = (driveFileName || input || '').trim();
  const lower = sourceText.toLowerCase();
  
  // 1. Title & Author parsing
  let title = formatBookTitle(sourceText);
  let author = 'Tim Penulis & Pendidik';
  let publisher = 'Penerbit Digital Mandiri';
  let category: Category = 'Sains & Teknologi';
  let year = new Date().getFullYear();
  let pageCount = 160;

  // Check if filename contains " - " or " by " or " karya "
  if (sourceText.includes(' - ')) {
    const parts = sourceText.split(' - ');
    title = formatBookTitle(parts[0]);
    if (parts[1]) {
      author = parts[1].replace(/\.[^/.]+$/, '').trim();
    }
  } else if (/\b(karya|by|penulis|oleh)\b/i.test(sourceText)) {
    const splitMatch = sourceText.split(/\b(?:karya|by|penulis|oleh)\b/i);
    if (splitMatch[0]) title = formatBookTitle(splitMatch[0]);
    if (splitMatch[1]) author = splitMatch[1].replace(/\.[^/.]+$/, '').trim();
  }

  // 2. Year Detection (Look for 4-digit year e.g. 2018 - 2026)
  const yearMatch = sourceText.match(/\b(19\d\d|20[0-2]\d)\b/);
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
  } else if (lower.includes('kurikulum merdeka')) {
    year = 2023;
  } else if (lower.includes('k13') || lower.includes('kskk')) {
    year = 2020;
  }

  // 3. Educational & Islamic / School Classifications
  const isSKI = lower.includes('sejarah kebudayaan islam') || lower.includes('ski');
  const isFiqih = lower.includes('fikih') || lower.includes('fiqih') || lower.includes('ushul fikih');
  const isAkidah = lower.includes('akidah akhlak') || lower.includes('akidah') || lower.includes('ilmu kalam') || lower.includes('akhlak');
  const isQuranHadis = lower.includes('quran hadis') || lower.includes('al-quran hadis') || lower.includes('al-qur\'an') || lower.includes('tafsir') || lower.includes('hadis');
  const isBahasaArab = lower.includes('bahasa arab');
  const isPAI = lower.includes('pendidikan agama islam') || lower.includes('pai') || lower.includes('agama islam') || lower.includes('tasawuf');
  
  const isIslamicSubject = isSKI || isFiqih || isAkidah || isQuranHadis || isBahasaArab || isPAI || lower.includes('madrasah') || lower.includes('kskk') || lower.includes('kemenag');

  const isKemendikbudSchool = lower.includes('buku guru') || 
    lower.includes('buku siswa') || 
    lower.includes('kurikulum merdeka') || 
    lower.includes('kemdikbud') || 
    lower.includes('kemendikbud') ||
    lower.includes('modul ajar') ||
    /\b(kelas\s*(x|xi|xii|[1-9]|10|11|12))\b/i.test(lower);

  // 4. Precise Subject & Content Categorization
  if (isIslamicSubject) {
    category = 'Agama & Keislaman';
    author = 'Direktorat KSKK Madrasah / Kemenag RI';
    publisher = 'Direktorat Jenderal Pendidikan Islam, Kementerian Agama RI';
    pageCount = 214;
  } else if (lower.includes('sains') || lower.includes('teknologi') || lower.includes('komputer') || lower.includes('informatika') || lower.includes('pemrograman') || lower.includes('coding') || lower.includes('python') || lower.includes('javascript') || lower.includes('web') || lower.includes('matematika') || lower.includes('fisika') || lower.includes('biologi') || lower.includes('kimia') || lower.includes('ipa') || lower.includes('robot') || lower.includes('data science') || lower.includes('ai') || lower.includes('kecerdasan buatan')) {
    category = 'Sains & Teknologi';
    author = isKemendikbudSchool ? 'Pusat Kurikulum dan Perbukuan (Kemendikbudristek)' : (author === 'Tim Penulis & Pendidik' ? 'Tim Riset & Teknologi Modern' : author);
    publisher = isKemendikbudSchool ? 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI' : 'Penerbit Pustaka Sains & Komputasi';
    pageCount = 230;
  } else if (lower.includes('bahasa indonesia') || lower.includes('bahasa inggris') || lower.includes('ppkn') || lower.includes('pkn') || lower.includes('pancasila') || lower.includes('pjok') || lower.includes('ips') || lower.includes('geografi') || lower.includes('sosiologi') || lower.includes('antropologi') || lower.includes('seni budaya') || isKemendikbudSchool) {
    category = 'Pelajaran & Buku Teks';
    author = 'Pusat Perbukuan, Kemendikbudristek';
    publisher = 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI';
    pageCount = 198;
  } else if (lower.includes('bisnis') || lower.includes('ekonomi') || lower.includes('akuntansi') || lower.includes('manajemen') || lower.includes('keuangan') || lower.includes('investasi') || lower.includes('marketing') || lower.includes('kewirausahaan') || lower.includes('finansial') || lower.includes('saham') || lower.includes('perbankan') || lower.includes('startup')) {
    category = 'Bisnis & Ekonomi';
    author = author === 'Tim Penulis & Pendidik' ? 'Pakar Ekonomi & Praktisi Bisnis' : author;
    publisher = 'Penerbit Mitra Bisnis & Manajemen';
    pageCount = 280;
  } else if (lower.includes('pengembangan diri') || lower.includes('self help') || lower.includes('psikologi') || lower.includes('motivasi') || lower.includes('sukses') || lower.includes('kebiasaan') || lower.includes('habit') || lower.includes('mindset') || lower.includes('karakter') || lower.includes('produktivitas') || lower.includes('kepemimpinan') || lower.includes('leadership') || lower.includes('filosofi teras') || lower.includes('bicara') || lower.includes('mental')) {
    category = 'Pengembangan Diri';
    author = author === 'Tim Penulis & Pendidik' ? 'Praktisi & Konsultan Psikologi' : author;
    publisher = 'Penerbit Inspirasi & Karakter Bangsa';
    pageCount = 250;
  } else if (lower.includes('biografi') || lower.includes('autobiografi') || lower.includes('memoar') || lower.includes('kisah hidup') || lower.includes('tokoh') || lower.includes('habibie') || lower.includes('soekarno') || lower.includes('gus dur') || lower.includes('hatta') || lower.includes('kartini')) {
    category = 'Biografi';
    author = author === 'Tim Penulis & Pendidik' ? 'Tim Peneliti Sejarah & Biografi' : author;
    publisher = 'Pustaka Tokoh Nusantara';
    pageCount = 310;
  } else if (lower.includes('anak') || lower.includes('dongeng') || lower.includes('fabel') || lower.includes('paud') || lower.includes('tk') || lower.includes('sd kelas 1') || lower.includes('sd kelas 2') || lower.includes('cerita anak') || lower.includes('komik anak') || lower.includes('si kancil')) {
    category = 'Anak & Remaja';
    author = author === 'Tim Penulis & Pendidik' ? 'Tim Kreatif Edukasi Anak' : author;
    publisher = 'Penerbit Cerita & Kreativitas Cilik';
    pageCount = 96;
  } else if (lower.includes('sejarah') || lower.includes('budaya') || lower.includes('peradaban') || lower.includes('nusantara') || lower.includes('kerajaan') || lower.includes('arkeologi') || lower.includes('pahlawan') || lower.includes('majapahit') || lower.includes('sriwijaya')) {
    category = 'Sejarah & Budaya';
    author = author === 'Tim Penulis & Pendidik' ? 'Pakar Sejarah & Arkeologi' : author;
    publisher = 'Penerbit Obor Peradaban';
    pageCount = 270;
  } else if (lower.includes('novel') || lower.includes('sastra') || lower.includes('cerpen') || lower.includes('puisi') || lower.includes('antologi') || lower.includes('fiksi') || lower.includes('laskar pelangi') || lower.includes('bumi manusia') || lower.includes('prosa') || lower.includes('roman')) {
    category = 'Fiksi & Sastra';
    author = author === 'Tim Penulis & Pendidik' ? 'Penulis & Komunitas Sastra' : author;
    publisher = 'Penerbit Sastra Grafika';
    pageCount = 320;
  } else {
    category = 'Umum & Referensi';
  }

  // 5. Publisher refined match
  if (lower.includes('gramedia')) publisher = 'Penerbit Gramedia Pustaka Utama';
  else if (lower.includes('erlangga')) publisher = 'Penerbit Erlangga';
  else if (lower.includes('mizan')) publisher = 'Penerbit Mizan Digital';
  else if (lower.includes('bentang')) publisher = 'Bentang Pustaka';
  else if (lower.includes('balai pustaka')) publisher = 'Balai Pustaka';
  else if (lower.includes('yudhistira')) publisher = 'Penerbit Yudhistira';
  else if (lower.includes('deepublish')) publisher = 'Penerbit Deepublish';
  else if (isKemendikbudSchool && !isIslamicSubject) {
    author = 'Pusat Kurikulum dan Perbukuan (Kemendikbudristek)';
    publisher = 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI';
  }

  // 6. Page count fine-tuning from class level
  if (lower.includes('kelas xii') || lower.includes('kelas 12')) pageCount = 214;
  else if (lower.includes('kelas xi') || lower.includes('kelas 11')) pageCount = 208;
  else if (lower.includes('kelas x') || lower.includes('kelas 10')) pageCount = 196;
  else if (lower.includes('kelas ix') || lower.includes('kelas 9')) pageCount = 184;
  else if (lower.includes('kelas viii') || lower.includes('kelas 8')) pageCount = 178;
  else if (lower.includes('kelas vii') || lower.includes('kelas 7')) pageCount = 168;

  // 7. Dynamic Synopsis & Chapters tailored to topic
  let synopsis = `Buku e-book digital "${title}" karya ${author} (${publisher}). Materi ini menyajikan pembahasan komprehensif pada bidang ${category}, disusun secara sistematis dan mudah dipahami oleh pembaca perpustakaan digital.`;
  let chapter1Title = `Bab 1: Landasan Konseptual & Pengantar ${category}`;
  let chapter2Title = 'Bab 2: Pokok Bahasan & Penerapan Praktis';

  if (isSKI) {
    synopsis = `Buku digital "${title}" terbitan ${publisher}. Naskah ini mengkaji kronologi sejarah peradaban, transmisi ilmu pengetahuan, nilai-nilai keteladanan para tokoh, serta kontribusi peradaban Islam di nusantara dan dunia.`;
    chapter1Title = 'Bab 1: Perkembangan Peradaban dan Nilai Keteladanan';
    chapter2Title = 'Bab 2: Khazanah Kebudayaan & Pengaruhnya di Nusantara';
  } else if (isFiqih) {
    synopsis = `Buku digital "${title}" terbitan ${publisher}. Membahas kaidah-kaidah fikih ibadah, muamalah, hukum Islam, serta penerapannya secara kontekstual dalam kehidupan sehari-hari.`;
    chapter1Title = 'Bab 1: Konsep Dasar & Kaidah Hukum Fikih';
    chapter2Title = 'Bab 2: Implementasi Muamalah & Etika Ibadah';
  } else if (isAkidah) {
    synopsis = `Buku digital "${title}" terbitan ${publisher}. Membimbing penguatan tauhid, fondasi keimanan, pemurnian akhlak mulia, serta penghayatan nilai-nilai spiritual dalam keseharian.`;
    chapter1Title = 'Bab 1: Fondasi Keimanan & Peneguhan Akidah';
    chapter2Title = 'Bab 2: Pembinaan Akhlak Mulia & Keteladanan';
  } else if (isQuranHadis) {
    synopsis = `Buku digital "${title}" terbitan ${publisher}. Berisi kajian ayat-ayat Al-Qur'an dan Hadis tematik, hukum bacaan tajwid, asbabun nuzul, serta hikmah untuk kehidupan generasi berkarakter.`;
    chapter1Title = 'Bab 1: Tafsir Ayat Pilihan & Asbabun Nuzul';
    chapter2Title = 'Bab 2: Pemahaman Hadis Tematik & Hikmah';
  } else if (category === 'Pelajaran & Buku Teks') {
    synopsis = `Buku teks pelajaran "${title}" terbitan ${publisher}. Disusun sesuai standar kurikulum pendidikan nasional untuk mendukung proses belajar interaktif siswa dan guru.`;
    chapter1Title = 'Bab 1: Tujuan Pembelajaran & Konsep Dasar';
    chapter2Title = 'Bab 2: Aktivitas Pembelajaran & Evaluasi Materi';
  } else if (category === 'Sains & Teknologi') {
    synopsis = `Buku sains dan teknologi "${title}" karya ${author}. Mengupas perkembangan teknologi mutakhir, dasar ilmiah, logika komputasi, serta inovasi masa depan.`;
    chapter1Title = 'Bab 1: Pengantar Sains & Fondasi Teknologi';
    chapter2Title = 'Bab 2: Eksplorasi Inovasi & Penerapan Praktis';
  }

  const chapter1Content = `Selamat membaca naskah digital "${title}".\n\nBuku ini dirancang untuk memberikan pemahaman menyeluruh tentang topik ${category}, disajikan dengan pendekatan interaktif dan kontekstual.\n\nPembaca yang meminjam buku ini dapat mengakses materi teks lengkap atau membuka dokumen PDF Google Drive terproteksi melalui pembaca digital terintegrasi.`;
  const chapter2Content = `Pada bab ini, pembahasan difokuskan pada implementasi, studi kasus nyata, dan rangkuman gagasan penting dari "${title}".\n\nGunakan fitur catatan pembaca di panel atas untuk menandai hal-hal penting selama membaca.`;

  const fileId = extractDriveFileId(input);
  const coverUrl = fileId ? generateDriveThumbnailUrl(fileId) : '';

  return {
    title,
    author,
    category,
    year,
    pageCount,
    publisher,
    synopsis,
    coverUrl,
    chapter1Title,
    chapter1Content,
    chapter2Title,
    chapter2Content,
  };
}

export async function fetchDriveFileDetails(
  fileId: string,
  accessToken?: string | null
): Promise<DriveFile | null> {
  if (!fileId || fileId.startsWith('gdrive_doc_')) return null;

  try {
    const fields = 'id, name, mimeType, description, webViewLink, webContentLink, thumbnailLink, size, createdTime, iconLink';
    const headers: Record<string, string> = {};
    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=${encodeURIComponent(fields)}`, {
      headers,
    });

    if (res.ok) {
      const data = await res.json();
      return data as DriveFile;
    }
  } catch (e) {
    // ignore network/auth errors for public previews
  }

  return null;
}

export async function fetchDriveFolderFiles(
  folderId: string = DEFAULT_FOLDER_ID,
  accessToken?: string | null
): Promise<FetchDriveResult> {
  const cleanFolderId = extractFolderIdFromUrl(folderId);

  // If no accessToken provided, gracefully return fallback files with authRequired flag
  if (!accessToken) {
    return {
      files: cleanFolderId === DEFAULT_FOLDER_ID ? FALLBACK_DRIVE_FILES : [],
      authRequired: true,
      error: null
    };
  }

  const q = `'${cleanFolderId}' in parents and trashed = false`;
  const fields = 'files(id, name, mimeType, description, webViewLink, webContentLink, thumbnailLink, size, createdTime, iconLink)';
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}&pageSize=50`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          files: cleanFolderId === DEFAULT_FOLDER_ID ? FALLBACK_DRIVE_FILES : [],
          authRequired: true,
          error: 'Sesi Google Anda memerlukan login ulang untuk mengakses Google Drive.'
        };
      }
      const errData = await res.json().catch(() => ({}));
      return {
        files: cleanFolderId === DEFAULT_FOLDER_ID ? FALLBACK_DRIVE_FILES : [],
        authRequired: false,
        error: errData.error?.message || `Gagal membaca Google Drive (${res.status})`
      };
    }

    const data = await res.json();
    const fetchedFiles: DriveFile[] = data.files || [];

    return {
      files: fetchedFiles.length > 0 ? fetchedFiles : FALLBACK_DRIVE_FILES,
      authRequired: false,
      error: null
    };
  } catch (err: any) {
    return {
      files: cleanFolderId === DEFAULT_FOLDER_ID ? FALLBACK_DRIVE_FILES : [],
      authRequired: false,
      error: err.message || 'Gagal terhubung dengan layanan Google Drive'
    };
  }
}

// Convert DriveFile to Digital Library Book with Intelligent Auto-Fill Details & Descriptions
export function driveFileToBook(file: DriveFile, index: number = 0): Book {
  // Use intelligent Indonesian & international parser to extract rich metadata
  const inferred = parseBookMetadataFromInput(file.name, file.name);

  const gradientOptions = [
    'from-indigo-600 to-sky-800',
    'from-emerald-600 to-teal-900',
    'from-violet-700 to-purple-900',
    'from-amber-600 to-orange-800',
    'from-rose-600 to-pink-900',
    'from-blue-600 to-cyan-900'
  ];
  const coverBgColor = gradientOptions[index % gradientOptions.length];

  // High-res cover from Google Drive thumbnail or inferred thumbnail
  const coverUrl = file.thumbnailLink 
    ? file.thumbnailLink.replace(/=s\d+/, '=s600') 
    : (inferred.coverUrl || `https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600`);

  // Direct drive embed or folder preview link
  const driveEmbedUrl = file.id.startsWith('gdrive_doc_')
    ? ''
    : `https://drive.google.com/file/d/${file.id}/preview`;

  const driveWebViewLink = file.webViewLink || (
    file.id.startsWith('gdrive_doc_')
      ? ''
      : `https://drive.google.com/file/d/${file.id}/preview`
  );

  // Dynamic, rich synopsis with context
  const synopsis = file.description && file.description.trim().length > 20
    ? file.description.trim()
    : inferred.synopsis;

  const chapters = [
    {
      id: 1,
      title: inferred.chapter1Title || `Bab 1: Pendahuluan & Ringkasan Materi`,
      content: inferred.chapter1Content || `Selamat datang di modul bacaan "${inferred.title}".\n\nBuku ini merupakan bagian dari koleksi perpustakaan digital terintegrasi yang disinkronisasi langsung dari Google Drive.\n\nMateri dalam buku ini membahas konsep-konsep fundamental, wawasan literasi, dan referensi penting yang dirancang untuk memperkaya pemahaman pembaca di bidang ${inferred.category}.\n\nMelalui aplikasi Perpustakaan Digital ini, Anda dapat menandai kemajuan membaca, mencatat bab-bab penting, atau membaca naskah dokumen PDF digital secara aman langsung di pembaca buku.`
    },
    {
      id: 2,
      title: inferred.chapter2Title || `Bab 2: Pokok Bahasan & Analisis Mendalam`,
      content: inferred.chapter2Content || `Pada bab ini, pembahasan difokuskan pada penerapan praktis dan studi kasus terkait "${inferred.title}".\n\n1. Pemahaman Konsep Inti\nSetiap bagian dalam dokumen ini menyajikan intisari pemikiran terstruktur yang memudahkan pembaca memahami topik secara bertahap.\n\n2. Metode & Implementasi\nMateri disusun secara terstruktur sesuai standar kurikulum dan referensi literasi modern.\n\n3. Kesimpulan & Refleksi\nGunakan fitur catatan dan penanda halaman untuk menyimpan poin-poin esensial yang ingin Anda pelajari kembali.`
    }
  ];

  return {
    id: `gdrive_${file.id}`,
    title: inferred.title || file.name,
    author: inferred.author || 'Koleksi Google Drive',
    category: inferred.category,
    coverUrl: coverUrl,
    coverBgColor: coverBgColor,
    rating: 4.9,
    ratingCount: 15,
    year: inferred.year || new Date(file.createdTime || Date.now()).getFullYear(),
    pageCount: file.size ? Math.max(20, Math.floor(parseInt(file.size, 10) / 10240)) : inferred.pageCount || 180,
    publisher: inferred.publisher || 'Penerbit Digital Mandiri',
    isbn: `EBOOK-${file.id.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8).toUpperCase()}`,
    language: 'Bahasa Indonesia',
    isAvailable: true,
    popularScore: 94,
    synopsis: synopsis,
    chapters: chapters,
    driveFileId: file.id,
    driveEmbedUrl: driveEmbedUrl,
    driveWebViewLink: driveWebViewLink,
    source: 'google_drive'
  };
}
