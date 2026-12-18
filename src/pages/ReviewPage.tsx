import { useState } from 'react'
import { bookById, criticism, orderedCollections, featuredBook } from '../data/catalog'
import { agreements, dimensions, newReview, reflections, type Collection, type Review } from '../types/model'
import { Cover, Icon, Stars } from '../components/Art'
import { navigate } from '../services/navigation'
type Update = (c: Collection, change: (r: Review) => Review) => Promise<boolean>
export function ReviewPage({ collection: c, reviews, update }: { collection: Collection; reviews: Review[]; update: Update }) {
  const [volume,setVolume]=useState(() => Math.max(0, c.bookIds.indexOf(featuredBook(c).id)))
  const [tab,setTab]=useState<'ratings'|'reflections'|'criticism'>('ratings')
  const [notice,setNotice]=useState('')
  const r=reviews.find(x=>x.collectionId===c.id) ?? newReview(c)
  const b=bookById.get(c.bookIds[volume])!
  const questions=criticism.filter(q=>q.bookId===b.id)
  const change=(fn:(r:Review)=>Review)=>{setNotice(''); void update(c,fn)}
  async function finish() {
    if (!r.overall) { setNotice('Choose an overall star rating before completing this review.');setTab('ratings');return }
    const ok=await update(c,old=>({...old,status:'completed',completedAt:old.completedAt ?? new Date().toISOString()}))
    if (!ok) return
    const done=new Set(reviews.filter(x=>x.status==='completed').map(x=>x.collectionId));done.add(c.id)
    const index=orderedCollections.findIndex(x=>x.id===c.id)
    const next=[...orderedCollections.slice(index+1),...orderedCollections.slice(0,index)].find(x=>!done.has(x.id))
    navigate(next ? 'review/'+next.id : '')
  }
  return <>
    <a className="back-link" href="#/library"><Icon name="back" size={17}/> Library</a>
    <section className={'review-intro theme-' + (b.genres.includes('Horror') ? 'horror' : b.genres.includes('Science fiction') ? 'science' : b.genres.includes('Fantasy') ? 'fantasy' : 'literary')}>
      <div className="review-art"><Cover key={b.id} book={b}/></div>
      <div className="review-intro-copy">
        <div className="eyebrow gold"><span className="dot"/> {c.series ? 'SERIES COLLECTION' : 'BOOK JOURNAL'}</div>
        <h1>{c.name}</h1>
        {c.series && <h2 className="volume-title">{b.title}</h2>}
        <p className="feature-author">{b.authors.join(' & ')} {b.originalYear && <span>· {b.originalYear}</span>}</p>
        <p className="synopsis">{b.synopsis ?? 'A reliable synopsis has not yet been verified for this title.'}</p>
        <div className="tags">{b.genres.map(g=><span key={g}>{g}</span>)}{b.dateRead && <span>Read {b.dateRead}</span>}</div>
        {c.series && <label className="volume-select">Volume
          <select value={volume} onChange={e=>setVolume(Number(e.target.value))}>
            {c.bookIds.map((id,i)=><option value={i} key={id}>{bookById.get(id)?.title}</option>)}
          </select></label>}
        <details className="publication"><summary>Publication details</summary>
          <p>{b.publisher ?? 'Publisher unavailable'} {b.editionYear && ' · Edition ' + b.editionYear}</p>
          <p>ISBN-10 {b.isbn10 ?? '—'} · ISBN-13 {b.isbn13 ?? '—'}</p>
          <p>Research status · {b.researchStatus} · {b.criticismStatus}</p>
          {b.coverSource && <a href={b.coverSource} target="_blank" rel="noreferrer">Artwork source ↗</a>}
        </details>
        <div className="source-links">{b.sources.slice(0,3).map((url,i)=><a href={url} target="_blank" rel="noreferrer" key={url}>Source {i+1} ↗</a>)}
          {b.researchStatus==='partial' && <span>Research partially verified</span>}</div>
      </div>
    </section>
    <section className="journal-form">
      <div className="section-heading"><div><div className="eyebrow"><span className="rule"/> YOUR REVIEW</div><h2>Reading notes</h2></div>
        <span className="status">{r.status==='completed' ? 'Completed' : 'Draft'}</span></div>
      <div className="tabs" role="tablist" aria-label="Review sections">
        {(['ratings','reflections','criticism'] as const).map((t,i)=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?'selected':''} onClick={()=>setTab(t)}><small>0{i+1}</small> {t==='criticism'?'Critical perspectives':t[0].toUpperCase()+t.slice(1)}</button>)}
      </div>
      {tab==='ratings' && <div className="form-section">
        <div className="overall"><div><h3>Overall rating</h3><p>Your impression of {c.series?'the collection':'the book'}.</p></div>
          <Stars value={r.overall} label="Overall rating" onChange={n=>change(v=>({...v,overall:n}))}/></div>
        <h3 className="subheading">Rating breakdown</h3>
        {dimensions.filter(([k])=>k!=='world'||b.genres.some(g=>['Fantasy','Science fiction','Horror'].includes(g))).map(([k,label])=>
          <div className="rating-row" key={k}><span>{label}</span><Stars value={r.ratings[k]} label={label} onChange={n=>change(v=>({...v,ratings:{...v.ratings,[k]:n}}))}/></div>)}
        {c.series && <>
          <h3 className="subheading">Series perspective</h3>
          <div className="rating-row"><span>Quality across volumes</span><Stars value={r.seriesQuality} label="Series quality" onChange={n=>change(v=>({...v,seriesQuality:n}))}/></div>
          <div className="rating-row"><span>Ending & payoff</span><Stars value={r.seriesPayoff} label="Series payoff" onChange={n=>change(v=>({...v,seriesPayoff:n}))}/></div>
          <label className="field">Series notes<textarea value={r.seriesNotes} onChange={e=>change(v=>({...v,seriesNotes:e.target.value}))}/></label>
          <h3 className="subheading">Individual volumes</h3>
          {c.bookIds.map(id=><div className="volume-row" key={id}><div className="rating-row"><span>{bookById.get(id)?.title}</span>
            <Stars value={r.volumeRatings[id]} label={bookById.get(id)?.title+' rating'} onChange={n=>change(v=>({...v,volumeRatings:{...v.volumeRatings,[id]:n}}))}/></div>
            <input placeholder="Optional volume note" aria-label={'Notes for '+bookById.get(id)?.title} value={r.volumeNotes[id] ?? ''} onChange={e=>change(v=>({...v,volumeNotes:{...v.volumeNotes,[id]:e.target.value}}))}/></div>)}
        </>}
      </div>}
      {tab==='reflections' && <div className="form-section">
        {reflections.map(([k,label])=><label className="field" key={k}>{label}<textarea rows={k==='review'?6:3} value={r.reflections[k] ?? ''} onChange={e=>change(v=>({...v,reflections:{...v.reflections,[k]:e.target.value}}))}/></label>)}
        <fieldset><legend>Would you read it again?</legend><div className="choices">{(['yes','maybe','no'] as const).map(v=><button className={r.reread===v?'chosen':''} key={v} onClick={()=>change(old=>({...old,reread:v}))}>{v}</button>)}</div></fieldset>
      </div>}
      {tab==='criticism' && <div className="form-section">
        <p className="muted">Compare your experience with published assessments. Each perspective is attributed to its source.</p>
        {c.series && <p className="muted">Use the volume selector above to change the book.</p>}
        {!questions.length && <div className="empty">No sufficiently supported criticism is available for this book. You can record your own thoughts in Reflections.</div>}
        {questions.map(q=><div className="critique" key={q.id}><div className="eyebrow gold">{q.topic} · {q.classification}</div><p>{q.explanation}</p><h3>{q.question}</h3>
          <select aria-label={q.question} value={r.criticism[q.id]?.answer ?? ''} onChange={e=>change(v=>({...v,criticism:{...v.criticism,[q.id]:{answer:(e.target.value || null) as typeof agreements[number] | null,notes:v.criticism[q.id]?.notes ?? ''}}}))}>
            <option value="">Choose a response</option>{agreements.map(a=><option key={a} value={a}>{a}</option>)}
          </select>
          <label className="field">Your notes<textarea rows={2} value={r.criticism[q.id]?.notes ?? ''} onChange={e=>change(v=>({...v,criticism:{...v.criticism,[q.id]:{answer:v.criticism[q.id]?.answer ?? null,notes:e.target.value}}}))}/></label>
          <div className="source-links">{q.sources.map((s,i)=><a href={s} target="_blank" rel="noreferrer" key={s}>Assessment source {i+1} ↗</a>)}</div>
        </div>)}
      </div>}
      {notice && <p role="alert" className="alert">{notice}</p>}
      <div className="form-actions"><span className="muted">Changes save automatically on this device.</span>
        <button className="primary" onClick={()=>void finish()}>Complete & next <Icon name="arrow"/></button></div>
    </section>
  </>
}
