import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Group, Quaternion, Vector3, type Object3D } from 'three'
import { rig, useUI } from '../store'

// The GLB ships base64-wrapped in JSON so any static host serves it; the site can use the raw .glb instead.
const URL = `${'/along-xr/'}models/along-xr.glb.json`
let cached: Promise<Object3D> | null = null
function loadModel() {
  cached ??= fetch(URL).then((r) => r.json()).then((j) => {
    const bin = Uint8Array.from(atob(j.data), (c) => c.charCodeAt(0))
    return new Promise<Object3D>((res, rej) => new GLTFLoader().parse(bin.buffer, '', (g) => res(g.scene), rej))
  })
  return cached
}

/** Activation: the Along XR hardware model floats in, turns, and is "put on". */
function GlassesModel({ scene }: { scene: Object3D }) {
  const { camera } = useThree()
  const reduced = useUI((s) => s.reduced)
  const g = useRef<Group>(null!)
  const model = useMemo(() => scene.clone(true), [scene])
  const tmp = useMemo(() => ({ f: new Vector3(), q: new Quaternion(), up: new Vector3(0, 1, 0) }), [])
  useFrame(() => {
    const t = rig.introT
    const T = reduced ? 1.6 : 2.9
    const k = Math.min(1, t / T)
    const e = k * k * (3 - 2 * k)
    const visible = t < T && t >= 0
    g.current.visible = visible
    if (!visible) return
    const dist = reduced ? 0.34 : 0.44 - e * 0.42
    tmp.f.set(0, -0.012 * (1 - e), -dist).applyQuaternion(camera.quaternion)
    g.current.position.copy(camera.position).add(tmp.f)
    g.current.quaternion.copy(camera.quaternion)
    const turn = reduced ? 0 : 0.5 * (1 - e) * (1 - e) + Math.sin(t * 1.3) * 0.04 * (1 - e)
    tmp.q.setFromAxisAngle(tmp.up, turn)
    g.current.quaternion.multiply(tmp.q)
    const s = reduced ? 1 - k * 0.2 : 1
    g.current.scale.setScalar(s)
  })
  return (
    <group ref={g}>
      <primitive object={model} />
    </group>
  )
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export function Glasses() {
  const phase = useUI((s) => s.phase)
  const [scene, setScene] = useState<Object3D | null>(null)
  useEffect(() => { loadModel().then(setScene).catch(() => setScene(null)) }, [])
  if (!scene || (phase !== 'activating' && phase !== 'tutorial')) return null
  return <Boundary><GlassesModel scene={scene} /></Boundary>
}
