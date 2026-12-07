import { getState } from './store'

/**
 * Procedural spatial-ish soundscape, all synthesized with Web Audio so there
 * are no audio files to ship. Starts on the first user gesture (browser rule),
 * follows the Sound toggle (S), and goes quiet near the crossing.
 *  - Venice: lapping canal water, distant birds, a far-off bell
 *  - Berlin: low traffic bed with passing cars
 *  - footsteps on stone, discovery / collect / celebrate chimes, camera shutter
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let amb: { venice: GainNode; berlin: GainNode } | null = null
let noiseBuf: AudioBuffer | null = null
let raf = 0

function noise(c: AudioContext, seconds = 2) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = b.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.5 + last * 3 }
  return b
}

function loopNoise(c: AudioContext, out: AudioNode, type: BiquadFilterType, freq: number, q: number, gain: number) {
  const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true
  src.playbackRate.value = 0.8 + Math.random() * 0.4
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q
  const g = c.createGain(); g.gain.value = gain
  src.connect(f).connect(g).connect(out); src.start()
  return { f, g }
}

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return }
  const AC = window.AudioContext || (window as any).webkitAudioContext
  if (!AC) return
  ctx = new AC()
  noiseBuf = noise(ctx, 4)
  master = ctx.createGain(); master.gain.value = 0
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)
  const v = ctx.createGain(), b = ctx.createGain()
  v.gain.value = 0; b.gain.value = 0
  v.connect(master); b.connect(master)
  amb = { venice: v, berlin: b }
  // Venice: water = band-limited noise with slow swells
  const water = loopNoise(ctx, v, 'bandpass', 520, 0.7, 0.32)
  const wash = loopNoise(ctx, v, 'lowpass', 260, 0.5, 0.22)
  // Berlin: traffic bed
  loopNoise(ctx, b, 'lowpass', 180, 0.6, 0.5)
  const hiss = loopNoise(ctx, b, 'bandpass', 1400, 0.4, 0.05)
  let nextBird = 2, nextCar = 1.5, nextBell = 9
  const tick = () => {
    raf = requestAnimationFrame(tick)
    if (!ctx || !master || !amb) return
    const s = getState()
    const t = ctx.currentTime
    const on = s.sound && s.phase !== 'tutorial' && s.phase !== 'summary' && !s.guide
    const quietK = s.quiet ? 0.45 : 1
    master.gain.setTargetAtTime(on ? 0.9 * quietK : 0, t, 0.4)
    const venice = s.ctx.scene === 'venice'
    amb.venice.gain.setTargetAtTime(venice ? 0.55 : 0, t, 0.8)
    amb.berlin.gain.setTargetAtTime(venice ? 0 : 0.5, t, 0.8)
    water.g.gain.setTargetAtTime(0.22 + 0.16 * Math.sin(t * 0.7) * Math.sin(t * 0.23), t, 0.3)
    water.f.frequency.setTargetAtTime(480 + 140 * Math.sin(t * 0.5), t, 0.3)
    wash.g.gain.setTargetAtTime(0.16 + 0.08 * Math.sin(t * 0.31), t, 0.5)
    hiss.g.gain.setTargetAtTime(0.04 + 0.02 * Math.sin(t * 0.4), t, 0.5)
    if (on && venice && t > nextBird) { nextBird = t + 2.5 + Math.random() * 6; bird() }
    if (on && venice && t > nextBell) { nextBell = t + 22 + Math.random() * 20; bell() }
    if (on && !venice && t > nextCar) { nextCar = t + 2 + Math.random() * 4; car() }
  }
  raf = requestAnimationFrame(tick)
}

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}

function tone(freq: number, at: number, dur: number, peak: number, type: OscillatorType = 'sine', out?: AudioNode) {
  if (!ctx || !master) return
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq
  const g = ctx.createGain(); env(g, at, 0.01, peak, dur)
  o.connect(g).connect(out ?? master); o.start(at); o.stop(at + dur + 0.05)
  return o
}

function bird() {
  if (!ctx || !amb) return
  const t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 4), base = 2600 + Math.random() * 1600
  const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(amb.venice)
  for (let i = 0; i < n; i++) {
    const o = tone(base, t + i * 0.13, 0.09, 0.05, 'sine', pan)
    o?.frequency.setValueAtTime(base * 1.25, t + i * 0.13)
    o?.frequency.exponentialRampToValueAtTime(base * 0.85, t + i * 0.13 + 0.09)
  }
}

function bell() {
  if (!ctx || !amb) return
  const t = ctx.currentTime
  ;[1, 2.4, 3.1, 4.2].forEach((h, i) => tone(196 * h, t, 3.5 - i * 0.6, 0.025 / (i + 1), 'sine', amb!.venice))
}

function car() {
  if (!ctx || !amb || !noiseBuf) return
  const t = ctx.currentTime, d = 2.6 + Math.random() * 1.5
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8
  f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(520, t + d / 2); f.frequency.linearRampToValueAtTime(220, t + d)
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + d / 2); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  const pan = ctx.createStereoPanner(); const dir = Math.random() < 0.5 ? -1 : 1
  pan.pan.setValueAtTime(-0.9 * dir, t); pan.pan.linearRampToValueAtTime(0.9 * dir, t + d)
  src.connect(f).connect(g).connect(pan).connect(amb.berlin); src.start(t); src.stop(t + d + 0.1)
}

let stepSide = 1
export function sfx(kind: 'step' | 'found' | 'collect' | 'shutter' | 'celebrate' | 'discover', o: { scene?: string; strength?: number } = {}) {
  if (!ctx || !master || !noiseBuf || !getState().sound) return
  const t = ctx.currentTime
  if (kind === 'step') {
    // heel strike on stone: short filtered noise thump + scuff, alternating sides
    stepSide *= -1
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 0.9 + Math.random() * 0.25
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = (o.scene === 'berlin' ? 900 : 700) + Math.random() * 300; f.Q.value = 1.1
    const g = ctx.createGain(); env(g, t, 0.004, 0.22 * (o.strength ?? 1), 0.09)
    const pan = ctx.createStereoPanner(); pan.pan.value = stepSide * 0.18
    src.connect(f).connect(g).connect(pan).connect(master); src.start(t, Math.random() * 3); src.stop(t + 0.14)
    tone(85 + Math.random() * 15, t, 0.07, 0.12 * (o.strength ?? 1), 'sine')
    return
  }
  if (kind === 'shutter') {
    ;[0, 0.06].forEach((dt) => {
      const src = ctx!.createBufferSource(); src.buffer = noiseBuf
      const f = ctx!.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500
      const g = ctx!.createGain(); env(g, t + dt, 0.002, 0.25, 0.04)
      src.connect(f).connect(g).connect(master!); src.start(t + dt, Math.random()); src.stop(t + dt + 0.06)
    })
    return
  }
  const notes = { found: [659, 880], collect: [784, 988, 1319], celebrate: [523, 659, 784, 1047], discover: [880, 1175] }[kind]
  notes.forEach((n, i) => { tone(n, t + i * 0.09, 0.5, 0.07, 'triangle'); tone(n * 2, t + i * 0.09, 0.3, 0.015, 'sine') })
}

export function stopAudio() { cancelAnimationFrame(raf); ctx?.close(); ctx = null }
