import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Vector3 } from 'three'
import { ANCHORS, DESTS, QUESTS, SCENES, anchorWorld, lonOf } from '../scenes'
import { nextStop, type Phase } from '../machine'
import { sfx } from '../audio'
import { anchors, dispatch, getState, hint, rig, setState } from '../store'

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const fwd = (yaw: number, pitch: number, out: Vector3) =>
  out.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw))

/**
 * The director owns time: it advances the authored walk, fires director
 * events into the state machine, drives the camera (head) and projects
 * spatial anchors to the DOM every frame.
 */
export function Director() {
  const { camera, size } = useThree()
  const cam = camera as PerspectiveCamera
  const P = useRef({ phase: '' as Phase | '', t: 0, fired: {} as Record<string, boolean>, trans: 0, loloYaw: 0, sway: 0, prog: 0, foundT: -1, hintAt: 0, idleT: 0 })
  const turnVel = useRef(0)
  const tmp = useMemo(() => ({ a: new Vector3(), b: new Vector3(), c: new Vector3(), look: new Vector3() }), [])

  const loloOff = () => (size.width / size.height < 0.9 ? 0.15 : 0.42)
  /** legs of today's walk: each added sidequest, then the destination (Venice), then the crossing (Berlin) */
  const legYaw = (s: ReturnType<typeof getState>) => {
    const n = nextStop(s.ctx)
    if (s.ctx.scene === 'berlin') return lonOf(ANCHORS.crossing.u)
    if (n) return lonOf(ANCHORS[QUESTS[n].anchor].u)
    return lonOf(ANCHORS[DESTS[s.ctx.dest ?? 'home'].anchor].u)
  }
  function enter(phase: Phase) {
    const s = getState()
    const p = P.current
    const panelPhases: Phase[] = ['checkin', 'destination', 'route', 'sidequests', 'atStop', 'capture', 'arrival']
    // spatial panels are world-locked where you were looking when the screen opened
    if (panelPhases.includes(phase)) rig.panelYaw = rig.yaw
    switch (phase) {
      case 'tutorial':
        rig.introT = -1; rig.exposure = 0.55; rig.blur = 0.7; rig.loloVisible = false
        rig.pos.set(0, 0, 0); rig.vpos.set(0, 0, 0); rig.yaw = lonOf(SCENES.venice.startU); rig.walkT = 0
        break
      case 'activating':
        rig.introT = 0; rig.exposure = 0.0; rig.blur = 1; rig.loloVisible = false; rig.fade = 0
        rig.pos.set(0, 0, 0); rig.vpos.set(0, 0, 0); rig.yaw = lonOf(SCENES.venice.startU); rig.pitch = -0.04; rig.walkT = 0; rig.legT = 0
        rig.panelYaw = rig.yaw
        setState({ quiet: false, beat: '', saved: null, summaryTab: 'journey' })
        break
      case 'checkin':
        rig.introT = 99; rig.exposure = 1; rig.blur = 0; rig.loloVisible = true
        p.loloYaw = rig.yaw + loloOff()
        break
      case 'navigating':
        if (s.lastEvent === 'START_WALK' || s.lastEvent === 'NO_STOPS' || s.lastEvent === 'DIRECT') { rig.walkT = 0; rig.legT = 0; p.idleT = 0 }
        if (s.lastEvent === 'SAVE_MOMENT' || s.lastEvent === 'SKIP_STOP') rig.legT = 0
        rig.routeYaw = legYaw(s)
        break
      case 'atStop':
        rig.hopAt = performance.now(); sfx('found')
        break
      case 'crossing':
        setState({ quiet: true, beat: 'quiet' })
        break
      case 'arrival':
        setState({ quiet: false, beat: '' })
        rig.loloVisible = true
        rig.celebrateAt = performance.now()
        p.loloYaw = rig.yaw + 0.42
        break
      case 'summary':
        rig.loloVisible = true
        break
      default:
    }
  }

  useFrame((st, dtRaw) => {
    const dt = Math.min(dtRaw, 0.25)
    const s = getState()
    const p = P.current
    if (s.phase !== p.phase) { enter(s.phase); p.phase = s.phase; p.t = 0; p.fired = {}; p.prog = 0; p.foundT = -1 }
    p.t += dt
    const once = (k: string, fn: () => void) => { if (!p.fired[k]) { p.fired[k] = true; fn() } }
    const scene = s.ctx.scene
    const reduced = s.reduced
    let speed = 0
    let guideYaw: number | null = null
    rig.loloLook = null
    // walking input: arrow keys / on-screen pad, or the scripted walk when auto-walk is on
    const auto = s.autoWalk
    const drive = auto ? 1 : (rig.keys.up ? 1 : 0) - (rig.keys.down ? 0.55 : 0)
    // how squarely you face the route: walking off to the side makes little progress
    const facing = (yaw: number) => { const c = Math.cos(wrap(rig.yaw - yaw)); return Math.max(0, Math.min(1, (c + 0.1) / 0.85)) }
    const nudge = (msg: string) => { const n = performance.now(); if (n - p.hintAt > 6500) { p.hintAt = n; hint(msg) } }
    const walking = (yaw: number, rate: number) => {
      const f = auto ? 1 : Math.max(0, drive) * facing(yaw)
      if (!auto) {
        if (drive <= 0) { p.idleT += dt; if (p.idleT > 2.2) nudge('Hold ↑ to walk · ← → to turn') }
        else { p.idleT = 0; if (facing(yaw) < 0.25) nudge(nextStop(s.ctx) ? 'Turn toward the purple path' : 'Turn toward the arrows on the ground') }
      }
      return rate * f
    }

    switch (s.phase) {
      case 'activating': {
        rig.introT += dt
        const T = reduced ? 1.6 : 2.9
        const t = rig.introT
        rig.exposure = t < T * 0.75 ? 0.04 : Math.min(1, 0.04 + (t - T * 0.75) / 1.1)
        rig.blur = Math.max(0, 1 - Math.max(0, t - T * 0.8) / 1.3)
        if (t > T * 0.85) once('boot', () => setState({ beat: 'boot' }))
        if (t > T + 0.4) { rig.loloVisible = true; once('lolo', () => { P.current.loloYaw = rig.yaw + loloOff() }) }
        if (t > T + (reduced ? 2.2 : 3.6)) once('done', () => dispatch({ type: 'ACTIVATED' }))
        break
      }
      case 'route': case 'sidequests': {
        // preview the direct route on the ground
        rig.routeYaw = lonOf(ANCHORS[DESTS[s.ctx.dest ?? 'home'].anchor].u)
        break
      }
      case 'navigating': {
        if (p.trans > 0) break
        rig.routeYaw = legYaw(s)
        const n = nextStop(s.ctx)
        if (scene === 'venice') {
          // a sidequest leg is short (~4 s of walking), the leg home is longer
          const dur = n ? 4 : 6
          rig.legT += walking(rig.routeYaw, dt / dur)
          speed = drive
          if (auto) guideYaw = rig.routeYaw
          if (n && rig.legT >= 1) once(`stop-${n}`, () => dispatch({ type: 'REACH_STOP' }))
          if (!n && rig.legT >= 1) p.trans = 0.0001
        } else {
          rig.legT += walking(rig.routeYaw, dt / 3)
          speed = drive
          if (auto) guideYaw = rig.routeYaw
          if (rig.legT > 1) once('cross', () => dispatch({ type: 'REACH_CROSSING' }))
        }
        // overall progress for the status line: stops done + this leg
        const legs = s.ctx.stops.length + 2
        const done = s.ctx.visited.length + s.ctx.stops.filter((q) => s.ctx.skipped.includes(q)).length + (scene === 'berlin' ? 1 : 0)
        rig.walkT = Math.min(1, (done + Math.min(1, rig.legT)) / legs)
        break
      }
      case 'atStop': case 'capture': {
        const n = nextStop(s.ctx)
        if (n) rig.loloLook = anchorWorld(QUESTS[n].anchor, tmp.a).clone()
        break
      }
      case 'crossing': {
        rig.routeYaw = lonOf(ANCHORS.crossing.u)
        // cues are hidden in quiet mode, so any forward walking counts here
        if (p.t > 2.4 && p.prog < 3.6) { p.prog += dt * (auto ? 1 : Math.max(0, drive)); speed = auto ? 1 : drive; if (!auto && drive <= 0) { p.idleT += dt; if (p.idleT > 2.5) nudge('Clear to cross · hold ↑') } else p.idleT = 0 }
        if (p.prog >= 3.6) once('crossed', () => dispatch({ type: 'CROSSED' }))
        break
      }
      default:
    }

    // scene change (fade through, then swap panorama)
    if (p.trans > 0) {
      p.trans += dt
      rig.fade = Math.min(1, p.trans / 0.7)
      rig.blur = rig.fade * 0.8
      speed = 0.6
      if (p.trans > 0.7 && scene === 'venice') {
        dispatch({ type: 'ENTER_BERLIN' })
        rig.pos.set(0, 0, 0); rig.vpos.set(0, 0, 0); rig.walkT = 0; rig.legT = 0; rig.yaw = lonOf(SCENES.berlin.startU)
      }
      if (p.trans > 0.7) {
        rig.fade = Math.max(0, 1 - (p.trans - 0.7) / 0.8)
        rig.blur = rig.fade * 0.8
        if (p.trans > 1.5) { p.trans = 0; rig.fade = 0; rig.blur = 0 }
      }
    }

    // walking: accelerate like a person (≈0.5 s to stride), move where you face
    const WALK = 1.25 // m/s, an unhurried city pace
    rig.moving += (speed - rig.moving) * Math.min(1, dt * (Math.abs(speed) > Math.abs(rig.moving) ? 2.2 : 3.5))
    if (Math.abs(rig.moving) > 0.002) {
      fwd(auto ? rig.routeYaw : rig.yaw, 0, tmp.a)
      rig.vpos.addScaledVector(tmp.a, rig.moving * WALK * dt)
    }
    // The photo is only true near where it was taken, so the walked distance is
    // compressed radially: full parallax for the first steps, easing into a
    // treadmill before the projection would visibly break.
    const range = SCENES[scene].walkRange
    const vl = Math.hypot(rig.vpos.x, rig.vpos.z)
    if (vl > 1e-4) { const k = range * Math.tanh(vl / range) / vl; rig.pos.set(rig.vpos.x * k, 0, rig.vpos.z * k) } else rig.pos.set(0, 0, 0)
    // keep the virtual odometer from running away (no visible change: tanh is flat there)
    if (vl > range * 3) rig.vpos.multiplyScalar((range * 3) / vl)
    rig.speed = Math.abs(rig.moving) * WALK

    // head: gentle guidance only in auto-walk and while not being dragged
    if (guideYaw !== null && !rig.dragging && !rig.keyLook.x) {
      const d = wrap(guideYaw - rig.yaw)
      rig.yaw += d * Math.min(1, dt * (reduced ? 2.5 : 0.9))
    }
    // turning: eases in and out like a head, not a mouse
    turnVel.current += (rig.keyLook.x * 1.5 - turnVel.current) * Math.min(1, dt * 7)
    rig.yaw += turnVel.current * dt
    rig.pitch = Math.max(-0.75, Math.min(0.6, rig.pitch + rig.keyLook.y * dt * 1.0))

    // gaze drift: resting the gaze near the side edge turns the head slowly
    if (!rig.dragging && rig.pointerInside && !s.quiet && s.phase !== 'tutorial' && s.phase !== 'summary' && !s.guide) {
      const ex = rig.gx / size.width
      const edge = ex < 0.06 ? -(0.06 - ex) / 0.06 : ex > 0.94 ? (ex - 0.94) / 0.06 : 0
      rig.yaw += edge * dt * 0.7
    }

    // camera: gait-driven head motion. Two vertical dips and one side-to-side
    // sway per stride, phase-locked to footsteps (≈1.8 steps/s at full pace).
    const t = st.clock.elapsedTime
    const amp = reduced ? 0 : 1
    const gait = Math.min(1, Math.abs(rig.moving))
    const prevPhase = rig.stepPhase
    rig.stepPhase += dt * Math.PI * 1.8 * gait
    if (Math.floor(rig.stepPhase / Math.PI) !== Math.floor(prevPhase / Math.PI) && gait > 0.25) {
      rig.stepAt = performance.now()
      sfx('step', { scene, strength: gait })
    }
    const bob = -Math.abs(Math.sin(rig.stepPhase)) * 0.034 * gait * amp + 0.017 * gait * amp
    const side = Math.sin(rig.stepPhase) * 0.018 * gait * amp
    p.sway = Math.sin(t * 0.31) * 0.006 * amp + Math.sin(t * 0.17) * 0.004 * amp
    fwd(rig.yaw + Math.PI / 2, 0, tmp.c)
    cam.position.set(rig.pos.x + tmp.c.x * side, rig.pos.y + bob, rig.pos.z + tmp.c.z * side)
    fwd(rig.yaw + p.sway, rig.pitch + Math.sin(t * 0.23) * 0.003 * amp - Math.abs(Math.sin(rig.stepPhase)) * 0.004 * gait * amp, tmp.look)
    cam.up.set(Math.sin(rig.stepPhase) * 0.006 * gait * amp + turnVel.current * -0.004 * amp, 1, 0)
    cam.lookAt(tmp.b.copy(cam.position).add(tmp.look))
    const targetFov = size.width / size.height < 0.9 ? 78 : 62
    if (Math.abs(cam.fov - targetFov) > 0.01) { cam.fov = targetFov; cam.updateProjectionMatrix() }

    // Lolo placement
    if (s.phase === 'atStop' || s.phase === 'capture') {
      // Lolo floats out toward the stop, at arm's length from where you stand
      const n = nextStop(s.ctx)
      fwd(n ? lonOf(ANCHORS[QUESTS[n].anchor].u) - 0.35 : rig.yaw + 0.4, 0, tmp.c)
      rig.loloPos.copy(rig.pos).addScaledVector(tmp.c, 2.4); rig.loloPos.y = rig.pos.y - 0.62
    } else if (s.phase === 'summary') {
      fwd(rig.yaw + 0.22, -0.2, tmp.c)
      rig.loloPos.copy(cam.position).addScaledVector(tmp.c, 1.45); rig.loloPos.y = cam.position.y - 0.42
    } else if (s.phase === 'crossing') {
      rig.loloVisible = false
    } else if (rig.loloVisible || s.phase === 'activating') {
      // body-locked lazy follow: Lolo only re-centres when you turn > ~20°
      const narrow = size.width / size.height < 0.9
      // beside a spatial panel, Lolo sits at its right edge (like Lolo next to the speech bubble in the app)
      const panel = ['checkin', 'destination', 'route', 'sidequests', 'arrival'].includes(s.phase)
      const want = panel ? rig.panelYaw + (narrow ? 0.34 : 0.5) : rig.yaw + (narrow ? 0.15 : 0.42)
      const d = wrap(want - p.loloYaw)
      if (panel || Math.abs(d) > 0.34) p.loloYaw += d * Math.min(1, dt * 1.8)
      fwd(p.loloYaw, 0, tmp.c)
      rig.loloPos.copy(rig.pos).addScaledVector(tmp.c, 2.4)
      rig.loloPos.y = rig.pos.y - 0.62
    }
    if (s.phase !== 'crossing' && (s.phase === 'arrival' || s.phase === 'summary' || s.phase === 'atStop' || s.phase === 'capture')) rig.loloVisible = true

    project()
  })

  function project() {
    const W = size.width, H = size.height
    cam.updateMatrixWorld()
    anchors.forEach((a) => {
      const w = a.world()
      const el = a.el
      if (!w) { el.style.visibility = 'hidden'; return }
      tmp.a.copy(w).applyMatrix4(cam.matrixWorldInverse)
      const inFront = tmp.a.z < -0.05
      tmp.b.copy(w).project(cam)
      const onScreen = inFront && Math.abs(tmp.b.x) < 1.02 && Math.abs(tmp.b.y) < 1.02
      if (onScreen) {
        const x = (tmp.b.x + 1) / 2 * W, y = (1 - tmp.b.y) / 2 * H
        const dist = w.distanceTo(cam.position)
        const sc = Math.max(a.minScale, Math.min(a.maxScale, a.refDist / dist))
        el.style.visibility = 'visible'
        el.dataset.off = '0'
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`
      } else if (a.edge) {
        let dx = tmp.a.x, dy = tmp.a.y
        if (!inFront && Math.abs(dx) < 1e-3) dx = 1e-3
        const ang = Math.atan2(-dy, dx)
        const rx = W / 2 - 72, ry = H / 2 - 70
        const k = 1 / Math.max(Math.abs(Math.cos(ang)) / rx, Math.abs(Math.sin(ang)) / ry)
        const x = W / 2 + Math.cos(ang) * k, y = H / 2 + Math.sin(ang) * k
        el.style.visibility = 'visible'
        el.dataset.off = '1'
        el.style.setProperty('--a', `${ang}rad`)
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      } else {
        el.style.visibility = 'hidden'
      }
    })
  }

  return null
}
