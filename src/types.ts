export type PortalRole = 'super_admin' | 'member' | 'guest';

export type MemberRole = 'siswa' | 'guru' | 'staf' | 'umum';
export type MemberStatus = 'active' | 'inactive';

export interface LibraryMember {
  id: string;
  name: string;
  uniqueCode: string; // e.g. "SISWA-1024", "GURU-2048", "ANGGOTA-7193"
  role: MemberRole;
  identifier?: string; // NISN / NIP / NIK
  email?: string;
  phone?: string;
  institutionOrClass?: string; // e.g. "Kelas XII MIPA 1"
  status: MemberStatus;
  registeredAt: string; // ISO
  lastLoginAt?: string;
  borrowLimit?: number;
  favoriteBookIds?: string[];
  notes?: string;
}

export interface PortalUserSession {
  role: PortalRole;
  name: string;
  uniqueCode?: string;
  email?: string;
  photoUrl?: string;
  enteredAt: string;
  isSuperAdmin: boolean;
  institutionName?: string;
  memberId?: string;
  memberRole?: MemberRole;
}

export const SUPER_ADMIN_CODE = 'akhmadtaufik84@';

export type SearchField = 'all' | 'title' | 'author' | 'publisher';

export type Category = string;

export interface Chapter {
  id: number;
  title: string;
  content: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: Category;
  coverUrl: string;
  coverBgColor?: string;
  rating: number;
  ratingCount: number;
  year: number;
  pageCount: number;
  publisher: string;
  isbn: string;
  synopsis: string;
  chapters: Chapter[];
  language: string;
  isAvailable: boolean;
  popularScore?: number;
  driveFileId?: string;
  driveEmbedUrl?: string;
  driveWebViewLink?: string;
  source?: 'local' | 'google_drive';
}

export interface BorrowedBook {
  id?: string;
  bookId: string;
  bookTitle?: string;
  bookAuthor?: string;
  bookIsbn?: string;
  bookCategory?: string;
  memberId?: string;
  memberName?: string;
  memberCode?: string;
  memberRole?: MemberRole | 'tamu' | 'super_admin';
  memberInstitution?: string;
  borrowedAt: string; // ISO String
  dueDate: string; // ISO String
  returnedAt?: string; // ISO String
  currentPage: number;
  currentChapterIndex: number;
  progressPercent: number;
  notes?: string;
}

export interface VisitorLogRecord {
  id: string;
  name: string;
  uniqueCode?: string;
  role: 'siswa' | 'guru' | 'staf' | 'umum' | 'tamu' | 'super_admin';
  institutionOrClass?: string;
  purpose: string;
  enteredAt: string; // ISO String
}

export interface LibraryProfileSettings {
  id?: string;
  libraryName: string;
  institutionName: string;
  parentOrganization: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  headmasterName: string;
  headmasterNip: string;
  headOfLibraryName: string;
  headOfLibraryNip: string;
  circulationOfficerName: string;
  circulationOfficerNip: string;
  accreditation?: string;
  updatedAt?: string;
}

export const DEFAULT_LIBRARY_SETTINGS: LibraryProfileSettings = {
  id: 'library_main_config',
  libraryName: 'Perpustakaan Digital MTs Manbaul Islam',
  institutionName: 'MTs Manbaul Islam',
  parentOrganization: 'Yayasan Pendidikan Islam Manbaul Islam / Kementerian Agama',
  logoUrl: '',
  address: 'Jl. Raya Manbaul Islam, Kompleks Pendidikan Madrasah Tsanawiyah',
  phone: '(021) 8899-7766 / 0812-3456-7890',
  email: 'perpustakaan@mtsmanbaulislam.sch.id',
  website: 'www.mtsmanbaulislam.sch.id',
  headmasterName: 'Drs. H. Syamsul Arifin, M.Pd.I.',
  headmasterNip: 'NIP. 19750512 200212 1 003',
  headOfLibraryName: 'Akhmad Taufik, S.Pd., M.Pd.',
  headOfLibraryNip: 'NIP. 19840822 201001 1 008',
  circulationOfficerName: 'Rina Wulandari, S.Kom.',
  circulationOfficerNip: 'NIP. 19890824 201402 2 001',
  accreditation: 'Akreditasi A (Unggul)',
  updatedAt: new Date().toISOString(),
};

export interface ReadingStats {
  totalBooksRead: number;
  totalPagesRead: number;
  readingStreakDays: number;
}
