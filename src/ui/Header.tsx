import { useRef, useState } from 'react'
import { asset } from '../state'

const links = [['about', 'About'], ['services', 'Services'], ['projects', 'Projects'], ['technology', 'Technology'], ['process', 'Process'], ['contact', 'Contact']]
export default function Header() {
  const [on, setOn] = useState(false), [menu, setMenu] = useState(false)
  const a = useRef<HTMLAudioElement>(null)
  const toggle = () => { const el = a.current!; if (on) el.pause(); else { el.volume = 0.5; el.play().catch(() => {}) } setOn(!on) }
  return (
    <header className="hdr">
      <a href="#universe" className="brand" aria-label="Tanmoy Digital Studio, back to top">TDS</a>
      <nav aria-label="Main" className={menu ? 'open' : ''}>
        {links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{l}</a>)}
      </nav>
      <button className="ghost" onClick={toggle} aria-pressed={on}>{on ? 'Sound on' : 'Sound off'}</button>
      <button className="ghost burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">Menu</button>
      <audio ref={a} src={asset('audio/ambient.wav')} loop preload="none" />
    </header>
  )
}
