import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Particle field + faceted glass-wire core. Skipped under reduced motion; lighter on phones.
export default function Scene() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const small = innerWidth < 768
    const r = new THREE.WebGLRenderer({ antialias: !small, alpha: true })
    r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2))
    el.appendChild(r.domElement)
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    cam.position.z = 7
    const n = small ? 500 : 1400, pos = new Float32Array(n * 3)
    for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * 24
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xc9a45c, size: 0.025, transparent: true, opacity: 0.7 }))
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), new THREE.MeshBasicMaterial({ color: 0x5ec8e5, wireframe: true, transparent: true, opacity: 0.35 }))
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshBasicMaterial({ color: 0xe9e3d3, wireframe: true }))
    core.position.x = small ? 0 : 2.6
    inner.position.copy(core.position)
    scene.add(pts, core, inner)
    const m = { x: 0, y: 0 }
    const move = (e: PointerEvent) => { m.x = e.clientX / innerWidth - 0.5; m.y = e.clientY / innerHeight - 0.5 }
    const size = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
    size(); addEventListener('resize', size); addEventListener('pointermove', move)
    let raf = 0, vis = true
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting }); io.observe(el)
    const loop = () => {
      raf = requestAnimationFrame(loop); if (!vis) return
      core.rotation.x += 0.0025; core.rotation.y += 0.004; inner.rotation.y -= 0.007; inner.rotation.x += 0.003
      pts.rotation.y += 0.0004
      cam.position.x += (m.x * 1.2 - cam.position.x) * 0.04; cam.position.y += (-m.y * 0.8 - cam.position.y) * 0.04
      cam.lookAt(0, 0, 0); r.render(scene, cam)
    }
    loop()
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', move); r.dispose(); pg.dispose(); el.removeChild(r.domElement) }
  }, [])
  return <div ref={ref} className="scene" aria-hidden="true" />
}
