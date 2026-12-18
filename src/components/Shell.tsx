import { Icon, Mark } from './Art'
import type { ReactNode } from 'react'
export function Shell({ page, children }: { page: string; children: ReactNode }) {
  const links = [['home','Reading desk','home'],['library','Library','book'],['insights','Insights','chart'],['backups','Backups','shield']]
  return <>
    <header className="topbar">
      <a className="brand" href="#/"><span className="brand-mark"><Mark/></span><span>The Reading Room</span></a>
      <nav aria-label="Main navigation">{links.map(([id,label,icon]) =>
        <a key={id} href={'#/' + (id === 'home' ? '' : id)} className={page === id || (page === 'review' && id === 'library') ? 'active' : ''}>
          <Icon name={icon} size={17}/><span>{label}</span>
        </a>)}</nav>
    </header>
    <main className="main">{children}</main>
    <footer className="footer"><span>THE READING ROOM</span><span>Private journal · Stored on this device</span></footer>
  </>
}
