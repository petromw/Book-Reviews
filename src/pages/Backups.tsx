import { useState } from 'react'
import { backupSummary, exportBackup, exportCSV, exportHTML, parseBackup } from '../services/backup'
import type { Backup, Review } from '../types/model'
import { Icon } from '../components/Art'
export function Backups({ reviews, restore }: { reviews: Review[]; restore: (b: Backup, replace: boolean)=>Promise<void> }) {
  const [pending,setPending]=useState<Backup|null>(null)
  const [replace,setReplace]=useState(false)
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const completed=reviews.filter(r=>r.status==='completed').length
  const summary=pending?backupSummary(pending,reviews):null
  async function load(file?: File) {
    setPending(null);setReplace(false);setMessage('')
    if (!file) return
    try { setPending(parseBackup(await file.text())) } catch(e) { setMessage(e instanceof Error?e.message:'Unable to read backup.') }
  }
  async function apply() {
    if (!pending) return
    setBusy(true)
    try { await restore(pending,replace);setPending(null);setMessage('Backup imported. Existing records were '+(replace?'replaced where IDs matched.':'kept where IDs matched.')) }
    catch(e) { setMessage(e instanceof Error?e.message:'Import failed.') }
    finally {setBusy(false)}
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span className="rule"/> JOURNAL CARE</div><h1>Backups & exports</h1></div></div>
    <div className="storage-note"><Icon name="shield" size={25}/><div><h3>Your journal lives on this device</h3><p>Browser storage can be lost when site data is cleared. GitHub Pages does not back up your reviews. Export a JSON backup regularly and keep it somewhere safe.</p></div></div>
    <section className="panel"><h2>Export your journal</h2><p className="muted">{reviews.length} saved records · {completed} completed</p>
      <div className="export-row"><div><h3>Complete JSON backup</h3><p>Includes completed reviews and drafts for restoration.</p></div><button className="secondary" onClick={()=>{exportBackup(reviews);setMessage('Backup download started.')}}><Icon name="download"/> JSON backup</button></div>
      <div className="export-row"><div><h3>Spreadsheet</h3><p>One CSV row per book in a completed collection.</p></div><button className="secondary" disabled={!completed} onClick={()=>exportCSV(reviews)}><Icon name="download"/> CSV</button></div>
      <div className="export-row"><div><h3>Reading journal</h3><p>A standalone, printable HTML report with embedded covers.</p></div><button className="secondary" disabled={!completed||busy} onClick={()=>{setBusy(true);void exportHTML(reviews).catch(()=>setMessage('Could not generate the report.')).finally(()=>setBusy(false))}}><Icon name="download"/> HTML report</button></div>
    </section>
    <section className="panel"><h2>Restore a backup</h2><p className="muted">Choose a Reading Room JSON file. Matching records are kept by default.</p>
      <label className="secondary file-button"><Icon name="upload"/> Choose JSON file<input type="file" accept=".json,application/json" onChange={e=>{void load(e.target.files?.[0]);e.target.value=''}}/></label>
      {pending && summary && <div className="import-preview"><h3>Review import</h3><p>{pending.reviews.length} records · {summary.conflicts} matching IDs · {summary.unknown} outside this catalog</p>
        {summary.conflicts>0 && <label className="check"><input type="checkbox" checked={replace} onChange={e=>setReplace(e.target.checked)}/> Replace matching records with the backup</label>}
        <div className="choices"><button className="primary" disabled={busy} onClick={()=>void apply()}>Import backup</button><button className="secondary" onClick={()=>setPending(null)}>Cancel</button></div>
      </div>}
    </section>
    {message && <p className="alert" role="status">{message}</p>}
  </>
}
