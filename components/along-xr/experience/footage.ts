import { LinearFilter, RepeatWrapping, SRGBColorSpace, Texture, VideoTexture } from 'three'
import { custom } from './three/Pano'
import { getState } from './store'

/**
 * Load user-provided 360° (equirectangular, 2:1) footage from a local file.
 * It replaces the current scene's panorama for this session only; the file
 * never leaves the browser.
 */
export async function loadCustomFootage(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  let tex: Texture
  let w = 0, h = 0
  try {
    if (file.type.startsWith('video')) {
      const v = document.createElement('video')
      v.src = url; v.loop = true; v.muted = true; v.playsInline = true; v.crossOrigin = 'anonymous'
      await v.play()
      w = v.videoWidth; h = v.videoHeight
      tex = new VideoTexture(v)
    } else {
      const img = new Image()
      img.src = url
      await img.decode()
      w = img.naturalWidth; h = img.naturalHeight
      tex = new Texture(img)
    }
  } catch {
    return 'Couldn’t read that file'
  }
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = RepeatWrapping
  tex.minFilter = LinearFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  custom.tex = tex
  custom.scene = getState().ctx.scene
  const ratio = w / Math.max(1, h)
  return Math.abs(ratio - 2) < 0.15 ? `Loaded ${w}×${h} for this scene. Anchors stay at authored spots` : `Loaded, but it isn’t 2:1 (${w}×${h}) so it will look stretched`
}
export const _r = { RepeatWrapping, LinearFilter }
