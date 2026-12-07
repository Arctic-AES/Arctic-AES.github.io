import { emptyWorkspace } from './projectFiles.js';

export function openProjectFileStore(factory = globalThis.indexedDB) {
  return new Promise((resolve, reject) => {
    if (!factory) { reject(new Error('File storage is unavailable in this browser.')); return; }
    const request = factory.open('portfolio-project-files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('workspaces', { keyPath: 'projectId' });
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close other portfolio tabs and try again.'));
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

export async function readProjectFiles(projectId, factory) {
  const database = await openProjectFileStore(factory);
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('workspaces', 'readonly');
    const request = transaction.objectStore('workspaces').get(String(projectId));
    transaction.oncomplete = () => { database.close(); resolve(request.result?.workspace || emptyWorkspace()); };
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('Could not read project files.')); };
  });
}

export async function saveProjectFiles(projectId, workspace, factory) {
  const database = await openProjectFileStore(factory);
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('workspaces', 'readwrite');
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('Could not save project files.')); };
    try { transaction.objectStore('workspaces').put({ projectId: String(projectId), workspace }); }
    catch (error) { database.close(); reject(error); }
  });
}
