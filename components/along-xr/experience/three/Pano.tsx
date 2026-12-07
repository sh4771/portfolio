import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  BackSide, EquirectangularReflectionMapping, LinearFilter, LinearMipmapLinearFilter, PMREMGenerator, RepeatWrapping,
  ShaderMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, VideoTexture, type Mesh,
} from 'three'
import { SCENES, type SceneId } from '../scenes'
import { rig, setState, getState } from '../store'

/** User-supplied 360° footage (file input) overrides the authored panorama. */
export const custom: { tex: Texture | null; scene: SceneId | null } = { tex: null, scene: null }

async function loadFirst(sources: string[]): Promise<{ tex: Texture; src: string } | null> {
  const loader = new TextureLoader()
  for (const src of sources) {
    try {
      const tex = await loader.loadAsync(src)
      return { tex, src }
    } catch { /* try next */ }
  }
  return null
}

function prep(t: Texture) {
  t.colorSpace = SRGBColorSpace
  t.wrapS = RepeatWrapping
  // mipmaps + trilinear: removes the shimmer on fine detail (railings, windows) while walking
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 16
  t.needsUpdate = true
  return t
}

export function usePanoTextures() {
  const [tex, setTex] = useState<Partial<Record<SceneId, Texture | null>>>({})
  useEffect(() => {
    let alive = true
    ;(Object.keys(SCENES) as SceneId[]).forEach(async (id) => {
      // optional manifest lets you swap in 4k/8k/16k CC0 panoramas without code changes
      let srcs = SCENES[id].sources
      try {
        const m = await (await fetch(`${'/along-xr/'}env/manifest.json`)).json()
        if (Array.isArray(m?.[id])) srcs = [...m[id].map((f: string) => `${'/along-xr/'}env/${f}`), ...srcs]
      } catch { /* manifest optional */ }
      const r = await loadFirst(srcs)
      if (!alive) return
      setTex((p) => ({ ...p, [id]: r ? prep(r.tex) : null }))
      setState({ envStatus: { ...getState().envStatus, [id]: r ? r.src.split('/').pop()! : 'unavailable: gradient fallback' } })
    })
    return () => { alive = false }
  }, [])
  return tex
}

/**
 * Ground-projected panorama. The photo was captured from one point (the
 * origin), at eye height. Instead of painting it on an infinitely far sphere,
 * every view ray from the *current* head position is intersected with the
 * ground plane (y = -eye) and a world sphere of the scene's authored radius,
 * and the photo is sampled in the direction of that hit from the capture
 * point. Walking therefore produces real parallax: the pavement slides under
 * you and near facades grow, while the sky stays put.
 */
const vert = /* glsl */ `
varying vec3 vWorld;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

const frag = /* glsl */ `
uniform sampler2D uTex; uniform float uHas; uniform float uBlur; uniform float uExposure;
uniform vec3 uCam; uniform float uEye; uniform float uRadius; uniform vec2 uTexel;
uniform float uSharpen; uniform float uTime; uniform float uTurn; uniform float uGrain; uniform vec3 uGrade;
varying vec3 vWorld;
vec2 toUv(vec3 d){ d = normalize(d); return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y,-1.0,1.0)) * 0.31830989 + 0.5); }
float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 samp(vec2 uv){ return texture2D(uTex, uv).rgb; }
void main(){
  vec3 d = normalize(vWorld - uCam);
  // world sphere around the capture point
  float b = dot(uCam, d);
  float c = dot(uCam, uCam) - uRadius * uRadius;
  float tS = -b + sqrt(max(b * b - c, 0.0));
  float t = tS;
  // ground plane, blended in softly near the horizon so there is no seam
  if (d.y < -0.0001) {
    float tG = (-uEye - uCam.y) / d.y;
    t = min(tS, tG);
  }
  vec3 hit = uCam + d * t;
  vec2 uv = toUv(hit);
  vec3 col;
  if (uHas < 0.5) {
    float h = uv.y;
    col = mix(vec3(0.46,0.42,0.38), vec3(0.93,0.91,0.86), smoothstep(0.35, 0.62, h));
    col = mix(col, vec3(0.80,0.84,0.90), smoothstep(0.62, 0.95, h));
  } else {
    col = samp(uv);
    // unsharp mask: recovers edge contrast lost in the 2k source
    vec3 n = samp(uv + vec2(uTexel.x, 0.0)) + samp(uv - vec2(uTexel.x, 0.0)) + samp(uv + vec2(0.0, uTexel.y)) + samp(uv - vec2(0.0, uTexel.y));
    col = max(col + (col - n * 0.25) * uSharpen, 0.0);
    // turning blur: the eye smears horizontally on fast head turns
    if (abs(uTurn) > 0.0005) {
      vec3 acc = col; float w = 1.0;
      for (int i = 1; i <= 8; i++) {
        float k = float(i) / 8.0;
        acc += samp(uv + vec2(uTurn * k, 0.0)); w += 1.0;
      }
      col = acc / w;
    }
    if (uBlur > 0.001) {
      vec3 acc = col; float w = 1.0;
      for (int i = 0; i < 28; i++) {
        float a = float(i) * 2.39996;
        float r = sqrt(float(i) + 0.5) / 5.3;
        vec2 o = vec2(cos(a), sin(a) * 2.0) * r * uBlur * 0.009;
        acc += samp(uv + o); w += 1.0;
      }
      col = acc / w;
    }
  }
  col *= uExposure;
  // gentle grade: lift crushed shadows, soft shoulder on highlights, warm/cool balance per scene
  col = col * uGrade;
  // filmic-ish S: keeps blacks, opens deep shadows a touch, rolls off highlights
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.18);
  col += 0.012 * (1.0 - smoothstep(0.0, 0.18, col));
  col = col / (1.0 + 0.1 * col) * 1.1;
  // sensor grain, keeps the soft photo from looking like a flat texture
  float g = hash(gl_FragCoord.xy + fract(uTime * 7.31) * 517.0) - 0.5;
  col += g * uGrain * (0.6 + 0.4 * (1.0 - dot(col, vec3(0.33))));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

/** Environment map for physically lit objects (Lolo), made from the same panorama. */
function useSceneEnvironment(tex: Texture | null) {
  const { gl, scene } = useThree()
  useEffect(() => {
    if (!tex || tex instanceof VideoTexture || !(tex.image as any)?.width) return
    const pm = new PMREMGenerator(gl)
    const src = tex.clone()
    src.mapping = EquirectangularReflectionMapping
    src.colorSpace = SRGBColorSpace
    src.needsUpdate = true
    const rt = pm.fromEquirectangular(src)
    scene.environment = rt.texture
    scene.environmentIntensity = 0.9
    return () => { if (scene.environment === rt.texture) scene.environment = null; rt.dispose(); pm.dispose(); src.dispose() }
  }, [tex, gl, scene])
}

export function Pano({ scene, textures }: { scene: SceneId; textures: Partial<Record<SceneId, Texture | null>> }) {
  const { camera } = useThree()
  const mesh = useRef<Mesh>(null!)
  const mat = useMemo(() => new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, side: BackSide, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: {
      uTex: { value: null }, uHas: { value: 0 }, uBlur: { value: 1 }, uExposure: { value: 0 },
      uCam: { value: new Vector3() }, uEye: { value: 1.6 }, uRadius: { value: 14 }, uTexel: { value: new Vector2(1 / 2048, 1 / 1024) },
      uSharpen: { value: 0.55 }, uTime: { value: 0 }, uTurn: { value: 0 }, uGrain: { value: 0.03 }, uGrade: { value: new Vector3(1, 1, 1) },
    },
  }), [])
  const active = custom.tex && custom.scene === scene ? custom.tex : textures[scene] ?? null
  useSceneEnvironment(active)
  const last = useRef({ yaw: 0 })
  useFrame((st, dt) => {
    const t = custom.tex && custom.scene === scene ? custom.tex : textures[scene] ?? null
    const S = SCENES[scene]
    const u = mat.uniforms
    u.uTex.value = t
    u.uHas.value = t ? 1 : 0
    const img = t?.image as { width?: number; height?: number; videoWidth?: number; videoHeight?: number } | undefined
    const w = img?.width || img?.videoWidth || 2048, h = img?.height || img?.videoHeight || 1024
    u.uTexel.value.set(1 / w, 1 / h)
    // less sharpening on bigger sources: they already have the detail
    u.uSharpen.value = getState().reduced ? 0.35 : w >= 4096 ? 0.25 : 0.6
    u.uBlur.value = rig.blur
    u.uExposure.value = rig.exposure * S.exposure * (1 - rig.fade * 0.85)
    u.uRadius.value = S.radius
    u.uGrade.value.set(S.grade[0], S.grade[1], S.grade[2])
    u.uTime.value = st.clock.elapsedTime
    u.uGrain.value = getState().reduced ? 0.012 : 0.028
    // head-turn speed → horizontal smear (in uv units), only on fast turns
    const dy = Math.atan2(Math.sin(rig.yaw - last.current.yaw), Math.cos(rig.yaw - last.current.yaw))
    last.current.yaw = rig.yaw
    const vel = dt > 0 ? dy / dt : 0
    const smear = Math.abs(vel) > 1.2 && !getState().reduced ? -Math.sign(vel) * Math.min(0.006, (Math.abs(vel) - 1.2) * 0.0025) : 0
    u.uTurn.value += (smear - u.uTurn.value) * Math.min(1, dt * 12)
    u.uCam.value.copy(camera.position)
    mesh.current.position.copy(camera.position)
  })
  return (
    <mesh ref={mesh} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[50, 96, 48]} />
    </mesh>
  )
}
