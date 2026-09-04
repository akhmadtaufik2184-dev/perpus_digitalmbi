import React, { useState, useEffect, useMemo } from 'react';
import { 
  Book, 
  BorrowedBook, 
  Category,
  PortalUserSession,
  SUPER_ADMIN_CODE,
  LibraryMember,
  VisitorLogRecord,
  LibraryProfileSettings,
  DEFAULT_LIBRARY_SETTINGS,
  SearchField
} from './types';
import { INITIAL_BOOKS } from './data/books';
import { INITIAL_MEMBERS } from './data/members';
import { INITIAL_CIRCULATION_LOGS, INITIAL_VISITOR_LOGS } from './data/circulation';
import { Header } from './components/Header';
import { StatsBanner } from './components/StatsBanner';
import { BookCard } from './components/BookCard';
import { BookDetailModal } from './components/BookDetailModal';
import { ReaderModal } from './components/ReaderModal';
import { AddBookModal } from './components/AddBookModal';
import { EditBookModal } from './components/EditBookModal';
import { BorrowLimitModal } from './components/BorrowLimitModal';
import { GoogleDriveImportModal } from './components/GoogleDriveImportModal';
import { BookManager } from './components/BookManager';
import { MemberManager } from './components/MemberManager';
import { AddMemberModal } from './components/AddMemberModal';
import { CirculationReport } from './components/CirculationReport';
import { PortalGate } from './components/PortalGate';
import { SuperAdminModal } from './components/SuperAdminModal';
import { LibrarySettingsModal } from './components/LibrarySettingsModal';
import { BookCover } from './components/BookCover';
import { initAuth, googleSignIn, logout, getAccessToken } from './lib/auth';
import { fetchDriveFolderFiles, driveFileToBook, DEFAULT_FOLDER_ID } from './lib/googleDrive';
import { 
  subscribeToBooks,
  subscribeToMembers,
  subscribeToBorrowedRecords,
  subscribeToVisitorLogs,
  subscribeToLibrarySettings,
  saveBookToFirestore,
  deleteBookFromFirestore,
  saveMemberToFirestore,
  deleteMemberFromFirestore,
  saveBorrowedRecordToFirestore,
  deleteBorrowedRecordFromFirestore,
  saveVisitorLogToFirestore,
  deleteVisitorLogFromFirestore,
  saveLibrarySettingsToFirestore,
  seedInitialFirestoreData
} from './lib/firestore';
import { User } from 'firebase/auth';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  Clock, 
  Bookmark, 
  Sparkles, 
  Library,
  BookMarked,
  BookOpen,
  Cloud,
  Database,
  ShieldCheck,
  KeyRound,
  Users,
  X,
  Building2,
  RotateCcw,
  BookText,
  UserCheck,
  LayoutGrid,
  Grid
} from 'lucide-react';

export default function App() {
  // --- Portal Access & Auth State ---
  const [portalSession, setPortalSession] = useState<PortalUserSession | null>(() => {
    const saved = localStorage.getItem('library_portal_auth');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'connected' | 'syncing' | 'offline'>('syncing');

  // --- Persistent States from LocalStorage & Firestore ---
  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('library_books');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_BOOKS;
      }
    }
    return INITIAL_BOOKS;
  });

  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBook[]>(() => {
    const saved = localStorage.getItem('library_borrowed');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_CIRCULATION_LOGS;
      }
    }
    return INITIAL_CIRCULATION_LOGS;
  });

  const [visitorLogs, setVisitorLogs] = useState<VisitorLogRecord[]>(() => {
    const saved = localStorage.getItem('library_visitor_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_VISITOR_LOGS;
      }
    }
    return INITIAL_VISITOR_LOGS;
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const [members, setMembers] = useState<LibraryMember[]>(() => {
    const saved = localStorage.getItem('library_members');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_MEMBERS;
      }
    }
    return INITIAL_MEMBERS;
  });

  // --- Library Profile & Institutional Settings (MTs Manbaul Islam) ---
  const [librarySettings, setLibrarySettings] = useState<LibraryProfileSettings>(() => {
    const saved = localStorage.getItem('library_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_LIBRARY_SETTINGS;
      }
    }
    return DEFAULT_LIBRARY_SETTINGS;
  });
  const [isLibrarySettingsModalOpen, setIsLibrarySettingsModalOpen] = useState(false);

  // --- UI States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<SearchField>('all');
  const [selectedAuthor, setSelectedAuthor] = useState<string>('Semua');
  const [selectedPublisher, setSelectedPublisher] = useState<string>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Semua');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'newest' | 'title'>('popular');
  const [activeTab, setActiveTab] = useState<'catalog' | 'borrowed' | 'favorites' | 'history' | 'manage' | 'members' | 'reports'>('catalog');
  const [gridDensity, setGridDensity] = useState<'compact' | 'normal'>(() => {
    const saved = localStorage.getItem('library_catalog_density');
    return (saved === 'normal' || saved === 'compact') ? saved : 'compact';
  });

  useEffect(() => {
    localStorage.setItem('library_catalog_density', gridDensity);
  }, [gridDensity]);

  // Dynamically compute list of categories that actually have books
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const cat = (b.category || '').trim();
      if (cat) set.add(cat);
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b, 'id-ID'));
    return ['Semua', ...sorted];
  }, [books]);

  // Dynamic count of books per category for badges
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: books.length };
    books.forEach((b) => {
      const cat = (b.category || '').trim();
      if (cat) {
        map[cat] = (map[cat] || 0) + 1;
      }
    });
    return map;
  }, [books]);

  // Dynamically compute list of authors that actually have books
  const availableAuthors = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const a = (b.author || '').trim();
      if (a) set.add(a);
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b, 'id-ID'));
    return ['Semua', ...sorted];
  }, [books]);

  // Dynamic count of books per author
  const authorCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: books.length };
    books.forEach((b) => {
      const a = (b.author || '').trim();
      if (a) {
        map[a] = (map[a] || 0) + 1;
      }
    });
    return map;
  }, [books]);

  // Dynamically compute list of publishers that actually have books
  const availablePublishers = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      const p = (b.publisher || '').trim();
      if (p) set.add(p);
    });
    const sorted = Array.from(set).sort((a, b) => a.localeCompare(b, 'id-ID'));
    return ['Semua', ...sorted];
  }, [books]);

  // Dynamic count of books per publisher
  const publisherCounts = useMemo(() => {
    const map: Record<string, number> = { Semua: books.length };
    books.forEach((b) => {
      const p = (b.publisher || '').trim();
      if (p) {
        map[p] = (map[p] || 0) + 1;
      }
    });
    return map;
  }, [books]);

  // Keep selected category valid if categories change/delete
  useEffect(() => {
    if (selectedCategory !== 'Semua' && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory('Semua');
    }
  }, [availableCategories, selectedCategory]);
  
  const [selectedBookDetail, setSelectedBookDetail] = useState<Book | null>(null);
  const [activeReadingBook, setActiveReadingBook] = useState<Book | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // 1-Book Borrow Limit State
  const [borrowLimitPrompt, setBorrowLimitPrompt] = useState<{
    isOpen: boolean;
    currentBook: Book | null;
    targetBook: Book | null;
  }>({
    isOpen: false,
    currentBook: null,
    targetBook: null,
  });

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth((user) => {
      setCurrentUser(user);
    }, () => {
      setCurrentUser(null);
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Initialize Real-time Firestore Cloud Subscriptions & Seeding
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    // Auto-seed cloud database if empty
    seedInitialFirestoreData(
      INITIAL_BOOKS,
      INITIAL_MEMBERS,
      INITIAL_CIRCULATION_LOGS,
      INITIAL_VISITOR_LOGS
    ).catch(console.warn);

    // 1. Books Real-time Listener
    const unsubBooks = subscribeToBooks((remoteBooks) => {
      setBooks(remoteBooks && remoteBooks.length > 0 ? remoteBooks : INITIAL_BOOKS);
      setCloudSyncStatus('connected');
    }, (err) => {
      console.warn('Firestore books listener warning:', err);
    });
    unsubs.push(unsubBooks);

    // 2. Members Real-time Listener
    const unsubMembers = subscribeToMembers((remoteMembers) => {
      setMembers(remoteMembers && remoteMembers.length > 0 ? remoteMembers : INITIAL_MEMBERS);
      setCloudSyncStatus('connected');
    }, (err) => {
      console.warn('Firestore members listener warning:', err);
    });
    unsubs.push(unsubMembers);

    // 3. Borrowed Records Real-time Listener
    const unsubBorrowed = subscribeToBorrowedRecords((remoteBorrowed) => {
      setBorrowedBooks(remoteBorrowed || []);
      setCloudSyncStatus('connected');
    }, (err) => {
      console.warn('Firestore borrowed records listener warning:', err);
    });
    unsubs.push(unsubBorrowed);

    // 4. Visitor Logs Real-time Listener
    const unsubVisitors = subscribeToVisitorLogs((remoteVisitors) => {
      setVisitorLogs(remoteVisitors || []);
      setCloudSyncStatus('connected');
    }, (err) => {
      console.warn('Firestore visitor logs listener warning:', err);
    });
    unsubs.push(unsubVisitors);

    // 5. Library Profile Settings Real-time Listener
    const unsubSettings = subscribeToLibrarySettings((remoteSettings) => {
      if (remoteSettings && remoteSettings.libraryName) {
        setLibrarySettings(remoteSettings);
        localStorage.setItem('library_settings', JSON.stringify(remoteSettings));
      }
      setCloudSyncStatus('connected');
    }, (err) => {
      console.warn('Firestore library settings warning:', err);
    });
    unsubs.push(unsubSettings);

    return () => {
      unsubs.forEach((unsub) => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, []);

  // Try auto-loading Google Drive folder on launch
  useEffect(() => {
    const loadDriveFolderOnStartup = async () => {
      try {
        const token = await getAccessToken();
        const result = await fetchDriveFolderFiles(DEFAULT_FOLDER_ID, token);
        if (result.files && result.files.length > 0) {
          const driveBooks = result.files.map((f, i) => driveFileToBook(f, i));
          setBooks((prev) => {
            const existingMap = new Set(prev.map((b) => b.id));
            const newDriveBooks = driveBooks.filter((db) => !existingMap.has(db.id));
            if (newDriveBooks.length > 0) {
              // Also persist new drive books to Firestore
              newDriveBooks.forEach((nb) => saveBookToFirestore(nb).catch(console.error));
              return [...newDriveBooks, ...prev];
            }
            return prev;
          });
        }
      } catch (err) {
        // Silent catch for auto-load on start
      }
    };

    loadDriveFolderOnStartup();
  }, []);

  // Guard role navigation tabs
  useEffect(() => {
    if (portalSession?.role === 'guest' && activeTab !== 'catalog') {
      setActiveTab('catalog');
    } else if (!portalSession?.isSuperAdmin && (activeTab === 'manage' || activeTab === 'members' || activeTab === 'reports')) {
      setActiveTab('catalog');
    }
  }, [portalSession?.role, portalSession?.isSuperAdmin, activeTab]);

  // Sync state changes to LocalStorage as offline backup
  useEffect(() => {
    localStorage.setItem('library_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('library_borrowed', JSON.stringify(borrowedBooks));
  }, [borrowedBooks]);

  useEffect(() => {
    localStorage.setItem('library_visitor_logs', JSON.stringify(visitorLogs));
  }, [visitorLogs]);

  // Helper to get storage key for user favorites
  const getUserStorageKey = (session: PortalUserSession | null) => {
    if (!session) return 'guest';
    if (session.isSuperAdmin) return 'super_admin';
    return session.memberId || session.uniqueCode || session.name || 'guest';
  };

  // Sync favorites specifically for the current active portal session
  useEffect(() => {
    if (!portalSession || portalSession.role === 'guest') {
      const guestFav = localStorage.getItem('library_favorites_guest');
      if (guestFav) {
        try {
          setFavoriteIds(JSON.parse(guestFav));
        } catch (e) {
          setFavoriteIds([]);
        }
      } else {
        setFavoriteIds([]);
      }
      return;
    }

    const userKey = getUserStorageKey(portalSession);

    if (portalSession.isSuperAdmin) {
      const adminFav = localStorage.getItem('library_favorites_super_admin');
      if (adminFav) {
        try {
          setFavoriteIds(JSON.parse(adminFav));
        } catch (e) {
          setFavoriteIds([]);
        }
      } else {
        setFavoriteIds([]);
      }
      return;
    }

    // Check member in members list
    const currentMember = members.find(
      (m) =>
        (portalSession.memberId && m.id === portalSession.memberId) ||
        (portalSession.uniqueCode && m.uniqueCode.toUpperCase() === portalSession.uniqueCode.toUpperCase())
    );

    if (currentMember && Array.isArray(currentMember.favoriteBookIds)) {
      setFavoriteIds(currentMember.favoriteBookIds);
      localStorage.setItem(`library_favorites_${userKey}`, JSON.stringify(currentMember.favoriteBookIds));
    } else {
      const userFav = localStorage.getItem(`library_favorites_${userKey}`);
      if (userFav) {
        try {
          setFavoriteIds(JSON.parse(userFav));
        } catch (e) {
          setFavoriteIds([]);
        }
      } else {
        setFavoriteIds([]);
      }
    }
  }, [portalSession, members]);

  useEffect(() => {
    localStorage.setItem('library_members', JSON.stringify(members));
  }, [members]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // --- Member Management Handlers ---
  const handleAddMember = (newMember: LibraryMember) => {
    setMembers((prev) => [newMember, ...prev]);
    saveMemberToFirestore(newMember).catch(console.error);
    showToast(`Anggota "${newMember.name}" berhasil didaftarkan! Kode akses: ${newMember.uniqueCode}`);
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    deleteMemberFromFirestore(memberId).catch(console.error);
    showToast('Data anggota perpustakaan berhasil dihapus.');
  };

  const handleToggleMemberStatus = (memberId: string) => {
    const targetMember = members.find((m) => m.id === memberId);
    if (targetMember) {
      const updatedMember = {
        ...targetMember,
        status: targetMember.status === 'active' ? ('inactive' as const) : ('active' as const),
      };
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? updatedMember : m))
      );
      saveMemberToFirestore(updatedMember).catch(console.error);
      showToast('Status keanggotaan berhasil diperbarui.');
    }
  };

  // Portal Handlers
  const handleEnterPortal = (session: PortalUserSession, remember: boolean) => {
    setPortalSession(session);
    if (remember) {
      localStorage.setItem('library_portal_auth', JSON.stringify(session));
    } else {
      sessionStorage.setItem('library_portal_auth', JSON.stringify(session));
    }

    // Automatically record to Visitor Log
    const newVisitor: VisitorLogRecord = {
      id: `vis-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: session.name,
      uniqueCode: session.uniqueCode,
      role: session.isSuperAdmin ? 'super_admin' : session.role === 'guest' ? 'tamu' : (session.memberRole || 'siswa'),
      institutionOrClass: session.institutionName,
      purpose: session.isSuperAdmin
        ? 'Pengelolaan Sirkulasi & Koleksi Buku'
        : session.role === 'guest'
        ? 'Melihat Pratinjau Koleksi & Sinopsis'
        : 'Membaca E-Book & Peminjaman',
      enteredAt: new Date().toISOString(),
    };
    setVisitorLogs((prev) => [newVisitor, ...prev]);
    saveVisitorLogToFirestore(newVisitor).catch(console.error);

    showToast(
      session.isSuperAdmin
        ? 'Selamat datang, Super Admin! Akses penuh diaktifkan.'
        : `Selamat datang di perpustakaan, ${session.name}!`
    );
  };

  const handleLockPortal = () => {
    setPortalSession(null);
    localStorage.removeItem('library_portal_auth');
    sessionStorage.removeItem('library_portal_auth');
    showToast('Portal perpustakaan dikunci. Silakan masuk kembali.');
  };

  const handleSuperAdminSuccess = (session: PortalUserSession) => {
    setPortalSession(session);
    localStorage.setItem('library_portal_auth', JSON.stringify(session));
    showToast('Otoritas Super Admin (akhmadtaufik84@) berhasil diaktifkan!');
  };

  // Auth Action Handlers
  const handleGoogleSignIn = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        
        // Also ensure portal session if not yet entered
        if (!portalSession) {
          const isOwner = result.user.email?.toLowerCase().includes('akhmadtaufik') || false;
          const userSession: PortalUserSession = {
            role: isOwner ? 'super_admin' : 'member',
            name: result.user.displayName || result.user.email || 'Pengguna Google',
            email: result.user.email || '',
            photoUrl: result.user.photoURL || '',
            enteredAt: new Date().toISOString(),
            isSuperAdmin: isOwner,
          };
          handleEnterPortal(userSession, true);
        }

        showToast(`Berhasil masuk sebagai ${result.user.displayName || result.user.email}`);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      showToast('Gagal masuk dengan Google. Silakan coba lagi.');
    }
  };

  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
    showToast('Telah keluar dari akun.');
  };

  // --- Circulation & Visitor Log Management Handlers ---
  const handleAddVisitorLog = (logData: Omit<VisitorLogRecord, 'id' | 'enteredAt'>) => {
    const newLog: VisitorLogRecord = {
      ...logData,
      id: `vis-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      enteredAt: new Date().toISOString(),
    };
    setVisitorLogs((prev) => [newLog, ...prev]);
    saveVisitorLogToFirestore(newLog).catch(console.error);
    showToast(`Buku tamu untuk "${newLog.name}" berhasil dicatat.`);
  };

  const handleDeleteBorrowedRecord = (recordId: string) => {
    setBorrowedBooks((prev) => prev.filter((r) => (r.id || r.bookId) !== recordId));
    deleteBorrowedRecordFromFirestore(recordId).catch(console.error);
    showToast('Catatan peminjaman berhasil dihapus.');
  };

  const handleDeleteVisitorLog = (logId: string) => {
    setVisitorLogs((prev) => prev.filter((v) => v.id !== logId));
    deleteVisitorLogFromFirestore(logId).catch(console.error);
    showToast('Catatan buku tamu berhasil dihapus.');
  };

  // --- Library Profile & Institutional Settings Handler ---
  const handleSaveLibrarySettings = async (newSettings: LibraryProfileSettings) => {
    setLibrarySettings(newSettings);
    localStorage.setItem('library_settings', JSON.stringify(newSettings));
    try {
      await saveLibrarySettingsToFirestore(newSettings);
      showToast('Profil & Identitas Perpustakaan berhasil diperbarui dan tersinkron ke Cloud.');
    } catch (err) {
      console.warn('Gagal sinkronisasi settings ke Firestore:', err);
      showToast('Profil disimpan secara lokal (sinkronisasi Firestore tertunda).');
    }
  };

  // Helper to check if a circulation record belongs to the currently logged in user session
  const isRecordForCurrentSession = (record: BorrowedBook) => {
    if (!portalSession) return false;
    if (portalSession.role === 'guest') return false;

    // Check by memberId
    if (portalSession.memberId && record.memberId && portalSession.memberId === record.memberId) {
      return true;
    }
    // Check by uniqueCode
    if (portalSession.uniqueCode && record.memberCode && portalSession.uniqueCode.toUpperCase() === record.memberCode.toUpperCase()) {
      return true;
    }
    // Check by name if memberCode matches generic or is absent
    if (portalSession.name && record.memberName && portalSession.name.trim().toLowerCase() === record.memberName.trim().toLowerCase()) {
      return true;
    }
    return false;
  };

  // --- Borrow / Return Handlers ---
  const handleBorrowBook = (bookId: string, e?: React.MouseEvent): boolean => {
    if (e) e.stopPropagation();

    if (portalSession?.role === 'guest') {
      showToast('Mode Tamu: Masuk dengan akun anggota untuk meminjam buku.');
      return false;
    }

    // Check if THIS CURRENT USER is already borrowing this book
    const existingIndex = borrowedBooks.findIndex(
      (b) => b.bookId === bookId && !b.returnedAt && isRecordForCurrentSession(b)
    );
    if (existingIndex !== -1) {
      showToast('Buku ini sudah berada di daftar buku dipinjam Anda.');
      return true;
    }

    // Strict 1-Book Borrow Policy PER USER:
    const activeBorrow = borrowedBooks.find(
      (b) => !b.returnedAt && isRecordForCurrentSession(b)
    );
    if (activeBorrow && activeBorrow.bookId !== bookId) {
      const currentBook = books.find((b) => b.id === activeBorrow.bookId) || null;
      const targetBook = books.find((b) => b.id === bookId) || null;
      setBorrowLimitPrompt({
        isOpen: true,
        currentBook,
        targetBook,
      });
      return false;
    }

    const targetBook = books.find((b) => b.id === bookId);
    const now = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 14-day loan policy

    const assignedMemberId = portalSession?.memberId || portalSession?.uniqueCode || `USR-${Date.now()}`;

    const newBorrow: BorrowedBook = {
      id: `circ-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      bookId,
      bookTitle: targetBook?.title,
      bookAuthor: targetBook?.author,
      bookIsbn: targetBook?.isbn,
      bookCategory: targetBook?.category,
      memberId: assignedMemberId,
      memberName: portalSession?.name || 'Anggota Perpustakaan',
      memberCode: portalSession?.uniqueCode || (portalSession?.isSuperAdmin ? 'SUPER-ADMIN' : 'ANGGOTA'),
      memberRole: portalSession?.memberRole || (portalSession?.isSuperAdmin ? 'staf' : 'siswa'),
      memberInstitution: portalSession?.institutionName,
      borrowedAt: now.toISOString(),
      dueDate: dueDate.toISOString(),
      currentPage: 1,
      currentChapterIndex: 0,
      progressPercent: 0,
      notes: 'Peminjaman e-book mandiri',
    };

    setBorrowedBooks([newBorrow, ...borrowedBooks]);
    saveBorrowedRecordToFirestore(newBorrow).catch(console.error);
    
    if (targetBook) {
      showToast(`Berhasil meminjam "${targetBook.title}". Maksimal 1 buku aktif.`);
    }
    return true;
  };

  const handleReturnBook = (bookId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const targetBook = books.find((b) => b.id === bookId);
    let updatedRecord: BorrowedBook | null = null;
    
    setBorrowedBooks((prev) =>
      prev.map((item) => {
        // Return only the current member's record for this book
        if (item.bookId === bookId && !item.returnedAt && isRecordForCurrentSession(item)) {
          updatedRecord = {
            ...item,
            returnedAt: new Date().toISOString(),
          };
          return updatedRecord;
        }
        return item;
      })
    );

    if (updatedRecord) {
      saveBorrowedRecordToFirestore(updatedRecord).catch(console.error);
    }

    if (targetBook) {
      showToast(`Buku "${targetBook.title}" telah dikembalikan ke perpustakaan.`);
    }
  };

  // Return currently borrowed book and immediately borrow target book
  const handleReturnAndBorrow = (currentBookId: string, targetBookId: string) => {
    const targetBook = books.find((b) => b.id === targetBookId);
    const currentBook = books.find((b) => b.id === currentBookId);
    const now = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const assignedMemberId = portalSession?.memberId || portalSession?.uniqueCode || `USR-${Date.now()}`;

    const newBorrow: BorrowedBook = {
      id: `circ-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      bookId: targetBookId,
      bookTitle: targetBook?.title,
      bookAuthor: targetBook?.author,
      bookIsbn: targetBook?.isbn,
      bookCategory: targetBook?.category,
      memberId: assignedMemberId,
      memberName: portalSession?.name || 'Anggota Perpustakaan',
      memberCode: portalSession?.uniqueCode || (portalSession?.isSuperAdmin ? 'SUPER-ADMIN' : 'ANGGOTA'),
      memberRole: portalSession?.memberRole || (portalSession?.isSuperAdmin ? 'staf' : 'siswa'),
      memberInstitution: portalSession?.institutionName,
      borrowedAt: now.toISOString(),
      dueDate: dueDate.toISOString(),
      currentPage: 1,
      currentChapterIndex: 0,
      progressPercent: 0,
      notes: 'Tukar peminjaman buku aktif',
    };

    let closedBorrowRecord: BorrowedBook | null = null;

    setBorrowedBooks((prev) => {
      const updated = prev.map((item) => {
        if (item.bookId === currentBookId && !item.returnedAt && isRecordForCurrentSession(item)) {
          closedBorrowRecord = {
            ...item,
            returnedAt: now.toISOString(),
          };
          return closedBorrowRecord;
        }
        return item;
      });
      return [newBorrow, ...updated];
    });

    saveBorrowedRecordToFirestore(newBorrow).catch(console.error);
    if (closedBorrowRecord) {
      saveBorrowedRecordToFirestore(closedBorrowRecord).catch(console.error);
    }

    showToast(`Buku "${currentBook?.title || ''}" telah dikembalikan. Anda kini meminjam "${targetBook?.title || ''}".`);
    
    if (targetBook) {
      setActiveReadingBook(targetBook);
      if (selectedBookDetail?.id === targetBookId) {
        setSelectedBookDetail(targetBook);
      }
    }
  };

  const handleToggleFavorite = (bookId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const userKey = getUserStorageKey(portalSession);
    const isFav = favoriteIds.includes(bookId);
    const newFavIds = isFav ? favoriteIds.filter((id) => id !== bookId) : [...favoriteIds, bookId];

    setFavoriteIds(newFavIds);
    localStorage.setItem(`library_favorites_${userKey}`, JSON.stringify(newFavIds));

    // If a registered member is logged in, sync favoriteBookIds to member state and cloud database
    if (portalSession && portalSession.role !== 'guest' && !portalSession.isSuperAdmin) {
      const currentMember = members.find(
        (m) =>
          (portalSession.memberId && m.id === portalSession.memberId) ||
          (portalSession.uniqueCode && m.uniqueCode.toUpperCase() === portalSession.uniqueCode.toUpperCase())
      );
      if (currentMember) {
        const updatedMember: LibraryMember = {
          ...currentMember,
          favoriteBookIds: newFavIds,
        };
        setMembers((prev) => prev.map((m) => (m.id === currentMember.id ? updatedMember : m)));
        saveMemberToFirestore(updatedMember).catch(console.error);
      }
    }

    showToast(isFav ? 'Dihapus dari daftar favorit.' : 'Ditambahkan ke daftar favorit!');
  };

  const handleAddBook = (newBook: Book) => {
    setBooks([newBook, ...books]);
    saveBookToFirestore(newBook).catch(console.error);
    showToast(`Buku baru "${newBook.title}" berhasil ditambahkan ke katalog.`);
  };

  const handleOpenEditBook = (book: Book) => {
    setEditingBook(book);
    setIsEditModalOpen(true);
  };

  const handleSaveEditedBook = (updatedBook: Book) => {
    setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
    saveBookToFirestore(updatedBook).catch(console.error);
    if (selectedBookDetail?.id === updatedBook.id) {
      setSelectedBookDetail(updatedBook);
    }
    if (activeReadingBook?.id === updatedBook.id) {
      setActiveReadingBook(updatedBook);
    }
    showToast(`Keterangan buku "${updatedBook.title}" berhasil diperbarui.`);
  };

  const handleDeleteBook = (bookId: string) => {
    const targetBook = books.find((b) => b.id === bookId);
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    setFavoriteIds((prev) => prev.filter((id) => id !== bookId));
    setBorrowedBooks((prev) => prev.filter((item) => item.bookId !== bookId));
    deleteBookFromFirestore(bookId).catch(console.error);
    if (selectedBookDetail?.id === bookId) {
      setSelectedBookDetail(null);
    }
    if (activeReadingBook?.id === bookId) {
      setActiveReadingBook(null);
    }
    showToast(`Buku "${targetBook?.title || 'buku'}" berhasil dihapus dari bank buku.`);
  };

  const handleBatchDeleteBooks = (bookIds: string[]) => {
    const count = bookIds.length;
    const idSet = new Set(bookIds);
    setBooks((prev) => prev.filter((b) => !idSet.has(b.id)));
    setFavoriteIds((prev) => prev.filter((id) => !idSet.has(id)));
    setBorrowedBooks((prev) => prev.filter((item) => !idSet.has(item.bookId)));
    bookIds.forEach((id) => deleteBookFromFirestore(id).catch(console.error));
    if (selectedBookDetail && idSet.has(selectedBookDetail.id)) {
      setSelectedBookDetail(null);
    }
    if (activeReadingBook && idSet.has(activeReadingBook.id)) {
      setActiveReadingBook(null);
    }
    showToast(`${count} buku berhasil dihapus dari bank buku.`);
  };

  const handleResetDefaultBooks = () => {
    const totalCount = books.length;
    // Wipe all books from Firestore
    books.forEach((b) => deleteBookFromFirestore(b.id).catch(console.error));
    // Clear state & local storage
    setBooks([]);
    localStorage.setItem('library_books', JSON.stringify([]));
    setFavoriteIds([]);
    setBorrowedBooks([]);
    if (selectedBookDetail) {
      setSelectedBookDetail(null);
    }
    if (activeReadingBook) {
      setActiveReadingBook(null);
    }
    showToast(`Semua buku yang terdata (${totalCount} buku) berhasil dihapus dari Bank Buku.`);
  };

  const handleImportDriveBooks = (importedBooks: Book[]) => {
    setBooks((prev) => {
      const existingIds = new Set(prev.map((b) => b.id));
      const newBooks = importedBooks.filter((b) => !existingIds.has(b.id));
      newBooks.forEach((b) => saveBookToFirestore(b).catch(console.error));
      return [...newBooks, ...prev];
    });
    showToast(`Berhasil mengimpor ${importedBooks.length} buku dari Google Drive.`);
  };

  const handleSaveProgress = (bookId: string, chapterIndex: number, progressPercent: number) => {
    let updatedBorrow: BorrowedBook | null = null;
    setBorrowedBooks((prev) =>
      prev.map((item) => {
        if (item.bookId === bookId && !item.returnedAt && isRecordForCurrentSession(item)) {
          updatedBorrow = {
            ...item,
            currentChapterIndex: chapterIndex,
            progressPercent,
          };
          return updatedBorrow;
        }
        return item;
      })
    );
    if (updatedBorrow) {
      saveBorrowedRecordToFirestore(updatedBorrow).catch(console.error);
    }
  };

  const handleStartReading = (book: Book) => {
    if (portalSession?.role === 'guest') {
      showToast('Mode Tamu: Masuk dengan akun anggota untuk membaca naskah penuh.');
      return;
    }

    const isBorrowed = activeBorrowedMap.has(book.id);
    if (!isBorrowed) {
      const success = handleBorrowBook(book.id);
      if (!success) {
        // Blocked by 1-book limit policy; modal is prompted
        return;
      }
    }
    setActiveReadingBook(book);
  };

  // Currently active borrowed book object for the logged in member (if any)
  const currentActiveBorrowedBook = useMemo(() => {
    if (!portalSession || portalSession.role === 'guest') return null;
    const activeBorrow = borrowedBooks.find((b) => !b.returnedAt && isRecordForCurrentSession(b));
    if (!activeBorrow) return null;
    return books.find((b) => b.id === activeBorrow.bookId) || null;
  }, [borrowedBooks, books, portalSession]);

  // Map borrowed book IDs that are active for the current member session
  const activeBorrowedMap = useMemo(() => {
    const map = new Map<string, BorrowedBook>();
    if (!portalSession || portalSession.role === 'guest') return map;
    borrowedBooks.forEach((item) => {
      if (!item.returnedAt && isRecordForCurrentSession(item)) {
        map.set(item.bookId, item);
      }
    });
    return map;
  }, [borrowedBooks, portalSession]);

  // Active borrowed items for the current member session
  const activeBorrowedList = useMemo(() => {
    if (!portalSession || portalSession.role === 'guest') return [];
    return borrowedBooks.filter((item) => !item.returnedAt && isRecordForCurrentSession(item));
  }, [borrowedBooks, portalSession]);

  // User's own borrowing history (or all for super admin)
  const userBorrowHistory = useMemo(() => {
    if (!portalSession || portalSession.role === 'guest') return [];
    if (portalSession.isSuperAdmin) {
      return borrowedBooks;
    }
    return borrowedBooks.filter((item) => isRecordForCurrentSession(item));
  }, [borrowedBooks, portalSession]);

  // Completed books count for the current user
  const completedCount = useMemo(() => {
    return userBorrowHistory.filter((item) => item.progressPercent >= 100 || item.returnedAt).length;
  }, [userBorrowHistory]);

  // Filtered books logic for active tab & categories
  const filteredBooks = useMemo(() => {
    let result = [...books];

    // Filter by Active Tab
    if (activeTab === 'borrowed') {
      const activeIds = activeBorrowedList.map((b) => b.bookId);
      result = result.filter((book) => activeIds.includes(book.id));
    } else if (activeTab === 'favorites') {
      result = result.filter((book) => favoriteIds.includes(book.id));
    }

    // Filter by Search Query & Search Field (Multi-field & multi-token search)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const tokens = q.split(/\s+/).filter(Boolean);
      result = result.filter((b) => {
        let searchTarget = '';
        if (searchField === 'title') {
          searchTarget = (b.title || '').toLowerCase();
        } else if (searchField === 'author') {
          searchTarget = (b.author || '').toLowerCase();
        } else if (searchField === 'publisher') {
          searchTarget = (b.publisher || '').toLowerCase();
        } else {
          // 'all'
          searchTarget = `${b.title} ${b.author} ${b.publisher || ''} ${b.isbn || ''} ${b.category} ${b.synopsis} ${b.year || ''} ${b.chapters?.map(c => c.title + ' ' + c.content).join(' ') || ''}`.toLowerCase();
        }
        return tokens.every((token) => searchTarget.includes(token));
      });
    }

    // Filter by Selected Author Dropdown
    if (selectedAuthor !== 'Semua') {
      result = result.filter((b) => (b.author || '').trim().toLowerCase() === selectedAuthor.trim().toLowerCase());
    }

    // Filter by Selected Publisher Dropdown
    if (selectedPublisher !== 'Semua') {
      result = result.filter((b) => (b.publisher || '').trim().toLowerCase() === selectedPublisher.trim().toLowerCase());
    }

    // Filter by Category Pill
    if (selectedCategory !== 'Semua') {
      result = result.filter((b) => b.category === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.year - a.year;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (b.popularScore || 0) - (a.popularScore || 0); // Default: Popular
    });

    return result;
  }, [books, activeTab, searchQuery, searchField, selectedAuthor, selectedPublisher, selectedCategory, sortBy, activeBorrowedList, favoriteIds]);

  // If user has not passed through the portal gate yet
  if (!portalSession) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans antialiased selection:bg-indigo-500 selection:text-white">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <PortalGate
          onEnter={handleEnterPortal}
          members={members}
          librarySettings={librarySettings}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce text-xs sm:text-sm">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Header */}
      <Header
        cloudSyncStatus={cloudSyncStatus}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchField={searchField}
        setSearchField={setSearchField}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        borrowedCount={activeBorrowedList.length}
        favoritesCount={favoriteIds.length}
        totalBooksCount={books.length}
        membersCount={members.length}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenAddMemberModal={() => setIsAddMemberModalOpen(true)}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        onOpenLibrarySettings={() => setIsLibrarySettingsModalOpen(true)}
        currentUser={currentUser}
        portalSession={portalSession}
        onGoogleSignIn={handleGoogleSignIn}
        onLogout={handleLogout}
        onLockPortal={handleLockPortal}
        onOpenSuperAdminModal={() => setIsSuperAdminModalOpen(true)}
        books={books}
        onSelectBookDetail={(b) => setSelectedBookDetail(b)}
        onStartReading={handleStartReading}
        librarySettings={librarySettings}
      />

      {/* Main Body Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Quick Stats Overview */}
        <StatsBanner
          totalBooks={books.length}
          borrowedCount={activeBorrowedList.length}
          favoritesCount={favoriteIds.length}
          completedCount={completedCount}
        />

        {/* --- CONTENT TABS --- */}

        {/* 1. REPORTS / LAPORAN & BUKU TAMU TAB (Super Admin Only) */}
        {activeTab === 'reports' && portalSession.isSuperAdmin ? (
          <CirculationReport
            borrowedRecords={borrowedBooks}
            visitorLogs={visitorLogs}
            books={books}
            members={members}
            onReturnBook={handleReturnBook}
            onAddVisitorLog={handleAddVisitorLog}
            onDeleteBorrowedRecord={handleDeleteBorrowedRecord}
            onDeleteVisitorLog={handleDeleteVisitorLog}
            librarySettings={librarySettings}
            onOpenSettings={() => setIsLibrarySettingsModalOpen(true)}
          />
        ) : activeTab === 'members' && portalSession.isSuperAdmin ? (
          /* 2. MEMBERS / KELOLA ANGGOTA TAB (Super Admin Only) */
          <MemberManager
            members={members}
            onOpenAddModal={() => setIsAddMemberModalOpen(true)}
            onDeleteMember={handleDeleteMember}
            onToggleMemberStatus={handleToggleMemberStatus}
            isSuperAdmin={portalSession.isSuperAdmin}
            onOpenSuperAdminModal={() => setIsSuperAdminModalOpen(true)}
          />
        ) : activeTab === 'manage' && portalSession.isSuperAdmin ? (
          /* 3. MANAGE / BANK BUKU TAB (Super Admin Only) */
          <BookManager
            books={books}
            borrowedBooks={borrowedBooks}
            onAddBook={handleAddBook}
            onDeleteBook={handleDeleteBook}
            onEditBook={handleOpenEditBook}
            onBatchDeleteBooks={handleBatchDeleteBooks}
            onResetDefaultBooks={handleResetDefaultBooks}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onOpenDriveModal={() => setIsDriveModalOpen(true)}
            onSelectBookDetail={(b) => setSelectedBookDetail(b)}
            onReadBook={(b) => handleStartReading(b)}
            isSuperAdmin={portalSession.isSuperAdmin}
            onOpenSuperAdminModal={() => setIsSuperAdminModalOpen(true)}
          />
        ) : (
          <>
            {/* Protected Digital Library Notice Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 border border-indigo-500/30 text-white shadow-xl mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl text-indigo-300 shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                    Peminjaman & Pembaca E-Book Terproteksi
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Pinjam buku untuk membaca naskah PDF digital secara aman. Setiap pembaca hanya dapat mengakses materi buku yang sedang dipinjam.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3.5 py-1.5 bg-indigo-600/30 border border-indigo-400/30 text-indigo-200 rounded-xl text-xs font-semibold">
                  Masa Pinjam 14 Hari
                </span>
              </div>
            </div>

            {/* View Mode Section Header & Dedicated Search / Filter Toolbar */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-slate-200/80 shadow-xs mb-4 sm:mb-8 space-y-3 sm:space-y-4">
              
              {/* 1. Top Bar inside Card: Tab Title & Active Count */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 sm:pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                    {activeTab === 'catalog' && (
                      <>
                        <Library className="w-5 h-5 text-indigo-600 shrink-0" /> Jelajah Katalog Buku
                      </>
                    )}
                    {activeTab === 'borrowed' && (
                      <>
                        <BookMarked className="w-5 h-5 text-indigo-600 shrink-0" /> Buku Sedang Dipinjam
                      </>
                    )}
                    {activeTab === 'favorites' && (
                      <>
                        <Bookmark className="w-5 h-5 text-rose-500 shrink-0" /> Koleksi Favorit Saya
                      </>
                    )}
                    {activeTab === 'history' && (
                      <>
                        <Clock className="w-5 h-5 text-emerald-600 shrink-0" /> Riwayat Peminjaman Buku
                      </>
                    )}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    Menampilkan <strong className="text-slate-800 font-semibold">{filteredBooks.length}</strong> dari {books.length} judul buku digital berkualitas.
                  </p>
                </div>

                {/* Sorting Controls & Density Switcher */}
                {activeTab !== 'history' && (
                  <div className="flex items-center gap-2 text-xs self-end sm:self-auto flex-wrap">
                    {/* Size / Density Toggle */}
                    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setGridDensity('compact')}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition cursor-pointer ${
                          gridDensity === 'compact'
                            ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Tampilan buku lebih kecil (muat lebih banyak)"
                      >
                        <LayoutGrid className="w-3 h-3 text-indigo-600" />
                        <span>Katalog Kecil</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGridDensity('normal')}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition cursor-pointer ${
                          gridDensity === 'normal'
                            ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        title="Tampilan buku standar"
                      >
                        <Grid className="w-3 h-3 text-slate-500" />
                        <span>Standar</span>
                      </button>
                    </div>

                    {/* Sort Dropdown */}
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500 font-medium whitespace-nowrap flex items-center gap-1 text-[11px] sm:text-xs">
                        <SlidersHorizontal className="w-3 h-3 text-slate-400" /> Urutkan:
                      </span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl px-2.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                      >
                        <option value="popular">Paling Populer</option>
                        <option value="rating">Rating Tertinggi</option>
                        <option value="newest">Tahun Terbit Terbaru</option>
                        <option value="title">Judul (A-Z)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. DEDICATED SEARCH & FILTER CONTROLS (Judul Buku, Penulis, Penerbit) */}
              {activeTab !== 'history' && (
                <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 space-y-2.5 sm:space-y-3.5">
                  
                  {/* Search Field Target Selector Tabs */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-600 flex items-center gap-1 mr-0.5 shrink-0">
                        <Search className="w-3 h-3 text-indigo-600" /> Cari:
                      </span>
                      <div className="inline-flex p-0.5 sm:p-1 bg-slate-200/70 rounded-lg sm:rounded-xl gap-0.5 sm:gap-1 text-[11px] sm:text-xs overflow-x-auto max-w-full no-scrollbar">
                        <button
                          type="button"
                          onClick={() => setSearchField('all')}
                          className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-md sm:rounded-lg font-medium transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                            searchField === 'all'
                              ? 'bg-white text-indigo-700 font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span>🔍 Semua</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSearchField('title')}
                          className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-md sm:rounded-lg font-medium transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                            searchField === 'title'
                              ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Judul</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSearchField('author')}
                          className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-md sm:rounded-lg font-medium transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                            searchField === 'author'
                              ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <BookText className="w-3 h-3" />
                          <span>Penulis</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSearchField('publisher')}
                          className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-md sm:rounded-lg font-medium transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                            searchField === 'publisher'
                              ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Building2 className="w-3 h-3" />
                          <span>Penerbit</span>
                        </button>
                      </div>
                    </div>

                    {/* Reset Button if any filter is active */}
                    {(searchQuery.trim() || selectedAuthor !== 'Semua' || selectedPublisher !== 'Semua' || selectedCategory !== 'Semua' || searchField !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchField('all');
                          setSelectedAuthor('Semua');
                          setSelectedPublisher('Semua');
                          setSelectedCategory('Semua');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg sm:rounded-xl transition cursor-pointer shrink-0 self-start sm:self-auto"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset Filter</span>
                      </button>
                    )}
                  </div>

                  {/* Input Search & Dropdown Filters Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-12 gap-2 sm:gap-3">
                    
                    {/* Search Text Input */}
                    <div className="col-span-2 md:col-span-6 relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          searchField === 'title'
                            ? 'Cari nama / kata pada judul buku...'
                            : searchField === 'author'
                            ? 'Cari nama penulis / pengarang...'
                            : searchField === 'publisher'
                            ? 'Cari nama penerbit buku...'
                            : 'Cari judul, penulis, penerbit, ISBN, topik...'
                        }
                        className="w-full pl-9 sm:pl-10 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg sm:rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-xs"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
                          title="Hapus pencarian"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Filter Penulis Dropdown (Side by side on mobile) */}
                    <div className="col-span-1 md:col-span-3">
                      <div className="relative">
                        <select
                          value={selectedAuthor}
                          onChange={(e) => setSelectedAuthor(e.target.value)}
                          className={`w-full py-1.5 sm:py-2 pl-2 sm:pl-3 pr-6 sm:pr-8 text-[11px] sm:text-xs rounded-lg sm:rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-xs truncate ${
                            selectedAuthor !== 'Semua'
                              ? 'bg-indigo-50/80 border-indigo-300 text-indigo-900 font-semibold'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          <option value="Semua">✍️ Penulis ({books.length})</option>
                          {availableAuthors.filter(a => a !== 'Semua').map((author) => (
                            <option key={author} value={author}>
                              {author} ({authorCounts[author] || 0})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Filter Penerbit Dropdown (Side by side on mobile) */}
                    <div className="col-span-1 md:col-span-3">
                      <div className="relative">
                        <select
                          value={selectedPublisher}
                          onChange={(e) => setSelectedPublisher(e.target.value)}
                          className={`w-full py-1.5 sm:py-2 pl-2 sm:pl-3 pr-6 sm:pr-8 text-[11px] sm:text-xs rounded-lg sm:rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-xs truncate ${
                            selectedPublisher !== 'Semua'
                              ? 'bg-indigo-50/80 border-indigo-300 text-indigo-900 font-semibold'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          <option value="Semua">🏢 Penerbit ({books.length})</option>
                          {availablePublishers.filter(p => p !== 'Semua').map((publisher) => (
                            <option key={publisher} value={publisher}>
                              {publisher} ({publisherCounts[publisher] || 0})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                  </div>

                  {/* Active Filter Chips Bar */}
                  {(searchQuery.trim() || selectedAuthor !== 'Semua' || selectedPublisher !== 'Semua' || selectedCategory !== 'Semua') && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-200/80 text-[11px] sm:text-xs">
                      <span className="text-slate-500 font-medium">Filter:</span>
                      
                      {/* Search Query Chip */}
                      {searchQuery.trim() && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100/80 text-indigo-800 border border-indigo-200 rounded-md sm:rounded-lg font-medium">
                          <span>
                            {searchField === 'title' ? 'Judul' : searchField === 'author' ? 'Penulis' : searchField === 'publisher' ? 'Penerbit' : 'Kata'}: <strong>"{searchQuery}"</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="p-0.5 hover:bg-indigo-200 rounded-full transition cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      )}

                      {/* Author Chip */}
                      {selectedAuthor !== 'Semua' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-800 border border-purple-200 rounded-md sm:rounded-lg font-medium">
                          <span>Penulis: <strong>{selectedAuthor}</strong></span>
                          <button
                            type="button"
                            onClick={() => setSelectedAuthor('Semua')}
                            className="p-0.5 hover:bg-purple-200 rounded-full transition cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      )}

                      {/* Publisher Chip */}
                      {selectedPublisher !== 'Semua' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-800 border border-blue-200 rounded-md sm:rounded-lg font-medium">
                          <span>Penerbit: <strong>{selectedPublisher}</strong></span>
                          <button
                            type="button"
                            onClick={() => setSelectedPublisher('Semua')}
                            className="p-0.5 hover:bg-blue-200 rounded-full transition cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      )}

                      {/* Category Chip */}
                      {selectedCategory !== 'Semua' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md sm:rounded-lg font-medium">
                          <span>Kategori: <strong>{selectedCategory}</strong></span>
                          <button
                            type="button"
                            onClick={() => setSelectedCategory('Semua')}
                            className="p-0.5 hover:bg-emerald-200 rounded-full transition cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      )}

                      <span className="text-slate-500 ml-auto font-medium text-[10px] sm:text-xs">
                        ({filteredBooks.length} buku)
                      </span>
                    </div>
                  )}

                </div>
              )}

              {/* 3. Category Filter Horizontal Scroll Pills */}
              {activeTab !== 'history' && (
                <div className="pt-1 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider pr-1 flex items-center gap-1 shrink-0">
                    <Filter className="w-3 h-3" /> Kategori:
                  </span>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1 sm:gap-1.5 ${
                        selectedCategory === cat
                           ? 'bg-indigo-600 text-white shadow-xs'
                           : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        selectedCategory === cat ? 'bg-indigo-700/80 text-white' : 'bg-slate-200/80 text-slate-500'
                      }`}>
                        {categoryCounts[cat] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              )}

            </div>

            {/* 2. HISTORY TAB VIEW */}
            {activeTab === 'history' ? (
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                {userBorrowHistory.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">Belum Ada Riwayat Peminjaman</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Pilih dan pinjam buku dari Katalog Utama untuk mulai membaca buku digital favorit Anda.
                    </p>
                    <button
                      onClick={() => setActiveTab('catalog')}
                      className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
                    >
                      Lihat Katalog
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-800">
                        {portalSession.isSuperAdmin ? 'Semua Riwayat Peminjaman (Super Admin)' : 'Aktivitas Peminjaman Saya'}
                      </h3>
                      <span className="text-xs text-slate-500 font-medium">
                        {userBorrowHistory.length} total catatan
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {userBorrowHistory.map((item, idx) => {
                        const book = books.find((b) => b.id === item.bookId);
                        if (!book) return null;

                        const isReturned = !!item.returnedAt;

                        return (
                          <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-16 rounded-lg overflow-hidden shrink-0 shadow-xs">
                                <BookCover
                                  src={book.coverUrl}
                                  title={book.title}
                                  author={book.author}
                                  category={book.category}
                                  coverBgColor={book.coverBgColor}
                                  variant="thumb"
                                />
                              </div>
                              <div>
                                <h4 className="font-semibold text-slate-900 text-sm">{book.title}</h4>
                                <p className="text-xs text-slate-500">{book.author} &bull; {book.category}</p>
                                {portalSession.isSuperAdmin && (
                                  <p className="text-[11px] text-indigo-600 font-medium mt-0.5">
                                    Peminjam: {item.memberName} ({item.memberCode})
                                  </p>
                                )}
                                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                                  <span>Dipinjam: {new Date(item.borrowedAt).toLocaleDateString('id-ID')}</span>
                                  <span>&bull;</span>
                                  <span>
                                    {isReturned
                                      ? `Dikembalikan: ${new Date(item.returnedAt!).toLocaleDateString('id-ID')}`
                                      : `Jatuh Tempo: ${new Date(item.dueDate).toLocaleDateString('id-ID')}`}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {isReturned ? (
                                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                                  Selesai (Dikembalikan)
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                                  Sedang Dipinjam
                                </span>
                              )}

                              <button
                                onClick={() => handleStartReading(book)}
                                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold transition cursor-pointer"
                              >
                                Baca
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* 3. CATALOG / BORROWED / FAVORITES GRID VIEW */
              <div>
                {filteredBooks.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200/80 shadow-xs max-w-2xl mx-auto">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">Buku Tidak Ditemukan</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      {searchQuery
                        ? `Tidak ada buku yang cocok dengan kata kunci "${searchQuery}" pada filter saat ini.`
                        : 'Belum ada koleksi buku pada kategori ini.'}
                    </p>

                    {/* Suggested Popular Keywords */}
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                        Coba Kata Kunci Populer:
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {['Agama', 'Fikih', 'SKI', 'Sains', 'Sejarah', 'Kemendikbud', 'Kemenag', 'Novel'].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              setSearchQuery(tag);
                              setSelectedCategory('Semua');
                              setActiveTab('catalog');
                            }}
                            className="px-2.5 py-1 text-xs bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSearchField('all');
                          setSelectedAuthor('Semua');
                          setSelectedPublisher('Semua');
                          setSelectedCategory('Semua');
                          setActiveTab('catalog');
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Semua Filter & Pencarian</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`grid ${
                    gridDensity === 'compact'
                      ? 'grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 sm:gap-2.5 lg:gap-3'
                      : 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4'
                  }`}>
                    {filteredBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        borrowedInfo={activeBorrowedMap.get(book.id)}
                        isFavorite={favoriteIds.includes(book.id)}
                        isGuest={portalSession?.role === 'guest'}
                        density={gridDensity}
                        onSelectBook={(b) => setSelectedBookDetail(b)}
                        onReadBook={(b) => handleStartReading(b)}
                        onToggleFavorite={handleToggleFavorite}
                        onBorrowBook={handleBorrowBook}
                        onReturnBook={handleReturnBook}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </main>

      {/* Footer Branding */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} {librarySettings?.libraryName || 'Perpustakaan MTs Manbaul Islam'}. {librarySettings?.institutionName ? `${librarySettings.institutionName}. ` : ''}Semua hak cipta dilindungi.</p>
          <p className="flex items-center gap-1 text-slate-400">
            <span>Dibuat dengan</span>
            <span className="text-rose-500">♥</span>
            <span>untuk literasi digital Indonesia</span>
          </p>
        </div>
      </footer>

      {/* --- MODALS --- */}

      {/* Library Profile & Official Settings Modal (MTs Manbaul Islam) */}
      <LibrarySettingsModal
        isOpen={isLibrarySettingsModalOpen}
        onClose={() => setIsLibrarySettingsModalOpen(false)}
        currentSettings={librarySettings}
        onSaveSettings={handleSaveLibrarySettings}
      />

      {/* Book Detail Modal */}
      <BookDetailModal
        book={selectedBookDetail}
        borrowedInfo={selectedBookDetail ? activeBorrowedMap.get(selectedBookDetail.id) : undefined}
        isFavorite={selectedBookDetail ? favoriteIds.includes(selectedBookDetail.id) : false}
        isGuest={portalSession?.role === 'guest'}
        isSuperAdmin={portalSession?.isSuperAdmin === true || portalSession?.role === 'super_admin'}
        activeBorrowedBook={currentActiveBorrowedBook}
        onClose={() => setSelectedBookDetail(null)}
        onReadBook={(book) => {
          setSelectedBookDetail(null);
          handleStartReading(book);
        }}
        onToggleFavorite={handleToggleFavorite}
        onBorrowBook={handleBorrowBook}
        onReturnBook={handleReturnBook}
        onDeleteBook={portalSession?.isSuperAdmin ? handleDeleteBook : undefined}
        onEditBook={portalSession?.isSuperAdmin ? handleOpenEditBook : undefined}
        onOpenSuperAdminModal={() => setIsSuperAdminModalOpen(true)}
      />

      {/* 1-Book Borrow Limit Rule Modal */}
      <BorrowLimitModal
        isOpen={borrowLimitPrompt.isOpen}
        currentBook={borrowLimitPrompt.currentBook}
        targetBook={borrowLimitPrompt.targetBook}
        onClose={() => setBorrowLimitPrompt({ isOpen: false, currentBook: null, targetBook: null })}
        onReturnAndBorrow={handleReturnAndBorrow}
        onReturnCurrentOnly={(currentBookId) => {
          handleReturnBook(currentBookId);
          setBorrowLimitPrompt({ isOpen: false, currentBook: null, targetBook: null });
        }}
        onOpenCurrentBook={(currBook) => {
          setBorrowLimitPrompt({ isOpen: false, currentBook: null, targetBook: null });
          setActiveReadingBook(currBook);
        }}
      />

      {/* Edit Book Modal */}
      <EditBookModal
        isOpen={isEditModalOpen}
        book={editingBook}
        existingCategories={availableCategories.filter((c) => c !== 'Semua')}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingBook(null);
        }}
        onSaveBook={handleSaveEditedBook}
      />

      {/* Interactive Reader Modal */}
      <ReaderModal
        book={activeReadingBook}
        onClose={() => setActiveReadingBook(null)}
        onSaveProgress={handleSaveProgress}
      />

      {/* Add New Manual Book Modal */}
      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddBook={handleAddBook}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        existingCategories={availableCategories.filter((c) => c !== 'Semua')}
      />

      {/* Add New Member Modal */}
      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        onAddMember={handleAddMember}
        existingMembers={members}
      />

      {/* Google Drive Import Modal */}
      <GoogleDriveImportModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
        onImportBooks={handleImportDriveBooks}
        currentUser={currentUser}
        onGoogleSignIn={handleGoogleSignIn}
        existingBookIds={books.map((b) => b.id)}
      />

      {/* Super Admin Verification Modal */}
      <SuperAdminModal
        isOpen={isSuperAdminModalOpen}
        onClose={() => setIsSuperAdminModalOpen(false)}
        onSuccess={handleSuperAdminSuccess}
      />

    </div>
  );
}
