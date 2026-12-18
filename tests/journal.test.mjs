import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import { createServer } from 'vite'
const server = await createServer({ server: { middlewareMode:true, hmr:false, ws:false }, appType:'custom', optimizeDeps:{noDiscovery:true,include:[]} })
try {
  const { newReview } = await server.ssrLoadModule('/src/types/model.ts')
  const { parseBackup } = await server.ssrLoadModule('/src/services/backup.ts')
  const storage = await server.ssrLoadModule('/src/services/storage.ts')
  const { collections, orderedCollections } = await server.ssrLoadModule('/src/data/catalog.ts')
  const review = newReview(collections[0])
  test('new reviews are drafts and newest dated collection sorts first', () => {
    assert.equal(review.status,'draft')
    assert.equal(orderedCollections[0].dateRead,'2026-12-02')
  })
  await test('IndexedDB saves, rejects stale writes, and preserves existing imports', async () => {
    await storage.saveReview(review,null)
    assert.equal((await storage.readReviews())[0].collectionId,review.collectionId)
    await assert.rejects(storage.saveReview({...review,overall:5},null))
    const updated = {...review,overall:4,updatedAt:new Date(Date.parse(review.updatedAt)+1000).toISOString()}
    await storage.saveReview(updated,review.updatedAt)
    await storage.writeReviews([{...updated,overall:1}],false)
    assert.equal((await storage.readReviews())[0].overall,4)
  })
  test('backup validates records and rejects duplicate IDs and invalid ratings', () => {
    const backup = {schemaVersion:2,exportedAt:new Date().toISOString(),reviews:[review]}
    assert.equal(parseBackup(JSON.stringify(backup)).reviews.length,1)
    assert.throws(()=>parseBackup(JSON.stringify({...backup,reviews:[review,review]})))
    assert.throws(()=>parseBackup(JSON.stringify({...backup,reviews:[{...review,overall:9}]})))
    assert.throws(()=>parseBackup(JSON.stringify({...backup,schemaVersion:999})))
  })
} finally { await server.close() }
