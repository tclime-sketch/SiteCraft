export type SavedSnapshot = { id: string; projectId: string; label: string; timestamp: string; project: any };
async function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sitecraft-snapshots', 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('snapshots', { keyPath: 'id' });
      store.createIndex('projectId', 'projectId');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function transact<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('snapshots', mode);
    const request = action(tx.objectStore('snapshots'));
    tx.oncomplete = () => { resolve(request.result); db.close(); };
    tx.onerror = tx.onabort = () => { reject(tx.error || request.error || new Error('Snapshot storage failed')); db.close(); };
  });
}
export const snapshotStorage = {
  list: async (projectId: string) => (await transact('readonly', store => store.index('projectId').getAll(projectId)) as SavedSnapshot[]).sort((a,b)=>b.timestamp.localeCompare(a.timestamp)),
  save: (snapshot: SavedSnapshot) => transact('readwrite', store => store.add(snapshot)),
  remove: (id: string) => transact('readwrite', store => store.delete(id)),
};
