import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CanvasTexture, Color, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, SRGBColorSpace, Shape, Vector2, Vector3 } from 'three'
import { rig, useUI, getState } from '../store'
import { EYE, type Trait } from '../scenes'
import { sfx } from '../audio'

/**
 * Lolo, in 3D, after the companion in the Along app: a floating butter-yellow
 * ghost with a scalloped hem, tall oval eyes and blush. Lolo does not sprout;
 * it collects items from the kinds of places you visit (coffee cup, leaf,
 * round glasses, beret), exactly like the app's growth system.
 */
function bodyGeometry() {
  // lathe profile: domed crown, near-straight sides, a soft rolled hem, and a shallow concave underside
  const pts: Vector2[] = []
  const R = 0.152, cy = 0.215, rim = 0.016
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * (Math.PI / 2); pts.push(new Vector2(Math.max(1e-4, R * Math.sin(a)), cy + R * 1.04 * Math.cos(a))) }
  for (let i = 1; i <= 16; i++) { const k = i / 16; pts.push(new Vector2(R + 0.008 * k, cy - (cy - rim) * k)) }
  for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI; pts.push(new Vector2(R + 0.008 - rim + rim * Math.cos(a - Math.PI / 2) * 0 + rim * Math.sin(Math.PI / 2 + a / 2) , rim - rim * Math.sin(a / 2 + 0.0001) )) }
  const r0 = pts[pts.length - 1].x
  for (let i = 1; i <= 10; i++) { const k = i / 10; pts.push(new Vector2(Math.max(1e-4, r0 * (1 - k)), 0.04 * Math.sin(k * Math.PI / 2))) }
  // LatheGeometry faces outward when the profile runs bottom → top
  pts.reverse()
  const g = new LatheGeometry(pts, 120)
  // scalloped hem: five soft lobes around the bottom edge (three read from the front, like the logo)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const r = Math.hypot(x, z)
    const w = Math.max(0, 1 - y / 0.05) * Math.min(1, Math.pow(r / R, 3))
    if (w <= 0) continue
    const th = Math.atan2(x, z) // 0 = facing forward
    const lobe = 0.5 + 0.5 * Math.cos(th * 5)
    pos.setY(i, y - lobe * 0.024 * w)
  }
  g.computeVertexNormals()
  return g
}

function leafShape() {
  const s = new Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.03, 0.012, 0.05, 0.036, 0.04, 0.07)
  s.bezierCurveTo(0.012, 0.06, -0.006, 0.03, 0, 0)
  const g = new ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 16 })
  g.center()
  return g
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d')!
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace
  return t
}

const BUTTER = '#F8DC70'
const CHAR = '#171717'
const PURPLE = '#5B3FE0'

/** Items Lolo is wearing: every trait with three visits of its kind (Explorer Lolo starts with a leaf and a backpack). */
function liveTraits(c: ReturnType<typeof getState>['ctx']): Trait[] {
  return (Object.keys(c.traitCount) as Trait[]).filter((t) => c.traitCount[t] >= 3)
}

export function Lolo() {
  const { camera } = useThree()
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const reduced = useUI((s) => s.reduced)
  const traits = liveTraits(ctx)
  const has = (t: Trait) => traits.includes(t)
  const grown = traits.length

  const root = useRef<Group>(null!)
  const body = useRef<Group>(null!)
  const eyes = useRef<Group>(null!)
  const lidL = useRef<Mesh>(null!)
  const lidR = useRef<Mesh>(null!)
  const armL = useRef<Mesh>(null!)
  const armR = useRef<Mesh>(null!)
  const confetti = useRef<InstancedMesh>(null!)
  const shadow = useRef<Mesh>(null!)
  const glow = useRef<Mesh>(null!)

  const geo = useMemo(bodyGeometry, [])
  const leafGeo = useMemo(leafShape, [])
  const shadowTex = useMemo(shadowTexture, [])
  const mats = useMemo(() => ({
    // soft vinyl-toy finish: lit by the panorama's own environment light
    body: new MeshPhysicalMaterial({ color: BUTTER, roughness: 0.5, sheen: 0.6, sheenColor: new Color('#fff6d2'), sheenRoughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.35, emissive: new Color('#7a5a00'), emissiveIntensity: 0.12, envMapIntensity: 1.1 }),
    limb: new MeshPhysicalMaterial({ color: '#F2D25E', roughness: 0.5, sheen: 0.5, sheenColor: new Color('#fff2c0'), clearcoat: 0.2, emissive: new Color('#7a5a00'), emissiveIntensity: 0.1 }),
    char: new MeshPhysicalMaterial({ color: CHAR, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
    white: new MeshBasicMaterial({ color: '#ffffff' }),
    cheek: new MeshBasicMaterial({ color: '#F4A896', transparent: true, opacity: 0.7, depthWrite: false }),
    leaf: new MeshStandardMaterial({ color: '#8DB360', roughness: 0.55, side: DoubleSide }),
    stem: new MeshStandardMaterial({ color: '#6E8F4A', roughness: 0.6 }),
    glass: new MeshStandardMaterial({ color: CHAR, roughness: 0.25, metalness: 0.4 }),
    lens: new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transmission: 0.95, transparent: true, opacity: 0.22, ior: 1.5 }),
    beret: new MeshPhysicalMaterial({ color: PURPLE, roughness: 0.85, sheen: 1, sheenColor: new Color('#9c8bff'), sheenRoughness: 0.7 }),
    cup: new MeshStandardMaterial({ color: '#FFFBF0', roughness: 0.6 }),
    pack: new MeshPhysicalMaterial({ color: '#E8774A', roughness: 0.75, sheen: 0.6, sheenColor: new Color('#ffb48f') }),
    strap: new MeshStandardMaterial({ color: '#B8512A', roughness: 0.8 }),
    sleeve: new MeshStandardMaterial({ color: '#B88A5A', roughness: 0.9 }),
    lid: new MeshStandardMaterial({ color: '#2B2A28', roughness: 0.4 }),
    conf: new MeshBasicMaterial({ side: DoubleSide }),
    shadow: new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 }),
    glow: new MeshBasicMaterial({ color: '#FFE9A0', transparent: true, opacity: 0, depthWrite: false, blending: 2, side: DoubleSide }),
  }), [shadowTex])

  const tmp = useMemo(() => ({ v: new Vector3(), o: new Object3D(), look: new Vector3(), up: new Vector3(0, 1, 0), parts: Array.from({ length: 64 }, () => ({ p: new Vector3(), v: new Vector3(), r: 0, c: 0 })) }), [])
  const state = useRef({ nextBlink: 1.5, blinkT: -1, scale: 0, celebrate: -1, wake: -1, lastPhase: '', grown: 0, growAt: -99 })

  useFrame((st, dt) => {
    const t = st.clock.elapsedTime
    const now = performance.now()
    const s = state.current
    const amp = reduced ? 0.25 : 1
    const visible = rig.loloVisible
    s.scale += ((visible ? 1 : 0) - s.scale) * Math.min(1, dt * (visible ? 5 : 9))
    root.current.visible = s.scale > 0.01
    shadow.current.visible = root.current.visible
    root.current.position.lerp(rig.loloPos, Math.min(1, dt * 3.2))

    // face the wearer (yaw only); lean slightly into its own motion like a floating body
    tmp.v.copy(camera.position).sub(root.current.position)
    const yawToCam = Math.atan2(tmp.v.x, tmp.v.z)
    const lag = tmp.look.copy(rig.loloPos).sub(root.current.position)
    root.current.rotation.set(Math.max(-0.25, Math.min(0.25, lag.z * 0.8)) * amp, yawToCam, Math.max(-0.25, Math.min(0.25, -lag.x * 0.8)) * amp)

    if (phase !== s.lastPhase) {
      if (phase === 'arrival') { s.celebrate = t; sfx('celebrate') }
      if (phase === 'activating') s.wake = t
      s.lastPhase = phase
    }
    if (rig.celebrateAt > 0 && now - rig.celebrateAt < 50) s.celebrate = t
    // a new item: a quick growth pop + glow
    if (grown > s.grown) { s.growAt = t; spawnConfetti(0, true) }
    s.grown = grown

    // float + breathing (a ghost hovers; it never lands)
    const breath = Math.sin(t * 2.1) * 0.02 * amp
    let y = Math.sin(t * 1.4) * 0.03 * amp
    let spin = 0, squash = 0, tilt = 0
    const hop = (now - rig.hopAt) / 1000
    if (hop >= 0 && hop < 0.55) { const k = hop / 0.55; y += Math.sin(k * Math.PI) * 0.09 * amp; squash = -Math.sin(k * Math.PI) * 0.07 }
    if (phase === 'checkin' || phase === 'atStop') y += Math.max(0, Math.sin(t * 6.2)) * 0.012 * amp
    if (phase === 'navigating' && Math.abs(rig.moving) > 0.3) y += Math.abs(Math.sin(t * 5)) * 0.035 * amp
    // follows your stride a little when you walk
    y += Math.sin(rig.stepPhase * 2) * 0.008 * Math.min(1, Math.abs(rig.moving)) * amp
    const ce = s.celebrate >= 0 ? t - s.celebrate : 99
    if (ce < 1.6) {
      const k = ce / 1.6
      y += Math.sin(Math.min(1, k * 1.25) * Math.PI) * 0.22 * amp
      spin = reduced ? 0 : Math.min(1, k * 1.25) * Math.PI * 2
      squash = k > 0.8 ? Math.sin((k - 0.8) / 0.2 * Math.PI) * 0.12 : 0
      spawnConfetti(ce)
    }
    const gr = t - s.growAt
    let pop = 0
    if (gr < 0.9) pop = Math.sin(Math.min(1, gr / 0.9) * Math.PI) * 0.16 * (1 - gr / 0.9 * 0.3)
    if (phase === 'atStop' || phase === 'capture') tilt = Math.sin(t * 0.9) * 0.06 * amp + 0.12

    const wk = s.wake >= 0 ? (t - s.wake) : 99
    const asleep = phase === 'activating' && wk < 3.4
    const wakeSquash = phase === 'activating' ? Math.max(0, 1 - Math.max(0, wk - 3.0) * 2) * 0.12 : 0

    body.current.position.y = y
    body.current.rotation.set(0, spin, tilt * 0.6)
    const sc = s.scale * (1 + Math.min(3, grown) * 0.035 + pop)
    body.current.scale.set(sc * (1 - breath * 0.5 - squash * 0.5 + wakeSquash * 0.5), sc * (1 + breath + squash - wakeSquash), sc * (1 - breath * 0.5 - squash * 0.5 + wakeSquash * 0.5))
    // growth ring: a thin band of light that expands from Lolo's middle and fades
    const rk = gr < 1.1 ? gr / 1.1 : ce < 1.4 ? ce / 1.4 : 1
    mats.glow.opacity = rk < 1 ? (1 - rk) * 0.75 : 0
    glow.current.visible = rk < 1
    glow.current.scale.setScalar(0.6 + rk * 1.6)

    // contact shadow on the ground plane: softer and lighter the higher Lolo floats
    const worldY = root.current.position.y + y * 1.35
    const h = Math.max(0.05, worldY + EYE)
    shadow.current.position.set(root.current.position.x, -EYE + 0.004, root.current.position.z)
    const ss = (0.42 + h * 0.22) * s.scale
    shadow.current.scale.set(ss, ss, ss)
    mats.shadow.opacity = Math.min(0.55, 0.32 / (0.6 + h)) * s.scale

    // blinking
    if (t > s.nextBlink) { s.blinkT = t; s.nextBlink = t + 2 + Math.random() * 3.5 }
    const bk = s.blinkT >= 0 ? (t - s.blinkT) / 0.14 : 2
    let lid = bk < 1 ? Math.sin(bk * Math.PI) : 0
    if (asleep) lid = 1
    lidL.current.scale.y = lidR.current.scale.y = Math.max(0.0001, lid * 0.04)

    // eyes look toward the discovery, or follow your gaze
    const target = rig.loloLook
    if (target) {
      tmp.look.copy(target).sub(root.current.position).applyAxisAngle(tmp.up, -yawToCam)
      eyes.current.position.x += (Math.max(-0.018, Math.min(0.018, tmp.look.x * 0.01)) - eyes.current.position.x) * Math.min(1, dt * 4)
    } else {
      const gx = (rig.gx / window.innerWidth - 0.5)
      const gy = (rig.gy / window.innerHeight - 0.5)
      eyes.current.position.x += (-gx * 0.02 - eyes.current.position.x) * Math.min(1, dt * 4)
      eyes.current.position.y += (-gy * 0.012 - eyes.current.position.y) * Math.min(1, dt * 4)
    }

    const wave = ce < 1.6 || (phase === 'checkin') ? Math.sin(t * 9) * 0.35 * amp : Math.sin(t * 1.5) * 0.05
    armL.current.rotation.z = 0.6 + wave
    armR.current.rotation.z = -0.6 - (ce < 1.6 ? wave : 0) + (has('cup') ? 0.5 : 0)
    updateConfetti(dt, Math.min(ce, gr))
  })

  function spawnConfetti(ce: number, force = false) {
    if (reduced || (ce > 0.05 && !force)) return
    tmp.parts.forEach((p, i) => {
      p.p.set(0, 0.22, 0)
      const a = (i / tmp.parts.length) * Math.PI * 2
      p.v.set(Math.cos(a) * (0.5 + Math.random() * 0.6), 1.1 + Math.random() * 0.9, Math.sin(a) * (0.5 + Math.random() * 0.6))
      p.r = Math.random() * 6
      p.c = 1
    })
  }
  const confColors = useMemo(() => [BUTTER, '#FFFBF0', PURPLE, '#F4A896'].map((c) => new Color(c)), [])
  function updateConfetti(dt: number, ce: number) {
    const m = confetti.current
    if (!m) return
    const active = ce < 3 && !reduced
    m.visible = active
    if (!active) return
    tmp.parts.forEach((p, i) => {
      p.v.y -= 2.4 * dt
      p.v.multiplyScalar(1 - dt * 0.9)
      p.p.addScaledVector(p.v, dt)
      p.r += dt * 6
      tmp.o.position.copy(p.p)
      tmp.o.rotation.set(p.r, p.r * 0.7, 0)
      const s = Math.max(0, 1 - ce / 3) * 0.022
      tmp.o.scale.set(s, s * 0.6, s)
      tmp.o.updateMatrix()
      m.setMatrixAt(i, tmp.o.matrix)
      m.setColorAt(i, confColors[i % 4])
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }

  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} material={mats.shadow} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={root} scale={1.35}>
        <group ref={body}>
          <mesh ref={glow} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.glow}><ringGeometry args={[0.17, 0.19, 64]} /></mesh>
          <mesh geometry={geo} material={mats.body} />
          {/* little arms */}
          <mesh ref={armL} position={[-0.162, 0.1, 0.01]} scale={[0.026, 0.048, 0.026]} material={mats.limb}><sphereGeometry args={[1, 20, 14]} /></mesh>
          <mesh ref={armR} position={[0.162, 0.1, 0.01]} scale={[0.026, 0.048, 0.026]} material={mats.limb}><sphereGeometry args={[1, 20, 14]} /></mesh>
          {/* face */}
          <group position={[0, 0.2, 0.158]}>
            <group ref={eyes}>
              {[-1, 1].map((sx) => (
                <group key={sx} position={[sx * 0.046, 0, 0]}>
                  <mesh scale={[0.019, 0.034, 0.012]} material={mats.char}><sphereGeometry args={[1, 28, 18]} /></mesh>
                  <mesh position={[0.006, 0.014, 0.01]} scale={[0.0065, 0.008, 0.004]} material={mats.white}><sphereGeometry args={[1, 10, 8]} /></mesh>
                  <mesh ref={sx < 0 ? lidL : lidR} position={[0, 0.0, 0.004]} scale={[0.024, 0.0001, 0.016]} material={mats.body}><sphereGeometry args={[1, 20, 12]} /></mesh>
                </group>
              ))}
            </group>
            <mesh position={[-0.084, -0.036, -0.025]} rotation={[0, -0.56, 0]} scale={[1.25, 0.8, 1]} material={mats.cheek}><circleGeometry args={[0.018, 24]} /></mesh>
            <mesh position={[0.084, -0.036, -0.025]} rotation={[0, 0.56, 0]} scale={[1.25, 0.8, 1]} material={mats.cheek}><circleGeometry args={[0.018, 24]} /></mesh>
            <mesh position={[0, -0.034, 0.004]} rotation={[0, 0, Math.PI]} material={mats.char}><torusGeometry args={[0.011, 0.003, 8, 24, Math.PI]} /></mesh>
            {has('glasses') && (
              <group position={[0, 0.0, 0.018]}>
                {[-1, 1].map((sx) => (
                  <group key={sx} position={[sx * 0.047, 0, 0]}>
                    <mesh material={mats.glass}><torusGeometry args={[0.031, 0.004, 10, 40]} /></mesh>
                    <mesh material={mats.lens}><circleGeometry args={[0.03, 32]} /></mesh>
                  </group>
                ))}
                <mesh position={[0, 0.004, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.glass}><cylinderGeometry args={[0.003, 0.003, 0.034, 8]} /></mesh>
              </group>
            )}
          </group>
          {/* items, as in the app: one per kind of place */}
          {has('beret') && (
            <group position={[0.02, 0.362, -0.005]} rotation={[0.05, 0, -0.32]}>
              <mesh scale={[0.135, 0.04, 0.13]} material={mats.beret}><sphereGeometry args={[1, 32, 16]} /></mesh>
              <mesh position={[0, 0.042, 0]} material={mats.beret}><cylinderGeometry args={[0.004, 0.006, 0.02, 8]} /></mesh>
            </group>
          )}
          {has('leaf') && (
            <group position={[has('beret') ? -0.08 : 0, has('beret') ? 0.35 : 0.368, 0]} rotation={[0, 0, 0.25]} scale={1.6}>
              <mesh position={[0, 0.01, 0]} material={mats.stem}><cylinderGeometry args={[0.003, 0.004, 0.03, 8]} /></mesh>
              <mesh position={[0.018, 0.045, 0]} rotation={[0.2, 0.4, -0.5]} geometry={leafGeo} material={mats.leaf} />
            </group>
          )}
          {has('backpack') && (
            <group>
              {/* pack on the back, straps over the shoulders */}
              <mesh position={[0, 0.15, -0.152]} scale={[0.1, 0.11, 0.05]} material={mats.pack}><sphereGeometry args={[1, 24, 16]} /></mesh>
              <mesh position={[0, 0.13, -0.2]} scale={[0.07, 0.05, 0.02]} material={mats.strap}><sphereGeometry args={[1, 16, 10]} /></mesh>
              {[-1, 1].map((sx) => (
                // straps follow the body's curve down the front sides, like the app's backpack trait
                <mesh key={sx} position={[sx * 0.126, 0.18, 0.094]} rotation={[-0.15, sx * 0.93, sx * 0.12]} material={mats.strap}>
                  <boxGeometry args={[0.009, 0.1, 0.006]} />
                </mesh>
              ))}
            </group>
          )}
          {has('cup') && (
            <group position={[0.2, 0.08, 0.05]} rotation={[0, 0, -0.08]}>
              <mesh material={mats.cup}><cylinderGeometry args={[0.03, 0.023, 0.075, 24]} /></mesh>
              <mesh position={[0, -0.002, 0]} material={mats.sleeve}><cylinderGeometry args={[0.0295, 0.026, 0.03, 24]} /></mesh>
              <mesh position={[0, 0.041, 0]} material={mats.lid}><cylinderGeometry args={[0.032, 0.032, 0.008, 24]} /></mesh>
            </group>
          )}
        </group>
        <instancedMesh ref={confetti} args={[undefined, undefined, 64]} material={mats.conf}>
          <planeGeometry args={[1, 1]} />
        </instancedMesh>
      </group>
    </>
  )
}
export const loloStageName = (s: number) => ['Little Lolo', 'Lolo', 'Lolo, after a few adventures'][s] ?? 'Lolo'
