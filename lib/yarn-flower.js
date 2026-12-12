// @ts-nocheck
/* Wool yarn ball that unwinds into a flower (three.js). Used by the homepage hero. */
import * as THREE from "three"

const NS = 1800 // samples along the thread
const K = 120 // cosine terms used to describe its shape
const RAD = 12
const SHELLS = 18

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646 }

// resample a dense polyline to n points evenly spaced along its length
function resample(pts, n) {
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] || 0) - (pts[i - 1][2] || 0)))
  const L = cum[cum.length - 1], out = []
  let j = 0
  for (let i = 0; i < n; i++) {
    const d = (L * i) / (n - 1)
    while (j < cum.length - 2 && cum[j + 1] < d) j++
    const t = (d - cum[j]) / (cum[j + 1] - cum[j] || 1)
    const a = pts[j], b = pts[j + 1]
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t])
  }
  return { pts: out, L }
}

// A minimal flower drawn with one thread: stem with a leaf, scalloped petals, a curled center. Units of R0.
function flowerPath() {
  const P = []
  const cr = (ctl, n) => { const c = new THREE.CatmullRomCurve3(ctl.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0)), false, "centripetal"); c.getPoints(n).forEach((v) => P.push([v.x, v.y, v.z])) }
  // stem, with one leaf loop that crosses over itself
  cr([[0.05, -2.05], [-0.02, -1.75], [0.0, -1.5], [0.22, -1.32, 0.05], [0.5, -1.12, 0.08], [0.6, -0.98, 0.08], [0.42, -1.08, 0.06], [0.18, -1.3, 0.1], [0.02, -1.42, 0.16], [-0.04, -1.2, 0.04], [-0.02, -0.9], [0, -0.62]], 300)
  // one ring of five round petals
  for (let i = 0; i <= 800; i++) {
    const th = -Math.PI / 2 + (i / 800) * Math.PI * 2
    const r = 0.56 + 0.44 * Math.pow(0.5 - 0.5 * Math.cos(5 * (th + Math.PI / 2)), 0.6)
    P.push([Math.cos(th) * r, Math.sin(th) * r, 0.02 * Math.sin(i * 0.05)])
  }
  // up into the center, then a small curl
  cr([[0, -0.56, 0.05], [0.04, -0.4, 0.08], [0.0, -0.24, 0.06]], 60)
  for (let i = 1; i <= 260; i++) { const a = -Math.PI / 2 + (i / 260) * Math.PI * 2 * 1.35; const r = 0.24 - (i / 260) * 0.12; P.push([Math.cos(a) * r, Math.sin(a) * r, 0.04]) }
  return P
}

// A compact, irregular tangle of the same thread; s=0 is the loose end hanging out the bottom.
function tanglePath(turns = 9) {
  const rnd = rng(41)
  const ph = Array.from({ length: 9 }, () => rnd() * Math.PI * 2)
  const U = Math.PI * 2 * turns, N = Math.round(1100 * turns), P = []
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1), u = f * U
    const A = 0.55 + 0.33 * Math.sin(u * 0.47 + ph[0])
    const t1 = u * 0.93 + ph[1] + 1.1 * Math.sin(u * 0.17 + ph[3])
    const B = 0.3 + 0.1 * Math.sin(u * 0.23 + ph[4])
    const t2 = u * 2.73 + ph[2] + 0.6 * Math.sin(u * 0.29)
    const C3 = 0.14 + 0.06 * Math.sin(u * 0.37 + ph[7]), t3 = -u * 4.31 + ph[8]
    let x = A * Math.cos(t1) + B * Math.cos(t2) + C3 * Math.cos(t3)
    let y = (A * Math.sin(t1) + B * Math.sin(t2) + C3 * Math.sin(t3)) * 0.92
    const d = Math.hypot(x, y)
    const lim = 0.95 + 0.07 * Math.sin(Math.atan2(y, x) * 3 + ph[4])
    if (d > lim) { const s = (lim + (d - lim) * 0.25) / d; x *= s; y *= s }
    let z = 0.5 * Math.sin(u * 1.13 + ph[5]) + 0.25 * Math.sin(u * 2.9 + ph[6])
    P.push([x, y, z])
  }
  // the loose end: a short tail leaving the ball downward
  const s0 = P[0], tail = []
  for (let i = 14; i >= 1; i--) tail.push([s0[0] * 0.2 - 0.05 * i * 0.02, s0[1] - 0.06 * i - 0.25 * (i / 14), s0[2] * (1 - i / 14)])
  return tail.concat(P)
}

// cosine coefficients (complex x+iy, plus a real depth series)
function dct(pts) {
  const n = pts.length, ax = new Float64Array(K), ay = new Float64Array(K), az = new Float64Array(K)
  for (let k = 0; k < K; k++) {
    let sx = 0, sy = 0, sz = 0
    for (let i = 0; i < n; i++) { const c = Math.cos((Math.PI * k * (i + 0.5)) / n); sx += pts[i][0] * c; sy += pts[i][1] * c; sz += pts[i][2] * c }
    const f = (k === 0 ? 1 : 2) / n
    ax[k] = sx * f; ay[k] = sy * f; az[k] = sz * f
  }
  return { ax, ay, az }
}

function fiberTex() {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d"), im = g.createImageData(128, 128)
  for (let i = 0; i < 128 * 128; i++) { const v = Math.pow(Math.random(), 0.8) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255 }
  g.putImageData(im, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = t.minFilter = THREE.NearestFilter
  t.generateMipmaps = false
  return t
}

export function createYarn(container, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100)
  camera.position.set(0, 0, 13)

  const keyDir = new THREE.Vector3(-0.45, 0.6, 0.66).normalize()
  const sun = new THREE.DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 7
  sun.shadow.blurSamples = 16
  sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ opacity: 0.13, color: 0x3a2a48 }))
  ground.receiveShadow = true
  scene.add(ground)

  // ---- thread geometry, rebuilt in place ----
  const NP = NS
  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(NP * (RAD + 1) * 3), nor = new Float32Array(pos.length), uvs = new Float32Array(NP * (RAD + 1) * 2), tone = new Float32Array(NP * (RAD + 1))
  const idx = new Uint32Array((NP - 1) * RAD * 6)
  let o = 0
  for (let i = 0; i < NP - 1; i++) for (let j = 0; j < RAD; j++) {
    const a = i * (RAD + 1) + j, b = a + RAD + 1
    idx[o++] = a; idx[o++] = b; idx[o++] = a + 1; idx[o++] = b; idx[o++] = b + 1; idx[o++] = a + 1
  }
  geo.setIndex(new THREE.BufferAttribute(idx, 1))
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
  geo.setAttribute("tone", new THREE.BufferAttribute(tone, 1))
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1000)

  // muted violet wool: deeper at the roots, softer at the fiber tips
  const C = { root: new THREE.Color("#9481bd"), base: new THREE.Color("#ab99d3"), tip: new THREE.Color("#d6cbee") }
  const fib = fiberTex()
  const shellMat = (h) => new THREE.ShaderMaterial({
    uniforms: { uH: { value: h }, uLen: { value: 0.02 }, uFib: { value: fib }, uKey: { value: keyDir }, uRoot: { value: C.root }, uBase: { value: C.base }, uTip: { value: C.tip } },
    vertexShader: `uniform float uH, uLen; attribute float tone; varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vT;
      void main(){ vec3 p = position + normal*(uH*uLen); p.z -= uH*uH*uLen*0.25; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vUv = uv; vT = tone; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D uFib; uniform float uH; uniform vec3 uKey, uRoot, uBase, uTip; varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vT;
      void main(){
        float n = texture2D(uFib, vUv + vec2(uH*0.22, uH*0.05)).r;
        float a = uH < 0.001 ? 1.0 : smoothstep(uH - 0.06, uH + 0.04, n);
        if (a < 0.03) discard;
        vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
        float wrap = clamp(dot(N, uKey)*0.55 + 0.45, 0., 1.);
        float ao = mix(0.62, 1.0, smoothstep(0., 0.8, uH));                // fibers shade each other near the core
        vec3 col = mix(uRoot, uBase, smoothstep(0., 0.55, uH));
        col = mix(col, uTip, smoothstep(0.55, 1., uH) * 0.55);
        col *= vT;
        float sheen = pow(1. - max(0., dot(N, V)), 2.5) * 0.22 * uH;     // soft fuzzy rim
        vec3 c = col * (0.62 + 0.5*wrap) * ao + sheen * uTip;
        gl_FragColor = linearToOutputTexel(vec4(c, a));
      }`,
    alphaToCoverage: true,
  })
  const pivot = new THREE.Group()
  scene.add(pivot)
  const holder = new THREE.Group()
  pivot.add(holder)
  const shells = []
  for (let s = 0; s < SHELLS; s++) {
    const m = new THREE.Mesh(geo, shellMat(s / (SHELLS - 1)))
    m.frustumCulled = false
    if (s === 0) m.castShadow = true
    holder.add(m)
    shells.push(m)
  }

  // ---- shapes ----
  let W = 1, H = 1, halfW = 5, halfH = 2.5, R0 = 1, ctr = new THREE.Vector3(), r = 0.06, Lw = 10
  function toWorld(x, y) { return new THREE.Vector3(((x / W) * 2 - 1) * halfW, -((y / H) * 2 - 1) * halfH, 0) }
  const DSS = 0.004 // dense spacing (in R0) for the flower path and the ball
  let Fp = [], Tg = [], Rb = 1, Lf = 1, ballC = new THREE.Vector3(), B0 = new THREE.Vector3(), F0 = new THREE.Vector3(), lift = 0
  // a dense yarn ball, wound from the core outward (so pulling takes the outer layers first)
  function windBall(turns) {
    const rnd = rng(23), ph = Array.from({ length: 9 }, () => rnd() * Math.PI * 2)
    const U = turns * Math.PI * 2, N = Math.round(900 * turns), raw = []
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), u = f * U
      const env = 0.22 + 0.78 * Math.cbrt(f) // volume grows with length
      // wraps that keep changing direction, like a hand-wound ball
      const ax = u * 0.163 + ph[0], ay = u * 0.097 + ph[1]
      const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay)
      let px = Math.cos(u), py = Math.sin(u) * (0.9 + 0.1 * Math.sin(u * 0.31 + ph[2])), pz = 0.18 * Math.sin(u * 2.3 + ph[3])
      let y1 = py * ca - pz * sa, z1 = py * sa + pz * ca
      let x2 = px * cb + z1 * sb, z2 = -px * sb + z1 * cb
      const wob = 1 + 0.08 * Math.sin(u * 3.7 + ph[4]) + 0.05 * Math.sin(u * 7.9 + ph[5])
      raw.push([x2 * env * wob, y1 * env * wob, z2 * env * wob])
    }
    return raw
  }
  function layout() {
    W = container.clientWidth; H = container.clientHeight
    renderer.setSize(W, H, false)
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%"
    camera.aspect = W / H; camera.updateProjectionMatrix()
    halfH = Math.tan(THREE.MathUtils.degToRad(12)) * 13; halfW = halfH * camera.aspect
    const a = opts.anchors()
    const c = toWorld(a.kx, a.ky)
    R0 = toWorld(a.kx + a.fr, a.ky).x - c.x
    ctr.set(c.x, c.y + R0 * 0.55, 0)
    r = R0 * 0.072
    lift = r * 1.05
    // flower path, finely sampled by length (local to ctr)
    const fl = flowerPath().map((p) => [p[0] * R0, p[1] * R0, p[2] * R0 + lift])
    const Fr = resample(fl, Math.round(resample(fl, 4000).L / (DSS * R0)))
    Fp = Fr.pts; Lf = Fr.L
    Lw = Lf * 1.05 // nearly all the yarn goes into the flower; only a small nub stays wound
    F0.set(Fp[0][0], Fp[0][1], Fp[0][2])
    // the ball sits beside the stem; size it, then wind exactly enough yarn for the flower
    Rb = R0 * 0.44
    B0.set(-R0 * 0.9, -R0 * 1.55, Rb)
    const per = resample(windBall(6), 3000).L / 6
    const turns = Lw / (Rb * per)
    const Tr = resample(windBall(turns), Math.round(Lw / (DSS * R0)))
    const k = Lw / Tr.L
    Tg = Tr.pts.map((p) => [p[0] * k, p[1] * k, p[2] * k])
    shells.forEach((m) => (m.material.uniforms.uLen.value = r * 0.6))
    sun.position.copy(ctr).addScaledVector(keyDir, 12)
    sun.target.position.copy(ctr)
    Object.assign(sun.shadow.camera, { left: -R0 * 3.2, right: R0 * 3.2, top: R0 * 3.2, bottom: -R0 * 3.2, near: 1, far: 30 })
    sun.shadow.camera.updateProjectionMatrix()
    pivot.position.set(ctr.x, ctr.y - R0 * 2.05, 0)
    holder.position.set(0, R0 * 2.05, 0)
    const core = r * 0.62
    for (let i = 0; i < NS; i++) {
      const s = (i / (NS - 1)) * Lw
      const tv = 0.95 + 0.05 * Math.sin(s * 3.1 / R0) + 0.03 * Math.sin(s * 11 / R0)
      for (let j = 0; j <= RAD; j++) { const v = i * (RAD + 1) + j; uvs[v * 2] = s / (2 * Math.PI * core); uvs[v * 2 + 1] = j / RAD; tone[v] = tv }
    }
    geo.attributes.uv.needsUpdate = true
    geo.attributes.tone.needsUpdate = true
    dirty = true
  }

  // ---- shape for d = how much yarn has been pulled out ----
  const X = new Float32Array(NS), Y = new Float32Array(NS), Z = new Float32Array(NS)
  const smooth = (e) => e * e * e * (e * (e * 6 - 15) + 10)
  const sampleArr = (arr, a, out) => {
    const x = Math.max(0, Math.min(arr.length - 1.001, a / (DSS * R0)))
    const i = Math.floor(x), f = x - i, p = arr[i], q = arr[i + 1]
    out[0] = p[0] + (q[0] - p[0]) * f; out[1] = p[1] + (q[1] - p[1]) * f; out[2] = p[2] + (q[2] - p[2]) * f
    return out
  }
  const tmp = [0, 0, 0], jb = [0, 0, 0]
  let th = 0, ph2 = 0
  // u = distance from the loose tip along the yarn; the ball holds u in (d, L]
  function ballPt(u, d, out) {
    sampleArr(Tg, Lw - u, tmp)
    // the ball rolls as it unwinds (two axes, so the loops visibly turn over)
    const c1 = Math.cos(th), s1 = Math.sin(th), c2 = Math.cos(ph2), s2 = Math.sin(ph2)
    let x = tmp[0] * c1 - tmp[1] * s1, y = tmp[0] * s1 + tmp[1] * c1, z = tmp[2]
    const y2 = y * c2 - z * s2, z2 = y * s2 + z * c2
    const f = d / Lw
    out[0] = ballC.x + x; out[1] = ballC.y + y2; out[2] = ballC.z + z2
    return out
  }
  function shapeAt(d, time) {
    const f = d / Lw, g = d / Lf
    th = -g * 6.5 + Math.sin(time * 0.7) * 0.03 * (1 - Math.min(1, f * 8))
    ph2 = g * 1.8
    // what's left of the ball shrinks toward the page and drifts toward the pull
    const left = Math.cbrt(Math.max(0, 1 - f))
    // the ball rolls a little toward the pull, staying on the page
    const rad = Rb * left
    ballC.set(B0.x + (F0.x - B0.x) * 0.12 * g, B0.y + (F0.y - B0.y) * 0.12 * g, rad)
    // where the yarn leaves the ball, and the taut stretch from there to the stem
    let b = 0
    ballPt(Math.min(Lw, d), d, jb)
    b = Math.hypot(jb[0] - F0.x, jb[1] - F0.y, jb[2] - F0.z)
    for (let it = 0; it < 3; it++) { ballPt(Math.min(Lw, d + b), d, jb); b = Math.hypot(jb[0] - F0.x, jb[1] - F0.y, jb[2] - F0.z) }
    const end = d + b
    for (let i = 0; i < NS; i++) {
      const u = (i / (NS - 1)) * Lw
      if (u <= d) {
        sampleArr(Fp, d - u, tmp)
        X[i] = tmp[0]; Y[i] = tmp[1]; Z[i] = tmp[2]
      } else if (u <= end) {
        // the bridge (or, at the very end, the tail being dragged out of what's left)
        const k = Math.min(1, (u - d) / (b || 1))
        const sag = Math.sin(k * Math.PI) * b * 0.06
        X[i] = F0.x + (jb[0] - F0.x) * k
        Y[i] = F0.y + (jb[1] - F0.y) * k - sag
        Z[i] = F0.z + (jb[2] - F0.z) * k
      } else {
        ballPt(u, d, tmp)
        X[i] = tmp[0]; Y[i] = tmp[1]; Z[i] = tmp[2]
      }
      if (Z[i] < r * 0.95) Z[i] = r * 0.95
    }
  }
  function commit() {
    let pnx = 0, pny = 1
    const core = r * 0.62
    for (let i = 0; i < NS; i++) {
      const a = Math.max(0, i - 1), b = Math.min(NS - 1, i + 1)
      let tx = X[b] - X[a], ty = Y[b] - Y[a], tz = Z[b] - Z[a]
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl
      let nx = ty, ny = -tx
      const nl = Math.hypot(nx, ny)
      if (nl < 1e-4) { nx = pnx; ny = pny } else { nx /= nl; ny /= nl }
      pnx = nx; pny = ny
      const bx = -tz * ny, by = tz * nx, bz = tx * ny - ty * nx
      // the very ends taper a little, like a cut wool end
      const dEnd = Math.min(i, NS - 1 - i) * (Lw / (NS - 1)), q = Math.max(0, 1 - dEnd / core), endT = Math.sqrt(Math.max(0, 1 - q * q))
      for (let j = 0; j <= RAD; j++) {
        const an = (j / RAD) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an)
        const vx = ca * nx + sa * bx, vy = ca * ny + sa * by, vz = sa * bz
        const v = (i * (RAD + 1) + j) * 3
        const sgn = i < NS / 2 ? -1 : 1
        pos[v] = X[i] + vx * core * endT; pos[v + 1] = Y[i] + vy * core * endT; pos[v + 2] = Z[i] + vz * core * endT
        let mx = vx * endT + tx * q * sgn, my = vy * endT + ty * q * sgn, mz = vz * endT + tz * q * sgn
        const ml = Math.hypot(mx, my, mz) || 1
        nor[v] = mx / ml; nor[v + 1] = my / ml; nor[v + 2] = mz / ml
      }
    }
    geo.attributes.position.needsUpdate = true
    geo.attributes.normal.needsUpdate = true
  }

  let prog = 0, target = 0, dirty = true, paused = null
  const pointer = { x: 0 }
  addEventListener("pointermove", (e) => (pointer.x = e.clientX / innerWidth - 0.5))
  const clock = new THREE.Clock()
  layout()
  function frame() {
    const dt = Math.min(0.05, clock.getDelta()), time = clock.elapsedTime
    if (paused == null && prog !== target) {
      prog = Math.min(target, prog + dt / 4.8)
      opts.onProgress && opts.onProgress(prog)
    }
    const q = paused != null ? paused : prog
    const p = 0.55 * q + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * q))
    if (dirty || p < 1 || prog === 0) {
      shapeAt(p * Lf, time)
      commit()
      dirty = false
    }
    holder.position.set(ctr.x - pivot.position.x, ctr.y - pivot.position.y, 0)
    // subtle, playful sway once it's a flower
    const sway = p >= 1 ? Math.sin(time * 0.9) * 0.018 + pointer.x * 0.05 : 0
    pivot.rotation.z += (sway - pivot.rotation.z) * Math.min(1, dt * 3)
    renderer.render(scene, camera)
    requestAnimationFrame(frame)
  }
  frame()
  return {
    solve() { target = 1 },
    setProgress(v) { paused = null; prog = target = v; dirty = true; opts.onProgress && opts.onProgress(v) },
    hold(v) { paused = v; dirty = true },
    get progress() { return prog },
    isOverKnot(x, y) {
      const rc = container.getBoundingClientRect(); W = rc.width; H = rc.height
      const w = toWorld(x - rc.left, y - rc.top)
      return Math.hypot(w.x - (ctr.x + B0.x), w.y - (ctr.y + B0.y)) < Rb * 1.2
    },
    resize: layout,
  }
}
