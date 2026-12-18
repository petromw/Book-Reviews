import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({ server:{middlewareMode:true,hmr:false,ws:false}, appType:'custom', optimizeDeps:{noDiscovery:true,include:[]} })
try {
  const { exportCSV, exportHTML, exportBackup } = await server.ssrLoadModule('/src/services/backup.ts')
  const { newReview } = await server.ssrLoadModule('/src/types/model.ts')
  const { collections } = await server.ssrLoadModule('/src/data/catalog.ts')
  test('exports completed reviews, escapes HTML and protects spreadsheet cells', async () => {
    const saved = []
    const originalCreate = URL.createObjectURL
    const originalRevoke = URL.revokeObjectURL
    const originalFetch = globalThis.fetch
    globalThis.document = {createElement:()=>({click(){}})}
    globalThis.window = {setTimeout(){}}
    URL.createObjectURL = blob => { saved.push(blob);return 'blob:test' }
    URL.revokeObjectURL = ()=>{}
    globalThis.fetch = async ()=>({ok:false})
    try {
      const r = {...newReview(collections[0]),status:'completed',overall:4,reflections:{review:'=1+1 <script>alert(1)</script>'}}
      exportCSV([r])
      const csv = await saved[0].text()
      assert.ok(csv.includes("'=1+1"))
      assert.equal(csv.split('\r\n').length, r.bookIds.length+1)
      await exportHTML([r])
      const html = await saved[1].text()
      assert.ok(html.includes('&lt;script&gt;'))
      assert.ok(!html.includes('<script>'))
      exportBackup([r])
      assert.equal(JSON.parse(await saved[2].text()).reviews.length,1)
    } finally {
      URL.createObjectURL=originalCreate;URL.revokeObjectURL=originalRevoke;globalThis.fetch=originalFetch
      delete globalThis.document;delete globalThis.window
    }
  })
} finally { await server.close() }
