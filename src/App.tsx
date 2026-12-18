import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as Icons from 'lucide-react'
import { Menu, X, Mail, Phone, MessageCircle, Facebook, Instagram, MapPin, ArrowUpRight } from 'lucide-react'
import Scene from './Scene'
import { CO, SERVICES, PROJECTS, SKILLS } from './data'
gsap.registerPlugin(ScrollTrigger)

const NAV = ['home', 'about', 'services', 'projects', 'experience', 'contact']
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Logo({ size = 36 }: { size?: number }) {
  return (<span className="logo"><svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0d1226" stroke="#C9A45C" strokeOpacity=".5"/><path d="M14 18h36v8H36v22h-8V26H14z" fill="#E9E3D3"/><path d="M36 48l14-14v14z" fill="#C9A45C"/></svg><b>Tanmoy<i>Digital Studio</i></b></span>)
}

function Magnetic({ children, href, cls = 'btn', ...p }: { children: ReactNode; href: string; cls?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null)
  const mv = (e: React.PointerEvent) => {
    if (reduce() || e.pointerType !== 'mouse') return
    const b = ref.current!.getBoundingClientRect()
    gsap.to(ref.current, { x: (e.clientX - b.left - b.width / 2) * 0.25, y: (e.clientY - b.top - b.height / 2) * 0.25, duration: 0.3 })
  }
  return <a ref={ref} href={href} className={cls} onPointerMove={mv} onPointerLeave={() => gsap.to(ref.current, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,.4)' })} {...p}>{children}</a>
}

function Intro({ done }: { done: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: done })
      if (reduce()) { tl.to(ref.current, { opacity: 0, duration: 0.3 }); return }
      tl.from('.intro .logo svg', { scale: 0.4, rotate: -30, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' })
        .from('.intro .logo b', { y: 30, opacity: 0, duration: 0.7 }, '-=0.4')
        .to('.intro .bar span', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, '-=0.5')
        .to('.intro', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.15')
    }, ref)
    return () => ctx.revert()
  }, [])
  return <div ref={ref} className="intro" role="status" aria-label="Loading"><Logo size={72} /><div className="bar"><span /></div></div>
}

function Nav() {
  const [open, setOpen] = useState(false), [act, setAct] = useState('home')
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    NAV.forEach(id => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (<header className="nav"><a href="#home" aria-label="Home"><Logo /></a>
    <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'open' : ''} aria-label="Primary">{NAV.map(id => <a key={id} href={`#${id}`} className={act === id ? 'on' : ''} onClick={() => setOpen(false)}>{id}</a>)}</nav></header>)
}

function Service({ s }: { s: (typeof SERVICES)[number] }) {
  const [open, setOpen] = useState(false)
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[s.icon]
  return (<article className="card svc" data-reveal onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - b.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - b.top}px`) }}>
    <Icon size={34} strokeWidth={1.4} /><h3>{s.t}</h3><p>{s.d}</p>
    {open && <p className="more">{s.more}</p>}
    <button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Show less' : 'Learn more'}</button></article>)
}

function Contact() {
  const [st, setSt] = useState<{ k: 'idle' | 'err' | 'ok' | 'busy'; m: string }>({ k: 'idle', m: '' })
  const [er, setEr] = useState<Record<string, string>>({})
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '').trim(), x: Record<string, string> = {}
    if (v('name').length < 2) x.name = 'Enter your name.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) x.email = 'Enter a valid email address.'
    if (v('message').length < 10) x.message = 'Write at least 10 characters.'
    setEr(x); if (Object.keys(x).length) { setSt({ k: 'err', m: 'Fix the highlighted fields.' }); return }
    if (!endpoint) { // No backend configured: hand off to the visitor's own email app instead of faking a send.
      location.href = `mailto:${CO.email}?subject=${encodeURIComponent('Enquiry from ' + v('name'))}&body=${encodeURIComponent(v('message') + '\n\n' + v('name') + ' <' + v('email') + '>')}`
      setSt({ k: 'ok', m: 'Your email app should open with the message ready. Press send there to deliver it.' }); return
    }
    setSt({ k: 'busy', m: 'Sending…' })
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: f })
      if (!r.ok) throw new Error(); e.currentTarget.reset(); setSt({ k: 'ok', m: 'Message sent. We will reply by email.' })
    } catch { setSt({ k: 'err', m: `Sending failed. Email ${CO.email} directly.` }) }
  }
  const fld = (n: string, l: string, t = 'text') => (<label>{l}{t === 'area' ? <textarea name={n} rows={5} aria-invalid={!!er[n]} /> : <input name={n} type={t} aria-invalid={!!er[n]} autoComplete={n} />}{er[n] && <small role="alert">{er[n]}</small>}</label>)
  return (<form onSubmit={submit} noValidate className="card form" data-reveal>{fld('name', 'Your name')}{fld('email', 'Email address', 'email')}{fld('message', 'How can we help?', 'area')}
    <button className="btn" disabled={st.k === 'busy'}>Send message</button><p className={`st ${st.k}`} aria-live="polite">{st.m}</p></form>)
}

export default function App() {
  const [ready, setReady] = useState(false), root = useRef<HTMLDivElement>(null)
  const photo = `${import.meta.env.BASE_URL}tanmoy.png`
  const [noPhoto, setNoPhoto] = useState(false)
  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      if (reduce()) return
      gsap.from('.hero h1 span', { yPercent: 110, stagger: 0.12, duration: 1, ease: 'power4.out' })
      gsap.from('.hero .fade', { opacity: 0, y: 20, stagger: 0.12, delay: 0.5, duration: 0.8 })
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))
      gsap.utils.toArray<HTMLElement>('.photo img, .photo .ph').forEach(el => gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }))
      gsap.utils.toArray<HTMLElement>('.chip').forEach(el => gsap.from(el, { '--w': '0%', duration: 1, scrollTrigger: { trigger: el, start: 'top 92%' } }))
      const c = { v: 0 }, n = document.querySelector('.count'); n && gsap.to(c, { v: 2, duration: 1.4, snap: { v: 1 }, scrollTrigger: { trigger: n, start: 'top 90%' }, onUpdate: () => { n.textContent = String(c.v) } })
    }, root)
    return () => ctx.revert()
  }, [ready])
  return (<div ref={root}>{!ready && <Intro done={() => setReady(true)} />}
    <a className="skip" href="#about">Skip to content</a><Nav />
    <main>
      <section id="home" className="hero"><Scene />
        <div className="wrap"><p className="fade tag">IT company · Hooghly, West Bengal</p>
          <h1><span>Software built</span><span>with care.</span></h1>
          <p className="fade lead">{CO.name} designs Android apps, custom software, websites and digital invitations. Our promise is simple: better service.</p>
          <div className="fade row"><Magnetic href="#services">Explore services</Magnetic><Magnetic href="#projects" cls="btn ghost">View projects</Magnetic></div>
          <p className="fade by">Founded and led by {CO.founder}</p></div></section>

      <section id="about" className="wrap sec"><h2 data-reveal>A small studio that answers its phone.</h2>
        <div className="cols"><p data-reveal>{CO.name} is an IT company based in Kanakpur, Balipur. We work directly with each client, from first sketch to the final release, so the people who plan your project are the people who build it.</p>
          <p data-reveal>We combine careful engineering with a designer’s eye: interfaces that feel considered, software that is organised well enough to maintain, and a steady commitment to better service.</p></div>
        <div className="founder card" data-reveal><div className="photo">{noPhoto ? <div className="ph">Add tanmoy.png to the public folder</div> : <img src={photo} alt={`${CO.founder}, founder`} loading="lazy" onError={() => setNoPhoto(true)} />}</div>
          <div><h3>{CO.founder}</h3><p className="role">Founder, Android and web developer</p><p>Tanmoy builds Android apps with Kotlin and Jetpack Compose, backed by Firebase, and designs the web experiences around them. He started this studio to give clients the attention that larger agencies rarely can.</p><p><b className="count">0</b> years of professional experience.</p></div></div></section>

      <section id="services" className="wrap sec"><h2 data-reveal>What we build</h2><div className="grid">{SERVICES.map(s => <Service key={s.id} s={s} />)}</div></section>

      <section id="projects" className="wrap sec"><h2 data-reveal>Projects</h2><div className="grid two">{PROJECTS.map(p => (<article key={p.t} className={`card proj ${p.real ? '' : 'ghost'}`} data-reveal><span className="cat">{p.cat}</span><h3>{p.t}</h3><p>{p.d}</p>{'website' in p && p.website && <div className="project-links"><a className="btn" href={p.website} target="_blank" rel="noopener noreferrer">Visit official website <ArrowUpRight size={16}/></a><a className="btn ghost" href={p.members} target="_blank" rel="noopener noreferrer">View members page <ArrowUpRight size={16}/></a><span className="project-note">Android application · Completed project showcase</span></div>}{!p.real && <em>Placeholder, not a completed project</em>}</article>))}</div></section>

      <section id="experience" className="wrap sec"><h2 data-reveal>Experience and skills</h2>
        <p data-reveal className="lead">Two years of hands-on work across mobile, web and databases.</p>
        <ul className="chips">{SKILLS.map(s => <li key={s} className="chip">{s}</li>)}</ul>
        <h3 data-reveal style={{ marginTop: '3rem' }}>Why clients choose us</h3>
        <div className="grid">{[['Quality first', 'Code that is tested and organised before it ships.'], ['Creative solutions', 'Design that fits your story, not a template.'], ['Professional approach', 'Clear scope, honest timelines, regular updates.'], ['Easy to use', 'Interfaces that make sense on the first tap.'], ['Better service', 'Direct contact with the person doing the work.']].map(([t, d]) => <div key={t} className="card" data-reveal><h3>{t}</h3><p>{d}</p></div>)}</div></section>

      <section id="contact" className="wrap sec"><h2 data-reveal>Start a conversation</h2>
        <div className="cols"><div data-reveal className="links">
          <a href={`mailto:${CO.email}`}><Mail />{CO.email}</a><a href={`tel:${CO.tel}`}><Phone />{CO.phone}</a>
          <a href={CO.wa} target="_blank" rel="noopener noreferrer"><MessageCircle />WhatsApp chat</a>
          <a href={CO.fb} target="_blank" rel="noopener noreferrer"><Facebook />Facebook</a>
          <a href={CO.ig} target="_blank" rel="noopener noreferrer"><Instagram />Instagram</a>
          <p><MapPin />{CO.address}</p></div><Contact /></div></section></main>

    <footer><div className="wrap foot"><div><Logo /><p>Better service, built with care.</p></div>
      <nav aria-label="Footer">{NAV.map(id => <a key={id} href={`#${id}`}>{id}</a>)}</nav>
      <ul>{SERVICES.map(s => <li key={s.id}>{s.t}</li>)}</ul>
      <div className="soc"><a href={CO.fb} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Facebook /></a><a href={CO.ig} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Instagram /></a><a href={CO.wa} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer"><ArrowUpRight /></a></div></div>
      <p className="copy">© {new Date().getFullYear()} {CO.name}. All rights reserved.</p></footer></div>)
}
