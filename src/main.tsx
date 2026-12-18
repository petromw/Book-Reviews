import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Shell } from './components/Shell'
import { Desk } from './pages/Desk'
import { Library } from './pages/Library'
import { ReviewPage } from './pages/ReviewPage'
import { Insights } from './pages/Insights'
import { Backups } from './pages/Backups'
import { collectionById } from './data/catalog'
import { route } from './services/navigation'
import { useJournal } from './services/useJournal'
import { exportBackup } from './services/backup'
import './styles/app.css'
function App() {
  const [path,setPath]=useState(route)
  const journal=useJournal()
  useEffect(()=>{
    const change=()=>{setPath(route());window.scrollTo({top:0})}
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  const page=path[0] ?? 'home'
  const collection=page==='review'?collectionById.get(path[1]):undefined
  return <Shell page={page}>
    {journal.error && <div className="alert" role="alert">{journal.error}
      {journal.ready && <button className="secondary" onClick={()=>exportBackup(journal.reviews)}>Export in-memory backup</button>}</div>}
    {journal.saving && <div className="save-indicator" role="status">Saving…</div>}
    {!journal.ready ? <div className="empty">{journal.error ? 'Journal storage is unavailable.' : 'Opening your journal…'}</div> :
      page==='home' ? <Desk reviews={journal.reviews}/> :
      page==='library' ? <Library reviews={journal.reviews}/> :
      page==='insights' ? <Insights reviews={journal.reviews}/> :
      page==='backups' ? <Backups reviews={journal.reviews} restore={journal.restore}/> :
      collection ? <ReviewPage key={collection.id} collection={collection} reviews={journal.reviews} update={journal.update}/> :
      <div className="empty"><h2>Collection not found</h2><a className="primary" href="#/library">Open library</a></div>}
  </Shell>
}
createRoot(document.getElementById('root')!).render(<App/>)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load',()=>{ navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).catch(()=>{ /* Browser may disallow offline storage. */ }) })
}
