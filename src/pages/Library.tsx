import { useMemo, useState } from 'react'
import { bookById, orderedCollections } from '../data/catalog'
import type { Review } from '../types/model'
import { Cover, Icon, Stars } from '../components/Art'
export function Library({ reviews }: { reviews: Review[] }) {
  const [query,setQuery]=useState('')
  const [kind,setKind]=useState('all')
  const [status,setStatus]=useState('all')
  const reviewMap=new Map(reviews.map(r=>[r.collectionId,r]))
  const list=useMemo(()=>orderedCollections.filter(c=>{
    const text=[c.name,...c.bookIds.flatMap(id=>{const b=bookById.get(id)!;return [b.title,...b.authors]})].join(' ').toLowerCase()
    const r=reviewMap.get(c.id)
    return text.includes(query.trim().toLowerCase()) && (kind==='all'||(kind==='series')===c.series) &&
      (status==='all'||(status==='reviewed' ? r?.status==='completed' : status==='draft' ? r?.status==='draft' : r?.status!=='completed'))
  }),[query,kind,status,reviews])
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span className="rule"/> THE COLLECTION</div><h1>Library</h1></div></div>
    <div className="filters"><label className="search-field"><Icon name="search"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles or authors" aria-label="Search titles or authors"/></label>
      <select value={kind} onChange={e=>setKind(e.target.value)} aria-label="Collection type"><option value="all">All collections</option><option value="series">Series</option><option value="standalone">Standalone</option></select>
      <select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Review status"><option value="all">All statuses</option><option value="unreviewed">Unreviewed</option><option value="draft">Drafts</option><option value="reviewed">Reviewed</option></select>
    </div>
    <p className="muted">{list.length} collections</p>
    <div className="library-grid">{list.map(c=>{
      const b=bookById.get(c.bookIds[0])!;const r=reviewMap.get(c.id)
      return <a className="library-card" href={'#/review/'+c.id} key={c.id}><Cover book={b}/><div className="library-card-copy">
        <span className="eyebrow">{c.series ? c.bookIds.length + ' VOLUMES' : b.genres[0]}</span><h2>{c.name}</h2><p>{b.authors.join(', ')}</p>
        {r?.status==='completed' ? <Stars value={r.overall}/> : <span className="status">{r ? 'Draft' : 'Unreviewed'}</span>}
      </div></a>
    })}</div>
    {!list.length && <div className="empty">No collections match these filters.</div>}
  </>
}
