import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, useGLTF, Float } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { st, asset, reduced, lowEnd } from '../state'

const smooth = (x: number) => x * x * (3 - 2 * x)
const url = (f: string) => asset(`3d/${f}`)
;['portal.glb', 'planet.glb'].forEach((f) => useGLTF.preload(url(f)))

type Spin = [string, 'x' | 'y' | 'z', number][]
function Model({ file, spin = [], ...props }: { file: string; spin?: Spin } & Record<string, any>) {
  const { scene } = useGLTF(url(file))
  const obj = useMemo(() => scene.clone(true), [scene])
  useFrame((_, dt) => {
    if (!reduced) spin.forEach(([n, ax, sp]) => {
      const o = obj.getObjectByName(n)
      if (o) o.rotation[ax] += dt * sp
    })
  })
  return <primitive object={obj} {...props} />
}

function MainPortal() {
  const g = useRef<THREE.Group>(null)
  useFrame(() => g.current?.scale.setScalar(0.25 + 0.75 * smooth(Math.min(1, st.intro * 2.5))))
  return (
    <group ref={g}>
      <Model file="portal.glb" spin={[['OuterRing', 'z', 0.18], ['InnerRing', 'z', -0.42]]} />
      <mesh position={[0, 0, -0.08]}>
        <circleGeometry args={[4.2, 72]} />
        <meshBasicMaterial color="#087eaa" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <pointLight color="#22d3ee" intensity={lowEnd ? 35 : 65} distance={24} />
    </group>
  )
}

function Skyline() {
  const buildings = useMemo(() => {
    const out: { x: number; z: number; w: number; h: number; d: number; seed: number; core: boolean }[] = []
    let seed = 17
    const random = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
    for (let x = -5; x <= 5; x++) {
      for (let z = -4; z <= 4; z++) {
        if (Math.abs(x) < 1 && Math.abs(z) < 1) continue
        if (random() < 0.18) continue
        const core = Math.abs(x) <= 1 && Math.abs(z) <= 1
        const h = core ? 5.8 + random() * 2.4 : 1.2 + random() * 3.2
        out.push({ x: x * 1.18, z: z * 1.05, w: 0.62 + random() * 0.22, h, d: 0.62 + random() * 0.22, seed: random(), core })
      }
    }
    out.push({ x: 0, z: 0, w: 0.72, h: 10.5, d: 0.72, seed: 0.8, core: true })
    return out
  }, [])
  const group = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (group.current && !reduced) group.current.rotation.y += dt * 0.025 })
  return (
    <group ref={group} position={[0, -1.4, -62]}>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[8.4, 9.2, 0.55, 64]} />
        <meshStandardMaterial color="#07172b" metalness={0.82} roughness={0.28} emissive="#062d55" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, -0.065, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8.5, 0.055, 8, 100]} />
        <meshBasicMaterial color="#24d9f2" />
      </mesh>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 0.05, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.core ? '#123d69' : '#0a2342'} metalness={0.72} roughness={0.32} emissive={b.core ? '#07558a' : '#031d3d'} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, b.h / 2 + 0.015, 0]}>
            <boxGeometry args={[b.w * 0.82, 0.045, b.d * 0.82]} />
            <meshBasicMaterial color={b.core ? '#71f3ff' : '#238acb'} />
          </mesh>
          {Array.from({ length: Math.max(1, Math.floor(b.h / 0.72)) }, (_, n) => (
            <mesh key={n} position={[0, -b.h / 2 + 0.35 + n * 0.72, b.d / 2 + 0.012]}>
              <planeGeometry args={[b.w * 0.62, 0.035]} />
              <meshBasicMaterial color={b.seed > 0.52 ? '#3de4ef' : '#397dff'} transparent opacity={0.72} />
            </mesh>
          ))}
          {b.core && <mesh position={[0, b.h / 2 + 0.65, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
            <meshBasicMaterial color="#70f7ff" />
          </mesh>}
        </group>
      ))}
      <pointLight position={[0, 5, 1]} color="#147fff" intensity={lowEnd ? 18 : 35} distance={28} />
    </group>
  )
}

function Planet() {
  return (
    <group position={[7.2, 1.3, -36]}>
      <Float speed={0.55} floatIntensity={0.5}>
        <Model file="planet.glb" scale={0.9} spin={ [['Planet', 'y', 0.035], ['Atmosphere', 'y', 0.045], ['OrbitRing', 'z', 0.025], ['Moon', 'y', 0.12]] } />
      </Float>
      <pointLight color="#278cff" intensity={lowEnd ? 8 : 18} distance={18} />
    </group>
  )
}

function Rig() {
  useFrame(({ camera, pointer }, dt) => {
    const progress = smooth(Math.min(1, Math.max(0, st.scroll)))
    const z = st.intro < 1 ? 45 - 57 * smooth(st.intro) : -12 - 78 * progress
    const k = Math.min(1, dt * 2.2)
    const px = reduced || lowEnd ? 0 : pointer.x * 1.15
    const py = reduced || lowEnd ? 0 : pointer.y * 0.65
    camera.position.x += (px - camera.position.x) * k
    camera.position.y += (py - camera.position.y) * k
    camera.position.z += (z - camera.position.z) * Math.min(1, dt * 4.5)
    camera.lookAt(px * 0.22, py * 0.18, camera.position.z - 19)
  })
  return null
}

function Scene() {
  return (
    <>
      <color attach="background" args={['#02040c']} />
      <fog attach="fog" args={['#02040c', 48, 190]} />
      <ambientLight intensity={0.48} />
      <directionalLight position={[8, 12, 8]} intensity={1.35} color="#9dc9ff" />
      <pointLight position={[0, 0, 5]} color="#22d3ee" intensity={lowEnd ? 24 : 48} distance={55} />
      <Suspense fallback={null}>
        <Stars radius={145} depth={90} count={lowEnd ? 950 : 4200} factor={4.2} fade speed={reduced ? 0 : 0.45} />
        <MainPortal />
        <Planet />
        <Skyline />
        <group position={[0, 0, -101]} scale={0.62}>
          <Model file="portal.glb" spin={[['OuterRing', 'z', -0.13], ['InnerRing', 'z', 0.3]]} />
        </group>
        <Rig />
      </Suspense>
    </>
  )
}

export default function World() {
  return (
    <Canvas
      fallback={<div className="webgl-fallback">Your device could not start the 3D scene. You can still explore the studio content below.</div>}
      camera={{ fov: 58, near: 0.1, far: 320, position: [0, 0, 45] }}
      dpr={lowEnd ? 1 : [1, 1.5]}
      gl={{ antialias: !lowEnd, alpha: false, powerPreference: 'high-performance' }}
      performance={{ min: 0.55 }}
    >
      <Scene />
      {!lowEnd && !reduced && <EffectComposer multisampling={0}><Bloom intensity={0.7} luminanceThreshold={0.3} mipmapBlur /></EffectComposer>}
    </Canvas>
  )
}
