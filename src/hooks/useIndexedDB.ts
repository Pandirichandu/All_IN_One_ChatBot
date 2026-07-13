import { useState, useEffect } from 'react';

// Reusable simple IndexedDB manager
class SimpleIDB {
  private dbName: string;
  private storeName: string;
  private db: IDBDatabase | null = null;

  constructor(dbName = 'all_in_one_chatbot_db', storeName = 'key_value_store') {
    this.dbName = dbName;
    this.storeName = storeName;
  }

  private init(): Promise<IDBDatabase> {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async get<T>(key: string): Promise<T | null> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  async set<T>(key: string, value: T): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(value, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

const idb = new SimpleIDB();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function reviveDates(obj: any): any {
  if (typeof obj === 'string') {
    const dateRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    if (dateRe.test(obj)) return new Date(obj);
    return obj;
  }
  if (Array.isArray(obj)) return obj.map(reviveDates);
  if (obj && typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(obj)) {
      result[key] = reviveDates(obj[key]);
    }
    return result;
  }
  return obj;
}

export function useIndexedDB<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);

  // Load from IndexedDB on mount with automatic localStorage migration
  useEffect(() => {
    async function loadData() {
      try {
        // 1. Try to fetch from IndexedDB
        let value = await idb.get<T>(key);

        // 2. If not found in IndexedDB, check for migration from localStorage
        if (value === null) {
          const localItem = window.localStorage.getItem(key);
          if (localItem) {
            try {
              const parsed = JSON.parse(localItem);
              const migratedValue = reviveDates(parsed);
              
              // Save to IndexedDB
              await idb.set(key, migratedValue);
              value = migratedValue;
              
              // Safely remove from localStorage to free up the 5MB limit space
              window.localStorage.removeItem(key);
              console.log(`💾 Migrated "${key}" storage successfully from LocalStorage to IndexedDB.`);
            } catch (e) {
              console.error(`Migration parse error for key "${key}":`, e);
            }
          }
        }

        if (value !== null) {
          setStoredValue(value);
        }
      } catch (error) {
        console.error(`Error reading IndexedDB key "${key}":`, error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [key]);

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      setStoredValue(prev => {
        const valueToStore = value instanceof Function ? value(prev) : value;
        idb.set(key, valueToStore).catch(error => {
          console.error(`Error setting IndexedDB key "${key}":`, error);
        });
        return valueToStore;
      });
    } catch (error) {
      console.error(`Error setting IndexedDB key "${key}":`, error);
    }
  };

  return [storedValue, setValue, loading];
}
