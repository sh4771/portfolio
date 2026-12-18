"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import { ProjectCover, type CoverSpec } from "@/components/project-cover"
import { COVERS } from "@/lib/covers"
import { HOME_TRACK, PLAYGROUND, type PlaygroundTrack, type Rgb } from "@/lib/playground"
import s from "./playground.module.css"

type Track = PlaygroundTrack & { file?: File }
type Deck = {
  source: AudioBufferSourceNode
  gain: GainNode
  track: Track
  startedAt: number
  duration: number
  fadeIn: number
  fadeOutAt?: number
  fadeOutLevel?: number
  fadeOutDuration?: number
}
type Beatmap = { fps: number; duration: number; frames: number; values: Uint8Array }

const MOODS: Record<string, Track> = Object.fromEntries([HOME_TRACK, ...PLAYGROUND].map((p) => [p.key, p]))
const GARDEN_COVER: CoverSpec = { kind: "image", bg: "#e4efe1", screens: ["/images/flower.png"] }
const coverFor = (p: PlaygroundTrack): CoverSpec => (p.cover === "garden" ? GARDEN_COVER : COVERS[p.cover ?? ""] ?? GARDEN_COVER)

// A tenth of a second of silence (8 kHz, 8-bit WAV), used to put iOS audio in media mode.
const SILENT_WAV = (() => {
  const n = 800
  const bytes = new Uint8Array(44 + n)
  const v = new DataView(bytes.buffer)
  const str = (o: number, s: string) => [...s].forEach((c, i) => (bytes[o + i] = c.charCodeAt(0)))
  str(0, "RIFF")
  v.setUint32(4, 36 + n, true)
  str(8, "WAVEfmt ")
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, 8000, true)
  v.setUint32(28, 8000, true)
  v.setUint16(32, 1, true)
  v.setUint16(34, 8, true)
  str(36, "data")
  v.setUint32(40, n, true)
  bytes.fill(128, 44)
  let bin = ""
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return "data:audio/wav;base64," + (typeof btoa === "function" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64"))
})()

const smooth = (a: number, b: number, k: number) => a + (b - a) * k
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const smoothstep = (x: number) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}

const VERTEX = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}"
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime,uBeat,uBass,uMid,uHigh,uShape,uActivity;
uniform vec3 uColor,uOther;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float map(vec3 p){
 float t=uTime;
 p.xz=rot(t*.23+sin(t*.37)*.2)*p.xz;
 p.xy=rot(sin(t*.6)*.16+uBeat*.09)*p.xy;
 float twist=.28*sin(t*.7)+uShape*.12;
 p.xz=rot(p.y*twist)*p.xz;
 p.y/=1.+(.018*uBass-.09*uBeat)*uActivity; p.x/=1.+.085*uBeat*uActivity;
 float r=length(p);vec3 n=p/max(r,.0001);
 float freq=3.+uShape*.48;
 float lumps=sin(n.x*freq+t*.92)*sin(n.y*4.4-t*.66)*sin(n.z*3.5+t*.52);
 float waves=sin(n.x*5.2+n.y*3.4+t*.78)*cos(n.z*5.5-t*.62);
 float music=sin(n.y*7.+n.z*5.-t*2.5)*uMid*.025;
 float ridges=sin(n.x*12.+n.y*8.+t*2.)*cos(n.z*11.-t*1.6)*uHigh*.012;
 float shape=.91 + (.07+.045*uActivity)*lumps + (.035+.025*uActivity)*waves + music+ridges;
 shape+=(.042*uBeat+.012*uBass)*uActivity;
 return r-shape;
}
vec3 normal(vec3 p){
 vec2 e=vec2(.0025,0.);
 return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
}
void main(){
 vec2 uv=(gl_FragCoord.xy/uRes-.5)*2.;uv.x*=uRes.x/uRes.y;
 vec3 ro=vec3(0.,0.,3.6);vec3 rd=normalize(vec3(uv*.50,-1.));
 float dd=0.; vec3 p=ro;float ds=0.;bool hit=false;
 for(int i=0;i<100;i++){p=ro+dd*rd;ds=map(p);if(ds<.0032){hit=true;break;}dd+=max(.54*ds,.001);if(dd>6.3)break;}
 if(!hit){gl_FragColor=vec4(0.);return;}
 vec3 n=normal(p);vec3 v=-rd;
 vec3 l1=normalize(vec3(-.65,.95,1.3)),l2=normalize(vec3(.9,-.35,.6)),l3=normalize(vec3(-.25,-.8,-.6));
 float d1=max(dot(n,l1),0.),d2=max(dot(n,l2),0.),d3=max(dot(n,l3),0.);
 float f=pow(1.-max(dot(n,v),0.),2.5);
 float spec1=pow(max(dot(reflect(-l1,n),v),0.),28.);
 float spec2=pow(max(dot(reflect(-l2,n),v),0.),18.);
 float spec3=pow(max(dot(reflect(-l1,n),v),0.),5.);
 float swirl=.5+.5*sin(n.x*3.6+n.y*4.2+n.z*4.6+uTime*.61);
 vec3 base=mix(uColor,uOther,clamp(swirl*.60+uBeat*.17+uMid*.10,0.,1.));
 vec3 tint=mix(uColor,vec3(.17,.075,.29),.53);
 vec3 col=tint*.3+base*(.18+.70*d1)+uOther*.31*d2+uColor*.40*d3;
 col += mix(uOther,vec3(.75,.76,1.),f)*f*.34;
 col += vec3(1.,.96,.95)*spec1*.78+uOther*spec2*.56+vec3(.70,.68,.80)*spec3*.14;
 col += .11*uBeat*base;
 col=pow(max(col,0.),vec3(.88));
 float edge=smoothstep(0.,.16,max(dot(n,v),0.));
 gl_FragColor=vec4(col,.74+.26*edge);
}`

/* The Flower Garden has no recorded song, so it gets one made on the spot:
   wind (swelling filtered noise), a light rain hiss, and slow chimes on a pentatonic scale. */
async function gardenAir(sampleRate: number): Promise<AudioBuffer> {
  const seconds = 16
  const off = new OfflineAudioContext(2, sampleRate * seconds, sampleRate)
  const noise = off.createBuffer(2, sampleRate * seconds, sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = noise.getChannelData(c)
    let b0 = 0,
      b1 = 0,
      b2 = 0
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.997 * b0 + w * 0.029
      b1 = 0.985 * b1 + w * 0.032
      b2 = 0.95 * b2 + w * 0.048
      d[i] = (b0 + b1 + b2 + w * 0.02) * 0.6
    }
  }
  const wind = off.createBufferSource()
  wind.buffer = noise
  const lp = off.createBiquadFilter()
  lp.type = "lowpass"
  lp.Q.value = 0.7
  const windGain = off.createGain()
  for (let t = 0; t <= seconds; t += 2) {
    lp.frequency.linearRampToValueAtTime(380 + 520 * (0.5 + 0.5 * Math.sin(t * 0.8)), t)
    windGain.gain.linearRampToValueAtTime(0.32 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.55 + 1)), t)
  }
  wind.connect(lp).connect(windGain).connect(off.destination)
  wind.start(0)

  const rain = off.createBufferSource()
  rain.buffer = noise
  const hp = off.createBiquadFilter()
  hp.type = "highpass"
  hp.frequency.value = 4200
  const rainGain = off.createGain()
  rainGain.gain.value = 0.06
  rain.connect(hp).connect(rainGain).connect(off.destination)
  rain.start(0, 3)

  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66]
  for (let t = 0.4; t < seconds - 2; t += 0.9 + Math.random() * 1.4) {
    const f = notes[Math.floor(Math.random() * notes.length)]
    const o = off.createOscillator()
    o.type = "sine"
    o.frequency.value = f
    const g = off.createGain()
    const pan = off.createStereoPanner()
    pan.pan.value = Math.random() * 1.4 - 0.7
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.09, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0008, t + 2.6)
    o.connect(g).connect(pan).connect(off.destination)
    o.start(t)
    o.stop(t + 2.7)
  }
  const out = await off.startRendering()
  // Fade the loop's edges so it repeats without a click.
  const fade = Math.floor(sampleRate * 0.4)
  for (let c = 0; c < 2; c++) {
    const d = out.getChannelData(c)
    for (let i = 0; i < fade; i++) {
      const k = i / fade
      d[i] *= k
      d[d.length - 1 - i] *= k
    }
  }
  return out
}

export function Playground() {
  const rootRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const waveRef = useRef<HTMLSpanElement>(null)

  const [mood, setMood] = useState("home")
  const [track, setTrack] = useState<Track>(HOME_TRACK)
  const [muted, setMuted] = useState(true)
  const [pending, setPending] = useState(false)
  const [started, setStarted] = useState(false)
  const [docked, setDocked] = useState(false)
  const [playerVisible, setPlayerVisible] = useState(false)
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [soundError, setSoundError] = useState("")

  // Everything the animation loop reads lives in one mutable object.
  const engine = useRef({
    target: HOME_TRACK as Track,
    desired: HOME_TRACK as Track,
    current: { ...HOME_TRACK } as Track,
    ctx: null as AudioContext | null,
    analyser: null as AnalyserNode | null,
    master: null as GainNode | null,
    fft: null as Uint8Array<ArrayBuffer> | null,
    active: null as Deck | null,
    fading: [] as Deck[],
    cache: new Map<string, AudioBuffer>(),
    beatmaps: {} as Record<string, Beatmap>,
    requestId: 0,
    muted: true,
    beat: 0,
    bass: 0,
    mid: 0,
    high: 0,
    avgBass: 0.12,
    prevBass: 0,
    lastOnset: -99,
  })

  const silentTag = useRef<HTMLAudioElement | null>(null)
  // Stop the music when leaving the page.
  useEffect(() => {
    const e = engine.current
    return () => {
      e.ctx?.close().catch(() => {})
      silentTag.current?.pause()
    }
  }, [])

  // Beat maps: one envelope per kick, authored for each song.
  useEffect(() => {
    fetch("/audio/playground/beatmaps.json")
      .then((r) => r.json())
      .then((maps: Record<string, { fps: number; duration: number; frames: number; data: string }>) => {
        engine.current.beatmaps = Object.fromEntries(
          Object.entries(maps).map(([k, m]) => [k, { ...m, values: Uint8Array.from(atob(m.data), (c) => c.charCodeAt(0)) }]),
        )
      })
      .catch(() => {})
  }, [])

  const getBuffer = useCallback(async (t: Track) => {
    const e = engine.current
    const ctx = e.ctx!
    const id = t.key
    const hit = e.cache.get(id)
    if (hit) {
      e.cache.delete(id)
      e.cache.set(id, hit)
      return hit
    }
    let buffer: AudioBuffer
    if (t.file) buffer = await ctx.decodeAudioData(await t.file.arrayBuffer())
    else if (t.key === "garden") buffer = await gardenAir(ctx.sampleRate)
    else buffer = await ctx.decodeAudioData(await (await fetch(`/audio/playground/${t.key}.mp3`)).arrayBuffer())
    e.cache.set(id, buffer)
    while (e.cache.size > 5) e.cache.delete(e.cache.keys().next().value!)
    return buffer
  }, [])

  const deckLevel = (d: Deck, time: number) => {
    let level = clamp((time - d.startedAt) / d.fadeIn)
    if (d.fadeOutAt !== undefined && time >= d.fadeOutAt) level = (d.fadeOutLevel ?? 1) * clamp(1 - (time - d.fadeOutAt) / (d.fadeOutDuration ?? 1))
    return level
  }

  const switchTrack = useCallback(
    async (t: Track) => {
      const e = engine.current
      const ctx = e.ctx
      if (!ctx) return
      if (e.active?.track.key === t.key) {
        e.requestId++
        setPending(false)
        return
      }
      const id = ++e.requestId
      setPending(true)
      try {
        const buffer = await getBuffer(t)
        if (id !== e.requestId) return
        const now = ctx.currentTime
        const old = e.active
        const fade = old ? 1.25 : 0.24
        const source = ctx.createBufferSource()
        const channel = ctx.createGain()
        source.buffer = buffer
        source.loop = true
        channel.gain.setValueAtTime(0, now)
        source.connect(channel)
        channel.connect(e.analyser!)
        source.start(now)
        // The old song keeps playing while the new one fades in.
        channel.gain.linearRampToValueAtTime(1, now + fade)
        if (old) {
          old.fadeOutLevel = deckLevel(old, now)
          old.fadeOutAt = now
          old.fadeOutDuration = fade
          e.fading.push(old)
          const p = old.gain.gain
          p.cancelScheduledValues(now)
          p.setValueAtTime(p.value, now)
          p.linearRampToValueAtTime(0, now + fade)
          try {
            old.source.stop(now + fade + 0.06)
          } catch {}
          old.source.onended = () => {
            try {
              old.source.disconnect()
              old.gain.disconnect()
            } catch {}
          }
        }
        e.active = { source, gain: channel, track: t, startedAt: now, duration: buffer.duration, fadeIn: fade }
        e.avgBass = 0.12
        e.prevBass = 0
        setStarted(true)
        setPending(false)
      } catch {
        if (id !== e.requestId) return
        setPending(false)
        setSoundError("Could not load the song, try again")
      }
    },
    [getBuffer],
  )

  const unmutedAt = useRef(0)
  const enableSound = useCallback(async () => {
    const e = engine.current
    // iPhone: web audio is muted by the silent switch unless the page plays as media.
    // Safari 17+ has audioSession for this; older iOS needs a silent <audio> element playing alongside.
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession) {
      try {
        nav.audioSession.type = "playback"
      } catch {}
    }
    if (/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && "ontouchend" in document) {
      if (!silentTag.current) {
        const tag = new Audio(SILENT_WAV)
        tag.loop = true
        tag.setAttribute("playsinline", "")
        silentTag.current = tag
      }
      // Only works inside a tap; before that it is refused, so every call tries again.
      if (silentTag.current.paused) silentTag.current.play().catch(() => {})
    }
    try {
      if (!e.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const ctx = new AC()
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0.32
        const master = ctx.createGain()
        master.gain.value = 0
        analyser.connect(master)
        master.connect(ctx.destination)
        e.ctx = ctx
        e.analyser = analyser
        e.master = master
        e.fft = new Uint8Array(analyser.frequencyBinCount)
      }
      // Safari unlocks audio only for a sound started during the tap itself, so start a blip of silence now.
      try {
        const blip = e.ctx.createBufferSource()
        blip.buffer = e.ctx.createBuffer(1, 1, 22050)
        blip.connect(e.ctx.destination)
        blip.start(0)
      } catch {}
      await e.ctx.resume()
      if (e.muted) unmutedAt.current = Date.now()
      e.muted = false
      setMuted(false)
      setSoundError("")
      e.master!.gain.setTargetAtTime(0.68, e.ctx.currentTime, 0.045)
      if (e.active?.track.key !== e.desired.key) await switchTrack(e.desired)
    } catch {
      e.muted = true
      setMuted(true)
      setSoundError("Sound unavailable, tap to retry")
    }
  }, [switchTrack])

  // Sound starts on its own. Browsers only allow audio after a first tap, click or key press,
  // so if the page loads silent, the very first interaction turns it on (unless the visitor muted).
  const wantsSound = useRef(true)
  useEffect(() => {
    enableSound()
    const kick = () => {
      const ctx = engine.current.ctx
      const tagIdle = silentTag.current?.paused ?? false
      if (wantsSound.current && (!ctx || ctx.state !== "running" || tagIdle)) enableSound()
    }
    // A tap counts on iPhone only on touchend or click, so listen for both.
    const events = ["pointerdown", "keydown", "touchend", "click"] as const
    events.forEach((ev) => window.addEventListener(ev, kick, { passive: true }))
    return () => events.forEach((ev) => window.removeEventListener(ev, kick))
  }, [enableSound])

  const toggleSound = useCallback(() => {
    const e = engine.current
    if (e.muted) {
      wantsSound.current = true
      enableSound()
      return
    }
    // The tap that just unlocked audio should not immediately mute it again.
    if (Date.now() - unmutedAt.current < 600) return
    wantsSound.current = false
    e.muted = true
    setMuted(true)
    if (e.master && e.ctx) e.master.gain.setTargetAtTime(0, e.ctx.currentTime, 0.045)
  }, [enableSound])

  const selectMood = useCallback(
    (key: string, t?: Track) => {
      const e = engine.current
      const next = t ?? MOODS[key]
      e.target = MOODS[key] ?? next
      e.desired = next
      setMood(key)
      setTrack(next)
      if (e.ctx && !e.muted) switchTrack(next)
    },
    [switchTrack],
  )

  // ---- the animation loop: mood colors, beat, the blob ----
  useEffect(() => {
    const e = engine.current
    const root = rootRef.current!
    const canvas = canvasRef.current!
    const dock = dockRef.current!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false })
    let prog: WebGLProgram | null = null
    const U: Record<string, WebGLUniformLocation | null> = {}
    if (gl) {
      try {
        const compile = (type: number, src: string) => {
          const sh = gl.createShader(type)!
          gl.shaderSource(sh, src)
          gl.compileShader(sh)
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "")
          return sh
        }
        prog = gl.createProgram()!
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT))
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link")
        gl.useProgram(prog)
        const buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
        const a = gl.getAttribLocation(prog, "aPos")
        gl.enableVertexAttribArray(a)
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
        for (const u of ["uRes", "uTime", "uBeat", "uBass", "uMid", "uHigh", "uShape", "uActivity", "uColor", "uOther"]) U[u] = gl.getUniformLocation(prog, u)
      } catch {
        prog = null
      }
    }
    if (!prog) {
      ;(dock.querySelector(`.${s.fallback}`) as HTMLElement).style.display = "block"
      canvas.style.visibility = "hidden"
    }

    const KEYS = ["deep", "mid", "light", "accent", "glow", "blob", "secondary"] as const
    let lastCss = 0
    let lastTime = 0
    let motionTime = 0
    let raf = 0
    let frame = 0
    const introStart = performance.now()
    let pos = { x: 0, y: 0, scale: 0.01 }
    let init = false
    let lastDocked = false
    let lastPlayer = false

    const outputTime = (frameTime: number) => {
      const ctx = e.ctx!
      if (ctx.getOutputTimestamp) {
        const st = ctx.getOutputTimestamp()
        if (st.performanceTime && st.performanceTime > 0 && Number.isFinite(st.contextTime)) {
          return Math.min(ctx.currentTime, Math.max(0, st.contextTime! + (frameTime * 1000 - st.performanceTime) / 1000))
        }
      }
      return Math.max(0, ctx.currentTime - (ctx.baseLatency || 0) - ((ctx as AudioContext & { outputLatency?: number }).outputLatency || 0))
    }
    const sampled = (d: Deck, time: number) => {
      const map = e.beatmaps[d.track.key]
      if (!map || time < d.startedAt) return null
      const elapsed = (((time - d.startedAt) % d.duration) + d.duration) % d.duration
      const cursor = (elapsed / d.duration) * map.duration * map.fps
      const i = Math.floor(cursor) % map.frames
      const j = (i + 1) % map.frames
      const k = cursor - Math.floor(cursor)
      return [0, 1, 2, 3].map((c) => (map.values[i * 4 + c] * (1 - k) + map.values[j * 4 + c] * k) / 255)
    }
    const pulse = (t: Track, elapsed: number) => {
      const unit = 60 / t.bpm
      const period = t.bar * unit
      const phase = ((elapsed % period) + period) % period
      return Math.max(...t.hits.map((h) => Math.exp(-((((phase - h * unit) % period) + period) % period) / (unit * 0.18))))
    }

    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick)
      const t = ms / 1000
      const dt = clamp(lastTime ? t - lastTime : 1 / 60, 0.001, 0.05)
      lastTime = t
      if (document.hidden) return

      // mood colors ease toward the selected project
      const fac = reduce.matches ? 1 : 1 - Math.exp(-dt * 3.1)
      const cur = e.current as unknown as Record<string, number[] | number>
      const tgt = e.target as unknown as Record<string, number[] | number>
      for (const k of KEYS) cur[k] = (cur[k] as number[]).map((v, i) => smooth(v, (tgt[k] as number[])[i], fac))
      cur.shape = smooth(cur.shape as number, tgt.shape as number, fac)
      cur.activity = smooth(cur.activity as number, tgt.activity as number, fac)
      if (t - lastCss > 0.03) {
        lastCss = t
        for (const k of ["deep", "mid", "light", "accent", "glow"] as const)
          root.style.setProperty(`--${k}`, `rgb(${(cur[k] as number[]).map(Math.round).join(",")})`)
      }

      // beat
      const ctx = e.ctx
      if (e.active && e.analyser && ctx && ctx.state === "running") {
        const heard = outputTime(t)
        e.fading = e.fading.filter((d) => heard < (d.fadeOutAt ?? 0) + (d.fadeOutDuration ?? 0) + 0.06)
        const mixed = [0, 0, 0, 0]
        let hasMap = false
        let custom = 0
        for (const d of [...e.fading, e.active]) {
          const w = deckLevel(d, heard)
          if (d.track.file || d.track.key === "garden") {
            custom += w
            continue
          }
          const v = sampled(d, heard)
          if (v) {
            for (let c = 0; c < 4; c++) mixed[c] += v[c] * w
            hasMap = true
          }
        }
        if (hasMap && custom < 0.01) {
          e.beat = clamp(mixed[0])
          e.bass = clamp(mixed[1])
          e.mid = clamp(mixed[2])
          e.high = clamp(mixed[3])
        } else {
          // Songs without a beat map: listen for one low-frequency onset.
          const fft = e.fft!
          e.analyser.getByteFrequencyData(fft)
          const bin = ctx.sampleRate / e.analyser.fftSize
          const energy = (from: number, to: number) => {
            let sum = 0
            let n = 0
            for (let i = Math.max(1, Math.ceil(from / bin)); i < Math.min(fft.length, Math.ceil(to / bin)); i++) {
              sum += fft[i]
              n++
            }
            return n ? sum / (255 * n) : 0
          }
          const b = energy(38, 160)
          const m = energy(160, 2000)
          const h = energy(2500, 11000)
          e.avgBass = smooth(e.avgBass, b, 1 - Math.exp(-dt * 2.5))
          const onset = b > Math.max(0.15, e.avgBass * 1.2) && b - e.prevBass > 0.025 && t - e.lastOnset > 0.19
          if (onset) e.lastOnset = t
          e.prevBass = b
          e.beat = onset ? 1 : e.beat * Math.exp(-dt * 8.5)
          e.bass = smooth(e.bass, b, 1 - Math.exp(-dt * 20))
          e.mid = smooth(e.mid, m, 1 - Math.exp(-dt * 14))
          e.high = smooth(e.high, h, 1 - Math.exp(-dt * 17))
        }
      } else {
        const p = pulse(e.target, Math.max(0, t - introStart / 1000)) * 0.6
        e.beat = p
        e.bass = 0.16 + p * 0.3
        e.mid = 0.22
        e.high = 0.12
      }
      if (waveRef.current) {
        const bars = [e.high, e.mid, e.beat, e.bass, e.high]
        waveRef.current.querySelectorAll("i").forEach((el, i) => ((el as HTMLElement).style.transform = `scaleY(${reduce.matches ? 0.75 : 0.22 + 0.78 * bars[i]})`))
      }
      motionTime += dt * (0.27 + 0.22 * e.mid + 0.11 * e.high) * (cur.activity as number)

      // the blob: big beside the hero, then it docks in the corner as you scroll
      const w = innerWidth
      const h = innerHeight
      const mobile = w <= 760
      const heroH = heroRef.current?.offsetHeight ?? h
      const p = smoothstep(scrollY / (heroH * 0.76))
      const size = mobile ? Math.min(w * 0.9, 420) : Math.min(w * 0.5, h * 0.78, 640)
      const fixedSize = mobile ? 107 : 127
      const cx = w * 0.5
      const cy = h * 0.47
      const dockX = w - (mobile ? 56 : 80)
      // While Mini Violet's chat is open, the blob floats up out of its way, then comes back down.
      const miniOpen = document.documentElement.hasAttribute("data-mini-open")
      const dockY = miniOpen ? (mobile ? 120 : 150) : h - (mobile ? 170 : 150)
      const intro = reduce.matches ? 1 : smoothstep((performance.now() - introStart) / 1150)
      const dX = smooth(cx, dockX, p)
      const dY = smooth(cy, dockY, p)
      const dS = (smooth(size, fixedSize, p) * (0.15 + 0.85 * intro)) / 500
      if (!init) {
        pos = { x: dX, y: dY, scale: dS }
        init = true
      }
      const f2 = reduce.matches ? 1 : 1 - Math.exp(-dt * 10)
      pos.x = smooth(pos.x, dX, f2)
      pos.y = smooth(pos.y, dY, f2)
      pos.scale = smooth(pos.scale, dS, f2)
      const act = cur.activity as number
      const motion = reduce.matches ? 1 : 1 + e.beat * 0.09 * act * (1 - p * 0.32)
      const scale = pos.scale * motion
      const bounce = reduce.matches ? 0 : e.beat * act * (1 - p * 0.6) * 15
      dock.style.transform = `translate3d(${pos.x - 250}px,${pos.y - 250 - bounce}px,0) scale(${scale})`
      const isDocked = p > 0.8
      if (isDocked !== lastDocked) {
        lastDocked = isDocked
        setDocked(isDocked)
      }
      const showPlayer = p > 0.64
      if (showPlayer !== lastPlayer) {
        lastPlayer = showPlayer
        setPlayerVisible(showPlayer)
      }

      if (prog && gl && (!reduce.matches || frame % 6 === 0)) {
        const px = 500 * scale
        const dim = Math.max(120, Math.min(680, Math.round((px * Math.min(devicePixelRatio, 1.3)) / 32) * 32))
        if (Math.abs(canvas.width - dim) > 32 || canvas.width === 300) {
          canvas.width = dim
          canvas.height = dim
          gl.viewport(0, 0, dim, dim)
        }
        gl.uniform2f(U.uRes, canvas.width, canvas.height)
        gl.uniform1f(U.uTime, reduce.matches ? 1.7 : motionTime)
        gl.uniform1f(U.uBeat, reduce.matches ? 0 : e.beat)
        gl.uniform1f(U.uBass, reduce.matches ? 0 : e.bass)
        gl.uniform1f(U.uMid, reduce.matches ? 0 : e.mid)
        gl.uniform1f(U.uHigh, reduce.matches ? 0 : e.high)
        gl.uniform1f(U.uShape, cur.shape as number)
        gl.uniform1f(U.uActivity, act)
        gl.uniform3fv(U.uColor, cur.blob as number[])
        gl.uniform3fv(U.uOther, cur.secondary as number[])
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      frame++
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let cancelled = false
    const stop = () => (cancelled = true)
    window.addEventListener("wheel", stop, { passive: true, once: true })
    window.addEventListener("touchstart", stop, { passive: true, once: true })
    window.addEventListener("keydown", stop, { once: true })
    const id = setTimeout(() => {
      if (cancelled || window.scrollY > 10) return
      const el = document.getElementById("experiments")
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: "smooth" })
    }, 2200)
    return () => {
      clearTimeout(id)
      window.removeEventListener("wheel", stop)
      window.removeEventListener("touchstart", stop)
      window.removeEventListener("keydown", stop)
    }
  }, [])

  // ---- the project window ----
  const openFrom = useRef<HTMLElement | null>(null)
  const openProject = (key: string, card: HTMLElement) => {
    const d = dialogRef.current
    if (!d || d.open) return
    d.getAnimations().forEach((a) => a.cancel())
    selectMood(key)
    // Opening a project is a clear "yes" to its soundtrack.
    if (engine.current.muted) enableSound()
    openFrom.current = card
    setOpenKey(key)
    d.showModal()
    document.documentElement.style.overflow = "hidden"
    const from = card.querySelector(`.${s.cardArt}`)!.getBoundingClientRect()
    const to = d.getBoundingClientRect()
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && d.animate) {
      d.animate(
        [
          { transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${Math.max(0.04, from.width / to.width)},${Math.max(0.04, from.height / to.height)})`, opacity: 0.5, borderRadius: "14px" },
          { transform: "none", opacity: 1, borderRadius: "24px" },
        ],
        { duration: 460, easing: "cubic-bezier(.2,.82,.2,1)" },
      )
    }
  }
  const closeProject = useCallback(() => {
    const d = dialogRef.current
    if (!d?.open) return
    const card = openFrom.current
    const finish = () => {
      if (d.open) d.close()
      d.getAnimations().forEach((a) => a.cancel())
      document.documentElement.style.overflow = ""
      setOpenKey(null)
      card?.focus({ preventScroll: true })
    }
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !d.animate) return finish()
    const from = d.getBoundingClientRect()
    const to = card.querySelector(`.${s.cardArt}`)!.getBoundingClientRect()
    d.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${Math.max(0.04, to.width / from.width)},${Math.max(0.04, to.height / from.height)})`, opacity: 0.2, borderRadius: "14px" },
      ],
      { duration: 300, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
    ).finished.then(finish, finish)
  }, [])

  const open = openKey ? MOODS[openKey] : null
  const status = soundError || `${track.file ? "Your song" : `${track.genre} · ${track.bpm} BPM`} · ${pending ? "Mixing…" : muted ? "Muted" : "Playing"}`
  const playing = started && !muted

  return (
    <div ref={rootRef} className={`${s.root} ${mood !== "home" ? s.tinted : ""}`}>
      <div className={s.atmosphere} aria-hidden>
        <span />
      </div>

      {/* Cover: just the blob, dancing on its own. */}
      <section ref={heroRef} className={s.hero} aria-label="Playground cover" />

      <section id="experiments" className={`${s.col} ${s.experiments}`}>
        <div className={s.sectionTop}>
          <h1 className={s.brief}>
            An interactive collection of my creative experiments
          </h1>
          <p className={s.intro}>
            Turn on the sound, scroll to explore, and open any project to experience its own rhythm, color, and atmosphere. Hover over the
            dancing blob to control the sound.
          </p>
        </div>

        <div className={s.grid}>
          {PLAYGROUND.map((p) => (
            <button
              key={p.key}
              type="button"
              className={s.card}
              aria-pressed={mood === p.key}
              aria-haspopup="dialog"
              onClick={(ev) => openProject(p.key, ev.currentTarget)}
            >
              <div className={s.cardArt}>
                <ProjectCover spec={coverFor(p)} alt={`${p.title} cover`} />
              </div>
              <div className={s.cardInfo}>
                <div>
                  <p className={s.cardMeta}>
                    {p.year}
                    <b>|</b>
                    {p.read === "Play" ? "Interactive" : `${p.read} read`}
                  </p>
                  <p className={s.cardTitle}>{p.title}</p>
                  {p.subtitle ? <p className={s.cardSub}>{p.subtitle}</p> : null}
                </div>
                <span className={s.selectIcon} aria-hidden>
                  {mood === p.key ? "♫" : "+"}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>


      <div ref={dockRef} className={`${s.dock} ${docked ? s.docked : ""}`} onClick={toggleSound} title={muted ? "Turn on the sound" : "Mute the sound"}>
        <div className={s.halo} />
        <canvas ref={canvasRef} width={300} height={300} aria-label="Music-reactive blob" />
        <div className={s.fallback} />
      </div>

      <div className={`${s.player} ${playerVisible ? s.visible : ""}`} aria-live="polite">
        <div className={`${s.eq} ${playing ? s.playing : ""}`} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="min-w-0 flex-1">
          <p>{track.track}</p>
          <span>{status}</span>
        </div>
        <button type="button" className={s.muteBtn} onClick={toggleSound} aria-label={muted ? "Turn on the sound" : "Mute the sound"} title={muted ? "Turn on the sound" : "Mute"}>
          {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className={s.window}
        aria-label={open ? `${open.title}, playing ${open.track}` : "Project"}
        onCancel={(ev) => {
          ev.preventDefault()
          closeProject()
        }}
        onClick={(ev) => {
          if (ev.target !== ev.currentTarget) return
          const r = ev.currentTarget.getBoundingClientRect()
          if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) closeProject()
        }}
      >
        <div className={s.chrome}>
          <button type="button" onClick={closeProject} aria-label="Close project and return to Playground">
            <span className={s.closeX} aria-hidden>
              ×
            </span>
            <span>Back to Playground</span>
          </button>
          <div className={s.address}>
            <span className={s.trackChip}>
              <span ref={waveRef} className={s.wave} aria-hidden>
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </span>
            <span>
              {open ? `${open.title} · ♫ ${open.track}` : ""}
            </span>
          </div>
          <button type="button" onClick={toggleSound} aria-label={muted ? "Enable sound" : "Mute sound"}>
            <span aria-hidden>{muted ? "♪" : "♫"}</span>
            <span>{muted ? "Enable sound" : "Mute sound"}</span>
          </button>
        </div>
        {open?.href ? <iframe key={open.key} className={s.frame} src={open.href} title={open.title} /> : null}
      </dialog>
    </div>
  )
}
