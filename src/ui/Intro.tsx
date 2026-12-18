import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useProgress } from '@react-three/drei'
import { st, reduced } from '../state'

export default function Intro({ onDone }: { onDone: () => void }) {
  const { progress } = useProgress()
  const [started, setStarted] = useState(false)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const finished = useRef(false)
  const finish = () => { if (finished.current) return; finished.current = true; st.intro = 1; document.body.classList.remove('lock'); onDone() }

  useEffect(() => { if (reduced) finish(); else document.body.classList.add('lock') }, [])
  useEffect(() => { // begin when assets are loaded, or after 9 s regardless
    if (progress >= 100) setStarted(true)
    const t = setTimeout(() => setStarted(true), 9000)
    return () => clearTimeout(t)
  }, [progress])
  useEffect(() => {
    if (!started || finished.current) return
    const t = gsap.timeline({ onComplete: finish })
    t.to('.loader', { opacity: 0, duration: 0.6, pointerEvents: 'none' })
      .to(st, { intro: 1, duration: 6.5, ease: 'none' }, 0.3)
      .fromTo('.logo-reveal', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out' }, 5)
      .to('.intro', { opacity: 0, duration: 1 }, '+=1.3')
    tl.current = t
    return () => { t.kill() }
  }, [started])
  const skip = () => (tl.current ? tl.current.progress(1) : finish())

  if (reduced) return null
  return (
    <div className="intro" role="dialog" aria-label="Studio introduction">
      <div className="loader"><p>Entering the universe</p><div className="bar"><i style={{ width: `${progress}%` }} /></div><span>{Math.round(progress)}%</span></div>
      <div className="logo-reveal" aria-hidden="true"><b>TANMOY</b><b>DIGITAL STUDIO</b><em>Creating Beyond Imagination.</em></div>
      <button className="skip" onClick={skip}>Skip intro</button>
    </div>
  )
}
