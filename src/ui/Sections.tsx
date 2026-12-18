import { useState } from 'react'
import { studio, services, projects, tech, process } from '../data'

export default function Sections() {
  const [i, setI] = useState(0), s = services[i]
  return (
    <>
      <section id="universe" className="sec hero">
        <h1>Tanmoy <span>Digital Studio</span></h1>
        <p className="tag">{studio.tagline}</p>
        <p className="lead">An IT company from Hooghly, West Bengal building Android apps, software, websites and digital invitations.</p>
        <div className="cta"><a className="btn" href="#services">Explore Services</a><a className="btn alt" href="#contact">Start a Project</a></div>
        <p className="hint">Scroll to travel deeper. Move your mouse or drag on the screen to look around.</p>
      </section>

      <section id="about" className="sec"><div className="panel">
        <h2>About the Studio</h2>
        <p>{studio.name} is an IT company founded by {studio.founder}, with 2 years of experience in building digital products. Our philosophy is simple: <strong>Provide Better Service</strong>.</p>
        <p>We work from {studio.address}</p>
      </div></section>

      <section id="services" className="sec"><div className="panel wide">
        <h2>Our Services</h2>
        <div className="tabs" role="tablist" aria-label="Services">
          {services.map((x, n) => <button key={x.id} role="tab" aria-selected={n === i} className={n === i ? 'on' : ''} onClick={() => setI(n)}>{x.title}</button>)}
        </div>
        <div role="tabpanel" className="svc"><h3>{s.title}</h3><p>{s.text}</p>
          <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <a className="btn" href={`mailto:${studio.email}?subject=${encodeURIComponent(s.title + ' enquiry')}`}>Ask about this service</a></div>
      </div></section>

      <section id="projects" className="sec"><div className="panel">
        <h2>Featured Projects</h2>
        {projects.map((p) => (
          <article key={p.name} className="proj"><h3>{p.name}</h3><p>{p.text}</p>
            <ul className="chips">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
            {p.link ? <a className="btn" href={p.link} target="_blank" rel="noopener noreferrer">View Project</a> : <p className="note">A public link will be added when available.</p>}
          </article>))}
      </div></section>

      <section id="technology" className="sec"><div className="panel wide">
        <h2>Technology &amp; Expertise</h2>
        <ul className="orbit">{tech.map((t, n) => <li key={t} style={{ animationDelay: `${n * -0.45}s` }}>{t}</li>)}</ul>
      </div></section>

      <section id="process" className="sec"><div className="panel wide">
        <h2>Creative Process</h2>
        <ol className="steps">{process.map((p) => <li key={p.t}><h3>{p.t}</h3><p>{p.d}</p></li>)}</ol>
      </div></section>

      <section id="contact" className="sec"><div className="panel">
        <h2>Contact &amp; Collaboration</h2>
        <p>Tell us what you want to build.</p>
        <ul className="contact">
          <li><a className="btn" href={studio.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp {studio.phone}</a></li>
          <li><a className="btn alt" href={`mailto:${studio.email}`}>{studio.email}</a></li>
          <li><a className="btn alt" href={studio.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
          <li><a className="btn alt" href={studio.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
        </ul>
        <p className="note">{studio.address}</p>
        <footer>&copy; {new Date().getFullYear()} {studio.name}. Designed &amp; developed by {studio.founder}.</footer>
      </div></section>
    </>
  )
}
