// 把背景檔案存在本機的 IndexedDB
const open = () => new Promise((resolve, reject) => {
  const req = indexedDB.open('offline-clock', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('files');
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', mode);
    const req = action(tx.objectStore('files'));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export const saveFile = (file) => run('readwrite', (s) => s.put(file, 'background'));
export const loadFile = () => run('readonly', (s) => s.get('background'));
export const deleteFile = () => run('readwrite', (s) => s.delete('background'));
