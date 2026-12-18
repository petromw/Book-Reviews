import { useState } from 'react'
import { coverUrl } from '../data/catalog'
import type { Book } from '../types/model'
export function Mark() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" className="mark"><path d="M6 11c7-2 13-1 18 3 5-4 11-5 18-3v25c-7-2-13-1-18 3-5-4-11-5-18-3zM24 14v25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M11 17c4 0 7 1 10 3m-10 3c4 0 7 1 10 3m6-6c3-2 6-3 10-3m-10 9c3-2 6-3 10-3" fill="none" stroke="currentColor" strokeWidth="1.4"/></svg>
}
export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const paths: Record<string,string> = {
    arrow: 'M4 12h15m-6-6 6 6-6 6', back: 'M20 12H5m6-6-6 6 6 6',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm5-1 5 5',
    download: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
    check: 'm4 12 5 5L20 6', book: 'M4 5c3-1 6 0 8 2 2-2 5-3 8-2v14c-3-1-6 0-8 2-2-2-5-3-8-2zM12 7v14',
    chart: 'M4 20h16M7 17v-5m5 5V5m5 12V9', home: 'm3 11 9-8 9 8M6 10v10h12V10',
    shield: 'M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z',
    upload: 'M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4'
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || ''}/></svg>
}
export function Cover({ book, className = '' }: { book: Book; className?: string }) {
  const [failed, setFailed] = useState(false)
  const url = coverUrl(book)
  return <div className={'cover ' + className}>
    {url && !failed ? <img src={url} alt={'Cover of ' + book.title} onError={() => setFailed(true)} /> :
      <div className="cover-fallback"><Mark/><span>{book.title}</span><small>{book.authors.join(' · ')}</small></div>}
  </div>
}
export function Stars({ value, onChange, label = 'Rating' }: { value: number | null | undefined; onChange?: (n: number) => void; label?: string }) {
  return <div className={'stars ' + (onChange ? 'interactive' : '')} role={onChange ? 'group' : 'img'} aria-label={onChange ? label : (value ?? 0) + ' out of 5 stars'}>
    {[1,2,3,4,5].map(n => onChange ?
      <button key={n} type="button" aria-label={label + ': ' + n + ' stars'} aria-pressed={value === n} className={n <= (value ?? 0) ? 'lit' : ''} onClick={() => onChange(n)}>★</button> :
      <span key={n} className={n <= (value ?? 0) ? 'lit' : ''}>★</span>)}
  </div>
}
