// Локальное хранение через IndexedDB (§13)
// Снимки состояния, результаты операций, фото и голос как отдельные записи

import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'bespokoyny-surikat';
const DB_VERSION = 1;
const STORE_PROFILE = 'profile';
const STORE_OPERATIONS = 'operations';
const STORE_MEDIA = 'media';

let dbInstance: IDBPDatabase | null = null;

export const storage = {
  async init(): Promise<IDBPDatabase> {
    if (dbInstance) return dbInstance;
    dbInstance = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_PROFILE)) {
          db.createObjectStore(STORE_PROFILE, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_OPERATIONS)) {
          db.createObjectStore(STORE_OPERATIONS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
        }
      },
    });
    return dbInstance;
  },

  async save<T>(key: string, value: T): Promise<void> {
    const db = await this.init();
    const tx = db.transaction(STORE_PROFILE, 'readwrite');
    await tx.store.put({ key, value, updatedAt: Date.now() });
    await tx.done;
  },

  async load<T>(key: string): Promise<T | null> {
    const db = await this.init();
    const tx = db.transaction(STORE_PROFILE, 'readonly');
    const record = await tx.store.get(key);
    await tx.done;
    return record ? (record.value as T) : null;
  },

  async remove(key: string): Promise<void> {
    const db = await this.init();
    const tx = db.transaction(STORE_PROFILE, 'readwrite');
    await tx.store.delete(key);
    await tx.done;
  },

  async saveOperation(operation: {
    id: string;
    type: string;
    input: Record<string, unknown>;
    result: unknown;
  }): Promise<void> {
    const db = await this.init();
    const tx = db.transaction(STORE_OPERATIONS, 'readwrite');
    await tx.store.put({
      ...operation,
      timestamp: Date.now(),
    });
    await tx.done;
  },

  async getOperation(id: string): Promise<unknown | null> {
    const db = await this.init();
    const tx = db.transaction(STORE_OPERATIONS, 'readonly');
    const record = await tx.store.get(id);
    await tx.done;
    return record || null;
  },

  async saveMedia(id: string, data: Blob, mimeType: string): Promise<void> {
    const db = await this.init();
    const tx = db.transaction(STORE_MEDIA, 'readwrite');
    await tx.store.put({ id, data, mimeType, updatedAt: Date.now() });
    await tx.done;
  },

  async loadMedia(id: string): Promise<{ data: Blob; mimeType: string } | null> {
    const db = await this.init();
    const tx = db.transaction(STORE_MEDIA, 'readonly');
    const record = await tx.store.get(id);
    await tx.done;
    return record ? { data: record.data, mimeType: record.mimeType } : null;
  },

  async clear(): Promise<void> {
    const db = await this.init();
    for (const store of [STORE_PROFILE, STORE_OPERATIONS, STORE_MEDIA]) {
      const tx = db.transaction(store, 'readwrite');
      await tx.store.clear();
      await tx.done;
    }
  },
};
