import { useEffect, type RefObject } from 'react'
import { MOODS, TIME_OPTIONS } from './scenes'
import { offered } from './machine'
import { act, escape, getState, primaryAction, rig, secondaryAction, setState, templeTap } from './store'
import { unlockAudio } from './audio'

export const DWELL_MS = 800

/**
 * Simulated inputs:
 *  - gaze      = pointer position (or last touch point; Tab moves gaze between targets)
 *  - dwell     = resting gaze on a target for 800 ms reveals context
 *  - temple tap= click / Space / Enter / short touch tap
 *  - head      = click-drag / touch-drag / arrow keys / resting gaze at the side edge
 *  - voice     = Web Speech API where allowed, typed command fallback
 */
export function useInput(root: RefObject<HTMLDivElement | null>, reticle: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    let down: { x: number; y: number; t: number; id: number; moved: boolean; touch: boolean } | null = null
    let last = { x: 0, y: 0 }

    const isUi = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('[data-ui]')

    const onDown = (e: PointerEvent) => {
      if (isUi(e.target)) return
      down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, moved: false, touch: e.pointerType === 'touch' }
      last = { x: e.clientX, y: e.clientY }
      rig.gx = e.clientX; rig.gy = e.clientY
      setState({ inputMode: e.pointerType === 'touch' ? 'touch' : 'pointer' })
    }
    const onMove = (e: PointerEvent) => {
      rig.pointerInside = true
      if (!down || e.pointerType !== 'touch') { rig.gx = e.clientX; rig.gy = e.clientY }
      if (!down || down.id !== e.pointerId) return
      const dx = e.clientX - last.x, dy = e.clientY - last.y
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) { down.moved = true; rig.dragging = true }
      if (rig.dragging && !getState().quiet) {
        const k = 1.25 / window.innerHeight
        rig.yaw -= dx * k
        rig.pitch = Math.max(-0.75, Math.min(0.6, rig.pitch + dy * k))
      }
      last = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e: PointerEvent) => {
      if (!down || down.id !== e.pointerId) return
      const wasTap = !down.moved && performance.now() - down.t < 650
      if (down.touch) { rig.gx = e.clientX; rig.gy = e.clientY }
      down = null
      rig.dragging = false
      if (wasTap && !isUi(e.target)) {
        // gaze snaps to the tap point first, so a quick click or touch on a target confirms it
        gazeAt(e.clientX, e.clientY, true)
        templeTap()
      }
    }
    const onLeave = () => { rig.pointerInside = false }

    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.tagName === 'INPUT'
      if (typing) { if (e.key === 'Escape') (e.target as HTMLElement).blur(); return }
      const s = getState()
      setState({ inputMode: 'keyboard' })
      switch (e.key) {
        case ' ': case 'Enter':
          if ((e.target as HTMLElement)?.tagName === 'BUTTON') return
          e.preventDefault(); templeTap(); return
        case 'Escape': escape(); return
        // arrows: ↑ walk, ↓ step back, ← → turn; Shift + ↑ ↓ looks up and down
        case 'ArrowLeft': rig.keyLook.x = -1; e.preventDefault(); return
        case 'ArrowRight': rig.keyLook.x = 1; e.preventDefault(); return
        case 'ArrowUp': e.preventDefault(); if (e.shiftKey) rig.keyLook.y = 1; else { rig.keys.up = true; rig.lastDriveAt = performance.now() } return
        case 'ArrowDown': e.preventDefault(); if (e.shiftKey) rig.keyLook.y = -1; else { rig.keys.down = true; rig.lastDriveAt = performance.now() } return
        case 'a': case 'A': setState({ autoWalk: !s.autoWalk }); return
        case 's': case 'S': setState({ sound: !s.sound }); return
        case 'Tab': e.preventDefault(); cycleGaze(e.shiftKey ? -1 : 1); return
        case 'r': case 'R': setState({ rationale: !s.rationale }); return
        case '?': case 'h': case 'H': setState({ guide: !s.guide }); return
        case 'm': case 'M': setState({ reduced: !s.reduced }); return
        case '/': e.preventDefault(); (document.getElementById('cmd-input') as HTMLInputElement | null)?.focus(); return
        // Y / N = the screen's primary and secondary buttons, as in the app
        case 'y': case 'Y': { const p = primaryAction(); if (p) act(p); return }
        case 'n': case 'N': { const p = secondaryAction(); if (p) act(p); return }
      }
      const i = /^Digit[1-6]$/.test(e.code) ? Number(e.code.slice(5)) - 1 : -1
      if (i >= 0) {
        if (s.phase === 'checkin') { if (e.shiftKey) { const o = TIME_OPTIONS[i]; if (o) act(`time:${Number.isFinite(o.min) ? o.min : 'inf'}`) } else if (MOODS[i]) act(`mood:${MOODS[i].id}`) }
        if (s.phase === 'destination') act(['dest:home', 'dest:cafe'][i] ?? '')
        if (s.phase === 'sidequests') { const q = offered(s.ctx)[i]; if (q) act(`add:${q}`) }
        if (s.phase === 'capture') act(['cap:place', 'cap:photo', 'cap:note'][i] ?? '')
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') rig.keyLook.x = 0
      if (e.key === 'ArrowUp') { rig.keyLook.y = 0; rig.keys.up = false }
      if (e.key === 'ArrowDown') { rig.keyLook.y = 0; rig.keys.down = false }
      if (e.key === 'Shift') rig.keyLook.y = 0
    }
    const onBlur = () => { rig.keys.up = rig.keys.down = false; rig.keyLook.x = rig.keyLook.y = 0 }
    const onFirst = () => unlockAudio()

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    window.addEventListener('pointerdown', onFirst)
    window.addEventListener('keydown', onFirst)

    // gaze + dwell loop
    let raf = 0
    let cur: string | null = null
    let since = 0
    let awaySince = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const s = getState()
      const r = reticle.current
      if (r) { r.style.transform = `translate3d(${rig.gx}px, ${rig.gy}px, 0)` }
      const id = s.quiet ? null : targetAt(rig.gx, rig.gy)
      const now = performance.now()
      if (id !== cur) { cur = id; since = now; if (s.gazeId !== id) setState({ gazeId: id }) }
      const prog = id ? Math.min(1, (now - since) / DWELL_MS) : 0
      if (r) { r.style.setProperty('--p', String(prog)); r.dataset.on = id ? '1' : '0' }
      if (id && prog >= 1 && s.revealed !== id) {
        setState({ revealed: id })

      }
      // looking away for a while quietly dismisses revealed context (not the preview)
      if (s.revealed && id !== s.revealed) {
        if (!awaySince) awaySince = now
        if (now - awaySince > 1600) { setState({ revealed: null }); awaySince = 0 }
      } else awaySince = 0
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('pointerdown', onFirst)
      window.removeEventListener('keydown', onFirst)
    }
  }, [root, reticle])
}

export function targetAt(x: number, y: number): string | null {
  const els = document.elementsFromPoint(x, y)
  for (const e of els) {
    const t = (e as HTMLElement).closest?.('[data-target]') as HTMLElement | null
    if (t && t.dataset.off !== '1' && t.closest('[data-off="1"]') === null) return t.dataset.target!
  }
  return null
}

function gazeAt(x: number, y: number, snap = false) {
  rig.gx = x; rig.gy = y
  if (snap) setState({ gazeId: targetAt(x, y) })
}

function cycleGaze(dir: number) {
  const ts = [...document.querySelectorAll<HTMLElement>('[data-target]')].filter((t) => {
    const r = t.getBoundingClientRect()
    return r.width > 0 && t.closest('[data-off="1"]') === null && getComputedStyle(t).visibility !== 'hidden' && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight
  })
  if (!ts.length) return
  const cur = getState().gazeId
  const i = ts.findIndex((t) => t.dataset.target === cur)
  const n = ts[(i + dir + ts.length) % ts.length]
  const r = n.getBoundingClientRect()
  gazeAt(r.left + r.width / 2, r.top + r.height / 2)
}

/** Optional microphone: Web Speech API, which many browsers and sandboxed frames block. */
export function startVoice(onText: (t: string) => void, onState: (s: 'listening' | 'idle' | 'unavailable') => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SR) { onState('unavailable'); return null }
  try {
    const rec = new SR()
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1
    rec.onresult = (e: any) => onText(e.results[0][0].transcript)
    rec.onerror = () => onState('unavailable')
    rec.onend = () => onState('idle')
    rec.start()
    onState('listening')
    return rec
  } catch { onState('unavailable'); return null }
}
