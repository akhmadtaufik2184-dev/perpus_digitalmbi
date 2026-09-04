import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeFirestore,
  getFirestore, 
  setLogLevel,
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Book, LibraryMember, BorrowedBook, VisitorLogRecord, LibraryProfileSettings, DEFAULT_LIBRARY_SETTINGS } from '../types';

// Set Firestore log level to error to avoid noisy connection status notices
try {
  setLogLevel('error');
} catch {
  // ignore if already set
}

// Initialize Firebase App instance
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId and forced long-polling for stable web sandbox operation
let firestoreDb;
try {
  firestoreDb = firebaseConfig.firestoreDatabaseId
    ? initializeFirestore(app, { experimentalForceLongPolling: true }, firebaseConfig.firestoreDatabaseId)
    : initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  firestoreDb = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
}

export const db = firestoreDb;

// Collection References
export const BOOKS_COLLECTION = 'books';
export const MEMBERS_COLLECTION = 'members';
export const BORROWED_COLLECTION = 'borrowed_records';
export const VISITOR_COLLECTION = 'visitor_logs';
export const SETTINGS_COLLECTION = 'settings';
export const LIBRARY_CONFIG_DOC = 'library_profile';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Notice: ', JSON.stringify(errInfo));
}

/**
 * Real-time listener for Books Collection
 */
export const subscribeToBooks = (
  onData: (books: Book[]) => void,
  onError?: (err: Error) => void
) => {
  const booksRef = collection(db, BOOKS_COLLECTION);
  return onSnapshot(
    booksRef,
    (snapshot) => {
      const items: Book[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as Book), id: docSnap.id });
      });
      onData(items);
    },
    (err) => {
      console.warn('Firestore Books subscribe warning:', err);
      if (onError) onError(err);
    }
  );
};

/**
 * Real-time listener for Members Collection
 */
export const subscribeToMembers = (
  onData: (members: LibraryMember[]) => void,
  onError?: (err: Error) => void
) => {
  const membersRef = collection(db, MEMBERS_COLLECTION);
  return onSnapshot(
    membersRef,
    (snapshot) => {
      const items: LibraryMember[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as LibraryMember), id: docSnap.id });
      });
      onData(items);
    },
    (err) => {
      console.warn('Firestore Members subscribe warning:', err);
      if (onError) onError(err);
    }
  );
};

/**
 * Real-time listener for Borrowed Records / Circulation Logs
 */
export const subscribeToBorrowedRecords = (
  onData: (records: BorrowedBook[]) => void,
  onError?: (err: Error) => void
) => {
  const recordsRef = collection(db, BORROWED_COLLECTION);
  return onSnapshot(
    recordsRef,
    (snapshot) => {
      const items: BorrowedBook[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as BorrowedBook), id: docSnap.id });
      });
      // Sort newest borrowed first
      items.sort((a, b) => new Date(b.borrowedAt).getTime() - new Date(a.borrowedAt).getTime());
      onData(items);
    },
    (err) => {
      console.warn('Firestore Borrowed Records subscribe warning:', err);
      if (onError) onError(err);
    }
  );
};

/**
 * Real-time listener for Visitor Logs
 */
export const subscribeToVisitorLogs = (
  onData: (logs: VisitorLogRecord[]) => void,
  onError?: (err: Error) => void
) => {
  const visitorRef = collection(db, VISITOR_COLLECTION);
  return onSnapshot(
    visitorRef,
    (snapshot) => {
      const items: VisitorLogRecord[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as VisitorLogRecord), id: docSnap.id });
      });
      // Sort newest visitor first
      items.sort((a, b) => new Date(b.enteredAt).getTime() - new Date(a.enteredAt).getTime());
      onData(items);
    },
    (err) => {
      console.warn('Firestore Visitor Logs subscribe warning:', err);
      if (onError) onError(err);
    }
  );
};

/**
 * Real-time listener for Library Profile & Institution Settings
 */
export const subscribeToLibrarySettings = (
  onData: (settings: LibraryProfileSettings) => void,
  onError?: (err: Error) => void
) => {
  const settingsDocRef = doc(db, SETTINGS_COLLECTION, LIBRARY_CONFIG_DOC);
  return onSnapshot(
    settingsDocRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as LibraryProfileSettings;
        onData({ ...DEFAULT_LIBRARY_SETTINGS, ...data });
      }
    },
    (err) => {
      console.warn('Firestore Library Settings subscribe warning:', err);
      if (onError) onError(err);
    }
  );
};

// ==========================================
// CRUD OPERATIONS
// ==========================================

// Helper function to remove undefined fields which Firestore rejects
const sanitizeForFirestore = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  const clean: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      clean[key] = obj[key];
    }
  });
  return clean;
};

export const saveLibrarySettingsToFirestore = async (settings: LibraryProfileSettings): Promise<void> => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, LIBRARY_CONFIG_DOC);
    await setDoc(docRef, sanitizeForFirestore({
      ...settings,
      updatedAt: new Date().toISOString()
    }), { merge: true });
  } catch (error) {
    console.error('Error saving library settings to Firestore:', error);
    throw error;
  }
};

export const saveBookToFirestore = async (book: Book): Promise<void> => {
  try {
    const docRef = doc(db, BOOKS_COLLECTION, book.id);
    await setDoc(docRef, sanitizeForFirestore(book), { merge: true });
  } catch (error) {
    console.error('Error saving book to Firestore:', error);
    throw error;
  }
};

export const deleteBookFromFirestore = async (bookId: string): Promise<void> => {
  try {
    const docRef = doc(db, BOOKS_COLLECTION, bookId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting book from Firestore:', error);
    throw error;
  }
};

export const saveMemberToFirestore = async (member: LibraryMember): Promise<void> => {
  try {
    const docRef = doc(db, MEMBERS_COLLECTION, member.id);
    await setDoc(docRef, sanitizeForFirestore(member), { merge: true });
  } catch (error) {
    console.error('Error saving member to Firestore:', error);
    throw error;
  }
};

export const deleteMemberFromFirestore = async (memberId: string): Promise<void> => {
  try {
    const docRef = doc(db, MEMBERS_COLLECTION, memberId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting member from Firestore:', error);
    throw error;
  }
};

export const saveBorrowedRecordToFirestore = async (record: BorrowedBook): Promise<void> => {
  try {
    const recordId = record.id || `circ-${record.bookId}-${record.memberId || 'anon'}`;
    const docRef = doc(db, BORROWED_COLLECTION, recordId);
    await setDoc(docRef, sanitizeForFirestore({ ...record, id: recordId }), { merge: true });
  } catch (error) {
    console.error('Error saving borrowed record to Firestore:', error);
    throw error;
  }
};

export const deleteBorrowedRecordFromFirestore = async (recordId: string): Promise<void> => {
  try {
    const docRef = doc(db, BORROWED_COLLECTION, recordId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting borrowed record from Firestore:', error);
    throw error;
  }
};

export const saveVisitorLogToFirestore = async (log: VisitorLogRecord): Promise<void> => {
  try {
    const docRef = doc(db, VISITOR_COLLECTION, log.id);
    await setDoc(docRef, sanitizeForFirestore(log), { merge: true });
  } catch (error) {
    console.error('Error saving visitor log to Firestore:', error);
    throw error;
  }
};

export const deleteVisitorLogFromFirestore = async (logId: string): Promise<void> => {
  try {
    const docRef = doc(db, VISITOR_COLLECTION, logId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting visitor log from Firestore:', error);
    throw error;
  }
};

/**
 * Seed initial dummy/catalog data to Firestore if the cloud database is empty
 */
export const seedInitialFirestoreData = async (
  initialBooks: Book[],
  initialMembers: LibraryMember[],
  initialCirculation: BorrowedBook[],
  initialVisitors: VisitorLogRecord[],
  initialSettings: LibraryProfileSettings = DEFAULT_LIBRARY_SETTINGS
): Promise<void> => {
  try {
    // 1. Check if books exist
    const booksSnap = await getDocs(collection(db, BOOKS_COLLECTION));
    if (booksSnap.empty && initialBooks.length > 0) {
      console.log('Seeding initial books to Firestore...');
      const batch = writeBatch(db);
      initialBooks.forEach((b) => {
        const ref = doc(db, BOOKS_COLLECTION, b.id);
        batch.set(ref, b);
      });
      await batch.commit();
    }

    // 2. Check if members exist
    const membersSnap = await getDocs(collection(db, MEMBERS_COLLECTION));
    if (membersSnap.empty && initialMembers.length > 0) {
      console.log('Seeding initial members to Firestore...');
      const batch = writeBatch(db);
      initialMembers.forEach((m) => {
        const ref = doc(db, MEMBERS_COLLECTION, m.id);
        batch.set(ref, m);
      });
      await batch.commit();
    }

    // 3. Check if circulation records exist
    const circSnap = await getDocs(collection(db, BORROWED_COLLECTION));
    if (circSnap.empty && initialCirculation.length > 0) {
      console.log('Seeding initial circulation records to Firestore...');
      const batch = writeBatch(db);
      initialCirculation.forEach((c) => {
        const ref = doc(db, BORROWED_COLLECTION, c.id || `circ-${c.bookId}`);
        batch.set(ref, c);
      });
      await batch.commit();
    }

    // 4. Check if visitor logs exist
    const visSnap = await getDocs(collection(db, VISITOR_COLLECTION));
    if (visSnap.empty && initialVisitors.length > 0) {
      console.log('Seeding initial visitor logs to Firestore...');
      const batch = writeBatch(db);
      initialVisitors.forEach((v) => {
        const ref = doc(db, VISITOR_COLLECTION, v.id);
        batch.set(ref, v);
      });
      await batch.commit();
    }

    // 5. Check if library profile settings exist
    const settingsSnap = await getDocs(collection(db, SETTINGS_COLLECTION));
    if (settingsSnap.empty) {
      console.log('Seeding initial library settings to Firestore...');
      const settingsRef = doc(db, SETTINGS_COLLECTION, LIBRARY_CONFIG_DOC);
      await setDoc(settingsRef, initialSettings);
    }
  } catch (error) {
    console.warn('Firestore auto-seed notice (optional):', error);
  }
};
