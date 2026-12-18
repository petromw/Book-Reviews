import { bookById, collectionById, criticism } from '../data/catalog'
import { dimensions, type Review } from '../types/model'
import { Stars } from '../components/Art'
export function Insights({ reviews }: { reviews: Review[] }) {
  const done=reviews.filter(r=>r.status==='completed' && collectionById.has(r.collectionId))
  const average=done.length ? (done.reduce((a,r)=>a+(r.overall ?? 0),0)/done.length).toFixed(1) : '—'
  const ranked=[...done].sort((a,b)=>(b.overall ?? 0)-(a.overall ?? 0))
  const counts=[1,2,3,4,5].map(n=>done.filter(r=>r.overall===n).length)
  const topics=new Map<string,{agree:number;disagree:number}>()
  for (const r of done) for (const q of criticism.filter(q=>r.bookIds.includes(q.bookId))) {
    const a=r.criticism[q.id]?.answer
    if (!a) continue
    const item=topics.get(q.topic) ?? {agree:0,disagree:0}
    if (a.includes('agree')&&!a.includes('disagree')) item.agree++
    else if (a.includes('disagree')) item.disagree++
    topics.set(q.topic,item)
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span className="rule"/> YOUR PATTERNS</div><h1>Insights</h1></div></div>
    {!done.length ? <div className="empty"><h2>Your insights will take shape here</h2><p>Complete a review to begin tracking your reading patterns.</p><a className="primary" href="#/">Reading desk</a></div> : <>
      <div className="insight-summary"><div className="metric"><strong>{average}</strong><span>Average overall</span></div><div className="metric"><strong>{done.length}</strong><span>Completed collections</span></div>
        <div className="metric"><strong>{done.filter(r=>r.reread==='yes').length}</strong><span>Would reread</span></div></div>
      <div className="insight-grid"><section className="panel"><h2>Rating distribution</h2>
        {counts.map((n,i)=><div className="bar-row" key={i}><span>{i+1} ★</span><div className="progress-track"><span style={{width:(n/Math.max(...counts,1)*100)+'%'}}/></div><b>{n}</b></div>)}
      </section><section className="panel"><h2>Rating dimensions</h2>
        {dimensions.map(([k,label])=>{const vals=done.flatMap(r=>r.ratings[k]?[r.ratings[k]!]:[]);return vals.length ? <div className="rating-row" key={k}><span>{label}</span><b>{(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)} / 5</b></div>:null})}
        {!done.some(r=>Object.keys(r.ratings).length) && <p className="muted">No structured ratings yet.</p>}
      </section></div>
      <div className="insight-grid">{[['Highest rated',ranked.slice(0,5)],['Lowest rated',[...ranked].reverse().slice(0,5)]].map(([label,items])=>
        <section className="panel" key={String(label)}><h2>{String(label)}</h2>{(items as Review[]).map(r=><a className="rating-row" href={'#/review/'+r.collectionId} key={r.collectionId}><span>{collectionById.get(r.collectionId)?.name}</span><Stars value={r.overall}/></a>)}</section>)}</div>
      {done.filter(r=>collectionById.get(r.collectionId)?.series).length>0 && <section className="panel"><h2>Series ratings</h2>{ranked.filter(r=>collectionById.get(r.collectionId)?.series).map(r=><a className="rating-row" href={'#/review/'+r.collectionId} key={r.collectionId}><span>{collectionById.get(r.collectionId)?.name}</span><Stars value={r.overall}/></a>)}</section>}
      {topics.size>0 && <section className="panel"><h2>Critical perspectives</h2>{[...topics].sort((a,b)=>(b[1].agree+b[1].disagree)-(a[1].agree+a[1].disagree)).map(([t,n])=><div className="rating-row" key={t}><span>{t}</span><span className="muted">{n.agree} agree · {n.disagree} disagree</span></div>)}</section>}
      <section className="panel"><h2>Would recommend</h2>{ranked.filter(r=>(r.ratings.recommendation ?? 0)>=4).map(r=><p key={r.collectionId}><a className="text-link" href={'#/review/'+r.collectionId}>{collectionById.get(r.collectionId)?.name ?? bookById.get(r.bookIds[0])?.title}</a></p>)}
        {!ranked.some(r=>(r.ratings.recommendation ?? 0)>=4)&&<p className="muted">No recommendation ratings of four or five yet.</p>}</section>
    </>}
  </>
}
