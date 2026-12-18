import { lazy, Suspense, useEffect, useState } from 'react'
import { st } from './state'
import Intro from './ui/Intro'
import Header from './ui/Header'
import Sections from './ui/Sections'
const World = lazy(() => import('./scene/World'))

export default function App() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const f = () => { const h = document.documentElement.scrollHeight - window.innerHeight; st.scroll = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0 }
    f(); window.addEventListener('scroll', f, { passive: true }); window.addEventListener('resize', f)
    return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f) }
  }, [])
  return (
    <>
      <div className="world" aria-hidden="true"><Suspense fallback={null}><World /></Suspense></div>
      {!done && <Intro onDone={() => setDone(true)} />}
      <Header />
      <main><Sections /></main>
    </>
  )
}
