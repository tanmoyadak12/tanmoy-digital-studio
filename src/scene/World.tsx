import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, useGLTF, Float } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { st, asset, reduced, lowEnd } from '../state'

const smooth = (x: number) => x * x * (3 - 2 * x)
const url = (f: string) => asset(`3d/${f}`)
;['portal.glb', 'planet.glb', 'city.glb'].forEach((f) => useGLTF.preload(url(f)))

type Spin = [string, 'x' | 'y' | 'z', number][]
function Model({ file, spin = [], ...props }: { file: string; spin?: Spin } & Record<string, any>) {
  const { scene } = useGLTF(url(file))
  const obj = useMemo(() => scene.clone(true), [scene])
  useFrame((_, dt) => { if (!reduced) spin.forEach(([n, ax, sp]) => { const o = obj.getObjectByName(n); if (o) o.rotation[ax] += dt * sp }) })
  return <primitive object={obj} {...props} />
}

function MainPortal() {
  const g = useRef<THREE.Group>(null)
  useFrame(() => g.current?.scale.setScalar(0.25 + 0.75 * smooth(Math.min(1, st.intro * 2.5))))
  return <group ref={g}><Model file="portal.glb" spin={[['OuterRing', 'z', 0.25], ['InnerRing', 'z', -0.7]]} /></group>
}

// Intro: fly from deep space through the portal. After: scroll drives travel through the universe.
function Rig() {
  useFrame(({ camera, pointer }, dt) => {
    const z = st.intro < 1 ? 45 - 57 * smooth(st.intro) : -12 - 78 * st.scroll
    const k = Math.min(1, dt * 3), px = reduced ? 0 : pointer.x * 2, py = reduced ? 0 : pointer.y * 1.2
    camera.position.x += (px - camera.position.x) * k
    camera.position.y += (py - camera.position.y) * k
    camera.position.z = z
    camera.lookAt(px * 0.3, py * 0.2, z - 20)
  })
  return null
}

export default function World() {
  return (
    <Canvas fallback={<div className="webgl-fallback">Your device could not start the 3D scene. You can still explore the studio content below.</div>} camera={{ fov: 60, near: 0.1, far: 400, position: [0, 0, 45] }} dpr={lowEnd ? [1, 1.25] : [1, 2]} gl={{ antialias: !lowEnd, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#02040c']} />
      <fog attach="fog" args={['#02040c', 40, 220]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1.6} color="#7cb0ff" />
      <pointLight position={[0, 0, 4]} color="#22d3ee" intensity={120} distance={70} />
      <Suspense fallback={null}>
        <Stars radius={150} depth={80} count={lowEnd ? 1500 : 6000} factor={5} fade speed={reduced ? 0 : 1} />
        <MainPortal />
        <Float speed={1} floatIntensity={1.5}><Model file="planet.glb" position={[7, 0, -38]} spin={[['Planet', 'y', 0.08], ['Atmosphere', 'y', 0.1], ['OrbitRing', 'z', 0.05]]} /></Float>
        <Float speed={1.2} floatIntensity={1.5}><Model file="city.glb" position={[-4, -2, -68]} scale={1.6} spin={[['EnergyRing', 'z', 0.2]]} /></Float>
        <group position={[0, 0, -100]} scale={0.7}><Model file="portal.glb" spin={[['OuterRing', 'z', -0.2], ['InnerRing', 'z', 0.5]]} /></group>
        <Rig />
      </Suspense>
      {!lowEnd && <EffectComposer><Bloom intensity={1.1} luminanceThreshold={0.2} mipmapBlur /></EffectComposer>}
    </Canvas>
  )
}
