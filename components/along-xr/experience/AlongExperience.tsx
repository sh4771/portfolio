import { useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Color } from 'three'
// Along's type: Inter for everything, IBM Plex Mono for utility eyebrows
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './experience.css'
import { Pano, usePanoTextures } from './three/Pano'
import { Lolo } from './three/Lolo'
import { Cues } from './three/Cues'
import { Glasses } from './three/Glasses'
import { Director } from './three/Director'
import { HUD } from './ui/HUD'
import { useInput } from './input'
import { SCENES, dirOf } from './scenes'
import { useUI } from './store'

function Lights() {
  const scene = useUI((s) => s.ctx.scene)
  const L = SCENES[scene].light
  const sun = useMemo(() => dirOf(L.sunU, L.sunPy).multiplyScalar(10), [L])
  return (
    <>
      <hemisphereLight args={[new Color(L.sky), new Color(L.ground), 1.4 * L.intensity]} />
      <directionalLight position={sun} intensity={2.2 * L.intensity} color={L.sun} />
      <directionalLight position={[0, 1, 0]} intensity={0.4} color="#fff7e6" />
    </>
  )
}

function World() {
  const textures = usePanoTextures()
  const scene = useUI((s) => s.ctx.scene)
  return (
    <>
      <Pano scene={scene} textures={textures} />
      <Lights />
      <Cues />
      <Lolo />
      <Glasses />
      <Director />
    </>
  )
}

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

/** Mount at the site's /experience route: <AlongExperience /> fills its container. */
export default function AlongExperience() {
  const root = useRef<HTMLDivElement>(null)
  const reticle = useRef<HTMLDivElement>(null)
  const reduced = useUI((s) => s.reduced)
  const quiet = useUI((s) => s.quiet)
  const phase = useUI((s) => s.phase)
  useInput(root, reticle)
  const [gl] = useState(hasWebGL)
  return (
    <div ref={root} className={`along-xp ${reduced ? 'reduced' : ''} ${quiet ? 'quiet' : ''} phase-${phase}`}>
      {gl ? (
        <Canvas flat className="xp-canvas" camera={{ fov: 62, near: 0.01, far: 100, position: [0, 0, 0] }} dpr={[1, 2]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <World />
        </Canvas>
      ) : (
        <div className="no-gl">This simulation needs WebGL, which isn’t available in this browser. Try a recent Chrome, Safari or Firefox with hardware acceleration on.</div>
      )}
      <div className="lens-vignette" aria-hidden />
      <HUD />
      <div ref={reticle} className="reticle" aria-hidden><span /></div>
    </div>
  )
}
