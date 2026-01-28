
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { User, Manhwa, Language, ReadingProgress, Chapter } from '../types';
import { INITIAL_MANHWA } from '../constants';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  manhwaList: Manhwa[];
  setManhwaList: (list: Manhwa[] | ((prev: Manhwa[]) => Manhwa[])) => void;
  allUsers: User[];
  setAllUsers: (users: User[] | ((prev: User[]) => User[])) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  updateHistory: (manhwaId: string, chapterId: string, percentage: number) => void;
  isSyncing: boolean;
  getChapterData: (manhwaId: string, chapterId: string) => Promise<string[] | null>;
  saveChapterData: (manhwaId: string, chapterId: string, pages: string[]) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DB_NAME = 'ManhwaHub_Ultimate_V6';
const META_STORE = 'metadata';
const CHAPTER_STORE = 'chapters_content';
const SYNC_CHANNEL = 'manhwa_hub_sync_v6';

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e: any) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE);
      if (!db.objectStoreNames.contains(CHAPTER_STORE)) db.createObjectStore(CHAPTER_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [manhwaList, setManhwaListState] = useState<Manhwa[]>([]);
  const [allUsers, setAllUsersState] = useState<User[]>([]);
  const [language, setLanguage] = useState<Language>('uz');
  const [darkMode, setDarkMode] = useState(true);
  const [isSyncing, setIsSyncing] = useState(true);

  const bc = useRef(new BroadcastChannel(SYNC_CHANNEL));

  const saveToDB = async (store: string, key: string, data: any) => {
    try {
      const db = await openDB();
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(data, key);
      return new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error('DB Save Error:', e);
    }
  };

  // DB dan barcha ma'lumotlarni o'qish
  const loadDataFromDB = useCallback(async () => {
    try {
      const db = await openDB();
      const tx = db.transaction(META_STORE, 'readonly');
      const store = tx.objectStore(META_STORE);

      const [mList, uList] = await Promise.all([
        new Promise<Manhwa[]>((res) => {
          const req = store.get('list');
          req.onsuccess = () => res(req.result || []);
        }),
        new Promise<User[]>((res) => {
          const req = store.get('users_list');
          req.onsuccess = () => res(req.result || []);
        })
      ]);

      if (mList.length > 0) setManhwaListState(mList);
      if (uList.length > 0) setAllUsersState(uList);

      // Agar joriy foydalanuvchi tizimda bo'lsa, uning ma'lumotlarini ham yangilaymiz (VIP/Role o'zgargan bo'lishi mumkin)
      const currentStoredUser = localStorage.getItem('manhwa_user');
      if (currentStoredUser) {
        const parsed = JSON.parse(currentStoredUser);
        const updatedSelf = uList.find(u => u.id === parsed.id);
        if (updatedSelf) {
          setUserState(updatedSelf);
          localStorage.setItem('manhwa_user', JSON.stringify(updatedSelf));
        }
      }
    } catch (e) {
      console.error('Load Error:', e);
    }
  }, []);

  const setManhwaList = useCallback(async (update: Manhwa[] | ((prev: Manhwa[]) => Manhwa[])) => {
    setManhwaListState((prev) => {
      const newList = typeof update === 'function' ? update(prev) : update;
      // Meta ma'lumotlardan sahifalarni olib tashlaymiz (bazada alohida turadi)
      const metaOnly = newList.map(m => ({
        ...m,
        chapters: m.chapters.map(c => ({ ...c, pages: [] }))
      }));
      saveToDB(META_STORE, 'list', metaOnly).then(() => {
        bc.current.postMessage({ type: 'SYNC_RELOAD_ALL' });
      });
      return newList;
    });
  }, []);

  const setAllUsers = useCallback(async (update: User[] | ((prev: User[]) => User[])) => {
    setAllUsersState((prev) => {
      const newList = typeof update === 'function' ? update(prev) : update;
      saveToDB(META_STORE, 'users_list', newList).then(() => {
        bc.current.postMessage({ type: 'SYNC_RELOAD_ALL' });
        
        // Agar o'zimizning ma'lumotlarimiz o'zgargan bo'lsa (masalan admin bizni VIP qilsa)
        const currentId = user?.id;
        if (currentId) {
          const updatedSelf = newList.find(u => u.id === currentId);
          if (updatedSelf) {
            setUserState(updatedSelf);
            localStorage.setItem('manhwa_user', JSON.stringify(updatedSelf));
          }
        }
      });
      return newList;
    });
  }, [user?.id]);

  const setUser = useCallback((newUser: User | null) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem('manhwa_user', JSON.stringify(newUser));
      setAllUsers((prev) => {
        const index = prev.findIndex(u => u.id === newUser.id);
        const newList = [...prev];
        if (index > -1) newList[index] = newUser;
        else newList.push(newUser);
        return newList;
      });
    } else {
      localStorage.removeItem('manhwa_user');
    }
  }, [setAllUsers]);

  const getChapterData = async (manhwaId: string, chapterId: string): Promise<string[] | null> => {
    const db = await openDB();
    return new Promise((resolve) => {
      const key = `${manhwaId}_${chapterId}`;
      const request = db.transaction(CHAPTER_STORE, 'readonly').objectStore(CHAPTER_STORE).get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  };

  const saveChapterData = async (manhwaId: string, chapterId: string, pages: string[]) => {
    await saveToDB(CHAPTER_STORE, `${manhwaId}_${chapterId}`, pages);
    bc.current.postMessage({ type: 'SYNC_RELOAD_ALL' });
  };

  const updateHistory = useCallback((manhwaId: string, chapterId: string, percentage: number) => {
    if (!user) return;
    const now = new Date().toISOString();
    const newProgress: ReadingProgress = { manhwaId, chapterId, percentage, lastRead: now };
    
    setUserState(prevUser => {
      if (!prevUser) return null;
      const existingIndex = prevUser.history.findIndex(h => h.manhwaId === manhwaId);
      const newHistory = [...prevUser.history];
      if (existingIndex > -1) newHistory.splice(existingIndex, 1);
      newHistory.unshift(newProgress);
      const updatedUser = { ...prevUser, history: newHistory };
      
      localStorage.setItem('manhwa_user', JSON.stringify(updatedUser));
      
      setAllUsers(prevUsers => {
          const idx = prevUsers.findIndex(u => u.id === updatedUser.id);
          const next = [...prevUsers];
          if (idx === -1) next.push(updatedUser);
          else next[idx] = updatedUser;
          return next;
      });

      return updatedUser;
    });
  }, [user, setAllUsers]);

  useEffect(() => {
    const init = async () => {
      setIsSyncing(true);
      await loadDataFromDB();
      
      // Seed if empty
      const db = await openDB();
      const tx = db.transaction(META_STORE, 'readonly');
      const req = tx.objectStore(META_STORE).get('list');
      req.onsuccess = () => {
        if (!req.result || req.result.length === 0) {
          const metaOnly = INITIAL_MANHWA.map(m => ({
            ...m,
            chapters: m.chapters.map(c => ({ ...c, pages: [] }))
          }));
          setManhwaList(metaOnly);
        }
      };

      setIsSyncing(false);
    };
    init();

    const handleMessage = (event: MessageEvent) => {
      const { type } = event.data;
      if (type === 'SYNC_RELOAD_ALL') {
        loadDataFromDB();
      }
    };
    bc.current.addEventListener('message', handleMessage);
    return () => bc.current.removeEventListener('message', handleMessage);
  }, [loadDataFromDB, setManhwaList]);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  return (
    <AppContext.Provider value={{ 
      user, setUser, manhwaList, setManhwaList, allUsers, setAllUsers, language, setLanguage, darkMode, setDarkMode, updateHistory, isSyncing, getChapterData, saveChapterData,
      refreshData: loadDataFromDB
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
