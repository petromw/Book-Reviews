import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
const data = async n => JSON.parse(await readFile(new URL('../src/data/'+n+'.json',import.meta.url),'utf8'))
test('catalog identities, relationships, and local artwork', async () => {
  const [books,collections,criticism] = await Promise.all(['books','collections','criticism'].map(data))
  const bookMap = new Map(books.map(b=>[b.id,b]))
  assert.equal(bookMap.size,books.length)
  assert.equal(new Set(collections.map(c=>c.id)).size,collections.length)
  for (const c of collections) {
    assert.ok(c.bookIds.length)
    for (const id of c.bookIds) assert.equal(bookMap.get(id)?.collectionId,c.id)
  }
  for (const b of books) {
    assert.ok(collections.some(c=>c.id===b.collectionId && c.bookIds.includes(b.id)))
    if (b.cover) await access(new URL('../public/'+b.cover.replace(/^\//,''),import.meta.url))
  }
  for (const q of criticism) { assert.ok(bookMap.has(q.bookId)); assert.ok(q.sources.length) }
  assert.equal(new Set(criticism.map(q=>q.id)).size,criticism.length)
})
