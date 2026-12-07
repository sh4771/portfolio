import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, CircleGeometry, DoubleSide, InstancedMesh, MeshBasicMaterial, Object3D, Shape, ShapeGeometry } from 'three'
import { rig, useUI, getState } from '../store'
import { nextStop } from '../machine'
import { EYE } from '../scenes'

/**
 * Ground-anchored route cues in the app's route language:
 *  - the main route (to your destination) is brand yellow, with chevrons
 *  - a leg to a sidequest is the sidequest purple, as a dotted path
 * Additive light, like a waveguide projection. Eye height is 1.6 m, so a cue
 * on y = -1.6 sits on the photographed pavement.
 */
const N = 7
const D = 16

function chevron() {
  const s = new Shape()
  const w = 0.32, d = 0.22, t = 0.075
  s.moveTo(-w, -d / 2); s.lineTo(0, d / 2); s.lineTo(w, -d / 2); s.lineTo(w - t * 1.6, -d / 2 - t * 0.2)
  s.lineTo(0, d / 2 - t * 1.8); s.lineTo(-w + t * 1.6, -d / 2 - t * 0.2); s.closePath()
  const g = new ShapeGeometry(s)
  g.rotateX(-Math.PI / 2)
  return g
}
function dot() { const g = new CircleGeometry(0.075, 20); g.rotateX(-Math.PI / 2); return g }

export function Cues() {
  const phase = useUI((s) => s.phase)
  const quiet = useUI((s) => s.quiet)
  const reduced = useUI((s) => s.reduced)
  const chev = useRef<InstancedMesh>(null!)
  const dots = useRef<InstancedMesh>(null!)
  const gChev = useMemo(chevron, [])
  const gDot = useMemo(dot, [])
  const mats = useMemo(() => ({
    route: new MeshBasicMaterial({ color: '#F8DC70', transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending }),
    quest: new MeshBasicMaterial({ color: '#7B61FF', transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending }),
  }), [])
  const o = useMemo(() => new Object3D(), [])
  const cur = useRef({ yaw: 0, route: 0, quest: 0 })

  useFrame((st, dt) => {
    const s = getState()
    const toQuest = phase === 'navigating' && !!nextStop(s.ctx) && s.ctx.scene === 'venice'
    const walking = !quiet && phase === 'navigating'
    const preview = phase === 'route' || phase === 'sidequests'
    const c = cur.current
    const k = Math.min(1, dt * 3)
    c.route += ((walking && !toQuest ? 0.7 : preview ? 0.32 : 0) - c.route) * k
    c.quest += ((walking && toQuest ? 0.95 : 0) - c.quest) * k
    mats.route.opacity = c.route
    mats.quest.opacity = c.quest
    chev.current.visible = c.route > 0.01
    dots.current.visible = c.quest > 0.01
    // ease toward the current heading (re-routes swing smoothly)
    let d = rig.routeYaw - c.yaw
    d = Math.atan2(Math.sin(d), Math.cos(d))
    c.yaw += d * Math.min(1, dt * 1.6)
    const flow = reduced ? 0 : (st.clock.elapsedTime * 0.55) % 1
    const fx = Math.cos(c.yaw), fz = Math.sin(c.yaw)
    for (let i = 0; i < N; i++) {
      const kk = (i + flow) / N
      const dist = 1.8 + kk * 9
      o.position.set(rig.pos.x + fx * dist, rig.pos.y - EYE, rig.pos.z + fz * dist)
      o.rotation.set(0, -c.yaw + Math.PI / 2, 0)
      const fade = Math.sin(Math.min(1, kk * 1.15) * Math.PI)
      const sc = 0.9 + kk * 0.6
      o.scale.set(sc * fade + 0.001, 1, sc * fade + 0.001)
      o.updateMatrix()
      chev.current.setMatrixAt(i, o.matrix)
    }
    chev.current.instanceMatrix.needsUpdate = true
    // dotted sidequest path: evenly spaced dots flowing toward the stop
    const dflow = reduced ? 0 : (st.clock.elapsedTime * 0.8) % 1
    for (let i = 0; i < D; i++) {
      const kk = (i + dflow) / D
      const dist = 1.4 + kk * 8
      o.position.set(rig.pos.x + fx * dist, rig.pos.y - EYE, rig.pos.z + fz * dist)
      o.rotation.set(0, 0, 0)
      const fade = Math.sin(Math.min(1, kk * 1.1) * Math.PI)
      const sc = (0.8 + kk * 0.9) * fade + 0.001
      o.scale.set(sc, 1, sc)
      o.updateMatrix()
      dots.current.setMatrixAt(i, o.matrix)
    }
    dots.current.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={chev} args={[gChev, mats.route, N]} frustumCulled={false} renderOrder={2} />
      <instancedMesh ref={dots} args={[gDot, mats.quest, D]} frustumCulled={false} renderOrder={2} />
    </>
  )
}
