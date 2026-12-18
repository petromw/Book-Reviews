import { useEffect, useRef, useState } from 'react'
import { newReview, type Collection, type Review, type Backup } from '../types/model'
import { readReviews, saveReview, writeReviews } from './storage'
export function useJournal() {
  const [reviews, setReviews] = useState<Review[]>([])
  const current = useRef<Review[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const queue = useRef<Promise<boolean>>(Promise.resolve(true))
  const failed = useRef(false)
  useEffect(() => {
    let live = true
    readReviews().then(r => { if (live) { current.current = r; setReviews(r); setReady(true) } })
      .catch(() => { if (live) setError('Browser storage is unavailable. Enable site storage and reload before reviewing.') })
    return () => { live = false }
  }, [])
  function update(c: Collection, change: (r: Review) => Review): Promise<boolean> {
    const old = current.current.find(r => r.collectionId === c.id)
    const next = change(old ?? newReview(c))
    next.updatedAt = new Date(Math.max(Date.now(), old ? Date.parse(old.updatedAt) + 1 : 0)).toISOString()
    current.current = [...current.current.filter(r => r.collectionId !== c.id), next]
    setReviews(current.current)
    setSaving(true)
    queue.current = queue.current.then(async () => {
      if (failed.current) return false
      try { await saveReview(next, old?.updatedAt ?? null); return true }
      catch (e) {
        failed.current = true
        setError(e instanceof Error ? e.message : 'Could not save. Export a backup of your work before reloading.')
        return false
      }
    }).then(ok => { setSaving(false); return ok })
    return queue.current
  }
  async function restore(backup: Backup, replace: boolean) {
    if (!await queue.current || failed.current) throw new Error('Resolve the storage error before importing.')
    await writeReviews(backup.reviews, replace)
    const r = await readReviews()
    current.current = r; setReviews(r)
  }
  return { reviews, ready, error, saving, update, restore }
}
