import { bookById, collections, books, orderedCollections, featuredBook } from '../data/catalog'
import type { Review } from '../types/model'
import { Cover, Icon, Mark, Stars } from '../components/Art'
export function Desk({ reviews }: { reviews: Review[] }) {
  const complete = new Set(reviews.filter(r => r.status === 'completed').map(r => r.collectionId))
  const next = orderedCollections.find(c => !complete.has(c.id))
  const featured = next && featuredBook(next)
  const count = complete.size
  const percent = Math.round(count / collections.length * 100)
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span className="rule"/> PERSONAL JOURNAL</div><h1>Reading desk</h1></div>
      <span className="edition-label">VOL. 01 <span>✦</span> PRIVATE EDITION</span></div>
    <section className="feature">
      <div className="feature-copy">
        <div className="eyebrow gold"><span className="dot"/> {next ? 'UP NEXT IN YOUR JOURNAL' : 'JOURNAL COMPLETE'}</div>
        <h2>{next ? next.name : 'A shelf well reviewed'}</h2>
        {featured && <p className="feature-author">{featured.authors.join(' & ')} {next?.series && <span>· {featured.title}</span>}</p>}
        <p className="feature-description">{featured?.synopsis ?? (next ? 'A synopsis is not yet verified for this title.' : 'Every collection has a completed review. Revisit your journal or explore your insights.')}</p>
        {next ? <a className="primary" href={'#/review/' + next.id}>{reviews.some(r => r.collectionId === next.id) ? 'Resume reviewing' : 'Start reviewing'} <Icon name="arrow"/></a> :
          <a className="primary" href="#/library">Browse library <Icon name="arrow"/></a>}
        {next && <div className="feature-meta">{next.dateRead ? 'Read ' + new Date(next.dateRead + 'T12:00:00').toLocaleDateString(undefined,{ month:'short', day:'numeric', year:'numeric' }) : 'Reading date unavailable'} <span>·</span> {next.bookIds.length} {next.bookIds.length === 1 ? 'book' : 'books'}</div>}
      </div>
      <div className="feature-art" aria-hidden="true">
        <div className="art-halo"/><div className="art-lines"/>
        {featured ? <Cover book={featured} className="hero-cover"/> : <div className="large-mark"><Mark/></div>}
        <div className="art-caption"><span>THE READING ROOM</span><span>✦</span></div>
      </div>
    </section>
    <section className="progress-panel" aria-label="Journal progress">
      <div className="progress-intro"><div className="eyebrow">JOURNAL PROGRESS</div><strong>{percent}% <small>complete</small></strong>
        <div className="progress-track"><span style={{width: percent + '%'}}/></div></div>
      <div className="metric"><strong>{books.length}</strong><span>Books</span></div>
      <div className="metric"><strong>{collections.length}</strong><span>Collections</span></div>
      <div className="metric"><strong>{count}</strong><span>Reviewed</span></div>
      <div className="metric"><strong>{collections.length-count}</strong><span>Remaining</span></div>
    </section>
    <section className="desk-shelf">
      <div className="section-heading"><div><div className="eyebrow"><span className="rule"/> YOUR SHELVES</div><h2>Recently read</h2></div>
        <a className="text-link" href="#/library">Browse library <Icon name="arrow" size={16}/></a></div>
      <div className="shelf-grid">{orderedCollections.slice(0,4).map(c => {
        const b=bookById.get(c.bookIds[0])!; const r=reviews.find(v=>v.collectionId===c.id)
        return <a className="shelf-card" href={'#/review/'+c.id} key={c.id}><Cover book={b}/><div><h3>{c.name}</h3><p>{b.authors.join(', ')}</p>
          {r?.status === 'completed' ? <Stars value={r.overall}/> : <span className="status">{r ? 'Draft' : 'Unreviewed'}</span>}</div></a>
      })}</div>
    </section>
  </>
}
