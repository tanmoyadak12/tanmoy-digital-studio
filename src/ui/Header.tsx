import { useRef, useState } from 'react'
import { asset } from '../state'

const links = [['about', 'About'], ['services', 'Services'], ['projects', 'Projects'], ['technology', 'Technology'], ['process', 'Process'], ['contact', 'Contact']]
export default function Header() {
  const [on, setOn] = useState(false)
  const [menu, setMenu] = useState(false)
  const a = useRef<HTMLAudioElement>(null)
  const toggle = () => {
    const el = a.current
    if (!el) return
    if (on) el.pause()
    else { el.volume = 0.32; el.play().catch(() => setOn(false)) }
    setOn(!on)
  }
  return (
    <header className="hdr">
      <a href="#universe" className="brand" aria-label="Tanmoy Digital Studio, back to top">
        <span className="brand-mark">T<span>.</span></span>
        <span className="brand-copy"><strong>TANMOY</strong><small>DIGITAL STUDIO</small></span>
      </a>
      <nav aria-label="Main navigation" className={menu ? 'open' : ''}>
        {links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}
      </nav>
      <div className="hdr-actions">
        <button className="ghost sound" onClick={toggle} aria-pressed={on} aria-label={on ? 'Turn ambient sound off' : 'Turn ambient sound on'}>
          <span className={`sound-dot ${on ? 'active' : ''}`} />{on ? 'Sound on' : 'Sound off'}
        </button>
        <button className="ghost burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'}>
          <span /> <span />
        </button>
      </div>
      <audio ref={a} src={asset('audio/ambient.wav')} loop preload="none" />
    </header>
  )
}
