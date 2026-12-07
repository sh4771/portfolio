import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { Vector3 } from 'three'
import { anchors } from '../store'

let seq = 0

/**
 * DOM element pinned to an authored 3D point. The Director projects it each
 * frame; scale follows distance (perspective scaling) within clamped limits so
 * text never becomes unreadable. With `edge`, an off-screen anchor collapses
 * into a small arrow at the edge of the view.
 */
export function Anchor({
  world, refDist = 4, edge = false, minScale = 0.7, maxScale = 1.25, className = '', target, edgeLabel, children,
}: {
  world: () => Vector3 | null
  refDist?: number
  edge?: boolean
  minScale?: number
  maxScale?: number
  className?: string
  target?: string
  edgeLabel?: string
  children: ReactNode
}) {
  const key = useRef(`a${++seq}`)
  const worldRef = useRef(world)
  worldRef.current = world
  const cfg = useRef({ refDist, edge, minScale, maxScale })
  cfg.current = { refDist, edge, minScale, maxScale }
  const ref = useCallback((el: HTMLDivElement | null) => {
    if (el) {
      el.style.visibility = 'hidden'
      anchors.set(key.current, {
        el, world: () => worldRef.current(),
        get refDist() { return cfg.current.refDist }, get edge() { return cfg.current.edge },
        get minScale() { return cfg.current.minScale }, get maxScale() { return cfg.current.maxScale },
      } as any)
    } else anchors.delete(key.current)
  }, [])
  useEffect(() => () => { anchors.delete(key.current) }, [])
  return (
    <div ref={ref} className={`anchor ${className}`} data-target={target}>
      <div className="a-in">{children}</div>
      {edge && (
        <div className="edge" aria-hidden>
          <span className="edge-arrow">➜</span>
          {edgeLabel && <span className="edge-label">{edgeLabel}</span>}
        </div>
      )}
    </div>
  )
}
