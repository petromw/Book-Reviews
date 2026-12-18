import type { Review } from '../types/model'
const DB_NAME = 'the-reading-room-reviews'
const DB_VERSION = 2
let connection: Promise<IDBDatabase> | undefined
export function database(): Promise<IDBDatabase> {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = (event) => {
      const db = request.result
      if (!db.objectStoreNames.contains('reviews')) db.createObjectStore('reviews', { keyPath: 'collectionId' })
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings')
      if (event.oldVersion === 1) {
        const cursor = request.transaction!.objectStore('reviews').openCursor()
        cursor.onsuccess = () => {
          const item = cursor.result
          if (item) {
            const r = item.value
            item.update({ seriesQuality: null, seriesPayoff: null, seriesNotes: '', volumeNotes: {}, ...r, schemaVersion: 2 })
            item.continue()
          }
        }
      }
    }
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => { db.close(); connection = undefined }
      resolve(db)
    }
    request.onerror = () => { connection = undefined; reject(request.error) }
    request.onblocked = () => { connection = undefined; reject(new Error('Close other Reading Room tabs and try again.')) }
  })
  return connection
}
export async function readReviews(): Promise<Review[]> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('reviews', 'readonly')
    const req = tx.objectStore('reviews').getAll()
    tx.oncomplete = () => resolve(req.result as Review[])
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}
export async function writeReviews(reviews: Review[], replace = true): Promise<void> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('reviews', 'readwrite')
    const store = tx.objectStore('reviews')
    for (const review of reviews) {
      if (replace) store.put(review)
      else {
        const check = store.get(review.collectionId)
        check.onsuccess = () => { if (!check.result) store.add(review) }
      }
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}
export async function saveReview(review: Review, previous: string | null): Promise<void> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('reviews', 'readwrite')
    const store = tx.objectStore('reviews')
    const get = store.get(review.collectionId)
    let conflict = false
    get.onsuccess = () => {
      const current = get.result as Review | undefined
      if ((current?.updatedAt ?? null) !== previous) { conflict = true; tx.abort(); return }
      store.put(review)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(conflict ? new Error('This review changed in another tab. Export your work before reloading.') : tx.error)
  })
}
