import { agreements, dimensions, reflections, type Backup, type Review } from '../types/model'
import { bookById, collectionById, criticism, collections } from '../data/catalog'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const rating = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5
const date = (v: unknown) => typeof v === 'string' && Number.isFinite(Date.parse(v))
const strings = (v: unknown) => object(v) && Object.values(v).every(x => typeof x === 'string')
export function parseBackup(text: string): Backup {
  const data: unknown = JSON.parse(text)
  if (!object(data) || (data.schemaVersion !== 1 && data.schemaVersion !== 2) || !Array.isArray(data.reviews) || !date(data.exportedAt))
    throw new Error('This is not a supported Reading Room backup.')
  const seen = new Set<string>()
  const reviews = data.reviews.map((value: unknown): Review => {
    if (!object(value)) throw new Error('Invalid review record.')
    const r = data.schemaVersion === 1
      ? { seriesQuality: null, seriesPayoff: null, seriesNotes: '', volumeNotes: {}, ...value, schemaVersion: 2 }
      : value
    if (r.schemaVersion !== 2 || typeof r.collectionId !== 'string' || !uuid.test(r.collectionId) ||
      !Array.isArray(r.bookIds) || !r.bookIds.every(x => typeof x === 'string' && uuid.test(x)) ||
      new Set(r.bookIds).size !== r.bookIds.length || !r.bookIds.length || seen.has(r.collectionId) ||
      !['draft', 'completed'].includes(String(r.status)) || !(r.overall === null || rating(r.overall)) ||
      (r.status === 'completed' && !rating(r.overall)) ||
      !object(r.ratings) || !Object.entries(r.ratings).every(([k,v]) => dimensions.some(([d]) => d === k) && rating(v)) ||
      !object(r.volumeRatings) || !Object.entries(r.volumeRatings).every(([k,v]) => (r.bookIds as unknown[]).includes(k) && rating(v)) ||
      !strings(r.volumeNotes) || !object(r.volumeNotes) || !Object.keys(r.volumeNotes).every(k => (r.bookIds as unknown[]).includes(k)) ||
      !object(r.reflections) || !Object.entries(r.reflections).every(([k,v]) => reflections.some(([d]) => d === k) && typeof v === 'string') ||
      !(r.reread === null || ['yes','no','maybe'].includes(String(r.reread))) ||
      !(r.seriesQuality === null || rating(r.seriesQuality)) || !(r.seriesPayoff === null || rating(r.seriesPayoff)) ||
      typeof r.seriesNotes !== 'string' || !object(r.criticism) ||
      !Object.values(r.criticism).every(v => object(v) && (v.answer === null || agreements.includes(v.answer as never)) && typeof v.notes === 'string') ||
      !date(r.createdAt) || !date(r.updatedAt) || !(r.completedAt === null || date(r.completedAt)))
      throw new Error('A review has invalid or duplicate fields. Nothing was imported.')
    seen.add(r.collectionId)
    return r as unknown as Review
  })
  return { schemaVersion: 2, exportedAt: data.exportedAt as string, reviews }
}
export function download(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}
export function exportBackup(reviews: Review[]) {
  download('reading-room-backup.json', JSON.stringify({ schemaVersion: 2, exportedAt: new Date().toISOString(), reviews }, null, 2), 'application/json')
}
const csvCell = (v: unknown) => {
  let s = String(v ?? '')
  // Prevent spreadsheet programs from interpreting user text as a formula.
  if (/^[\s]*[=+@-]/.test(s)) s = "'" + s
  return '"' + s.replace(/"/g, '""') + '"'
}
export function exportCSV(reviews: Review[]) {
  const headings = ['Collection','Title','Authors','Original year','Series','Volume','Volume rating','Overall rating',
    ...dimensions.map(([,label]) => label), 'Criticism responses', 'Written review', 'Memorable', 'Favorite character or concept',
    'Dislikes', 'Audience', 'Recommend to', 'Reread', 'Volume notes', 'Series quality', 'Series payoff', 'Series notes']
  const rows: unknown[][] = [headings]
  for (const r of reviews.filter(x => x.status === 'completed')) {
    const c = collectionById.get(r.collectionId)
    for (const id of r.bookIds) {
      const b = bookById.get(id)
      if (!b) continue
      const answers = criticism.filter(x => x.bookId === id).map(x => ({ topic: x.topic, ...r.criticism[x.id] })).filter(x => x.answer || x.notes)
      rows.push([c?.name, b.title, b.authors.join('; '), b.originalYear, b.series, b.volume, r.volumeRatings[id], r.overall,
        ...dimensions.map(([k]) => r.ratings[k]), JSON.stringify(answers), r.reflections.review, r.reflections.memorable,
        r.reflections.favorite, r.reflections.dislike, r.reflections.audience, r.reflections.recommendTo,
        r.reread, r.volumeNotes[id], r.seriesQuality, r.seriesPayoff, r.seriesNotes])
    }
  }
  download('reading-room-reviews.csv', '\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8')
}
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
async function imageData(path: string): Promise<string | null> {
  try {
    const response = await fetch(path)
    if (!response.ok) return null
    const blob = await response.blob()
    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch { return null }
}
export async function exportHTML(reviews: Review[]) {
  const completed = reviews.filter(r => r.status === 'completed')
  const allRatings = completed.flatMap(r => r.overall ? [r.overall] : [])
  const average = allRatings.length ? (allRatings.reduce((a,b) => a+b,0)/allRatings.length).toFixed(1) : '—'
  const sections: string[] = []
  for (const r of completed) {
    const c = collectionById.get(r.collectionId)
    if (!c) continue
    const covers = await Promise.all(r.bookIds.map(async id => {
      const b = bookById.get(id)
      if (!b) return ''
      const img = b.cover ? await imageData(import.meta.env.BASE_URL + b.cover.replace(/^\//,'')) : null
      return '<figure>' + (img ? '<img src="' + esc(img) + '" alt="">' : '') +
        '<figcaption>' + esc(b.title) + '<br>' + esc(b.authors.join(', ')) +
        (r.volumeRatings[id] ? ' · ' + r.volumeRatings[id] + '/5' : '') + '</figcaption></figure>'
    }))
    const ratings = dimensions.filter(([k]) => r.ratings[k]).map(([k,label]) => '<li>' + esc(label) + ' · ' + r.ratings[k] + '/5</li>').join('')
    const prose = reflections.filter(([k]) => r.reflections[k]).map(([k,label]) => '<h3>' + esc(label) + '</h3><p>' + esc(r.reflections[k]) + '</p>').join('')
    const comments = criticism.filter(x => r.bookIds.includes(x.bookId) && r.criticism[x.id]?.answer).map(x =>
      '<li>' + esc(x.topic) + ' · ' + esc(r.criticism[x.id].answer) + '<p>' + esc(r.criticism[x.id].notes) + '</p></li>').join('')
    const volumeNotes = r.bookIds.filter(id => r.volumeNotes[id]).map(id => '<p><b>' + esc(bookById.get(id)?.title) + '</b> · ' + esc(r.volumeNotes[id]) + '</p>').join('')
    sections.push('<article><h2>' + esc(c.name) + '</h2><div class="stars">' + '★'.repeat(r.overall ?? 0) + '☆'.repeat(5-(r.overall ?? 0)) +
      '</div><div class="covers">' + covers.join('') + '</div><ul>' + ratings + '</ul>' + prose +
      '<p>Would reread · ' + esc(r.reread ?? 'Unanswered') + '</p>' +
      (c.series ? '<p>Series quality · ' + esc(r.seriesQuality ?? '—') + '/5 · Payoff · ' + esc(r.seriesPayoff ?? '—') + '/5</p><p>' + esc(r.seriesNotes) + '</p>' : '') +
      volumeNotes + (comments ? '<h3>Critical perspectives</h3><ul>' + comments + '</ul>' : '') + '</article>')
  }
  const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Reading Room — Journal</title><style>' +
    'body{max-width:850px;margin:3rem auto;padding:0 1.4rem;background:#f5f0e5;color:#252720;font:18px/1.65 Georgia,serif}header,article{border-bottom:1px solid #b2a07a;padding:1.5rem 0}h1,h2,h3{line-height:1.15}h1{font-size:3rem}h3{font-size:1.15rem;margin-bottom:0}p{white-space:pre-wrap}.stars{color:#88642d}.covers{display:flex;gap:1rem;flex-wrap:wrap}figure{margin:0;width:110px;font-size:.8rem}img{width:100%;height:auto}article{break-inside:avoid-page}@media print{body{background:white;margin:0;max-width:none}article{break-before:auto}}' +
    '</style><header><p>PERSONAL READING JOURNAL</p><h1>The Reading Room</h1><p>' + completed.length + ' collections reviewed · Average ' + average + '/5 · ' + esc(new Date().toLocaleDateString()) + '</p></header>' + sections.join('') + '</html>'
  download('reading-room-journal.html', html, 'text/html;charset=utf-8')
}
export function backupSummary(backup: Backup, existing: Review[]) {
  const ids = new Set(existing.map(r => r.collectionId))
  return { conflicts: backup.reviews.filter(r => ids.has(r.collectionId)).length,
    unknown: backup.reviews.filter(r => !collections.some(c => c.id === r.collectionId)).length }
}
