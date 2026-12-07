import type { Phase } from '../machine'

type Note = { t: string; d: string }

/** Design-rationale annotations per state. Statements describe this prototype's decisions, not research findings. */
export const RATIONALE: Record<Phase, Note[]> = {
  tutorial: [
    { t: 'Same product, new medium.', d: 'The XR walk follows the Along app screen for screen: check-in, destination, route, sidequests, active journey, capture, Lolo grew, journey memory.' },
    { t: 'Inputs are labelled as simulated.', d: 'Pointer stands in for eye gaze and click for a temple tap, so nobody mistakes this for real eye tracking.' },
  ],
  activating: [
    { t: 'Putting on glasses is an optical event.', d: 'The world comes into focus first. The interface arrives last, small and at the edges.' },
    { t: 'Lolo wakes after the world does.', d: 'The companion follows your attention instead of competing for it.' },
  ],
  checkin: [
    { t: '01 Daily check-in, as a spatial panel.', d: 'Same copy, chips and buttons as the app. The panel is world-locked where you were looking, so you can look past it at the street.' },
    { t: 'Lolo speaks in the app’s bubble.', d: 'Subtle fill, 16 px radius, a tail corner toward Lolo. In XR Lolo floats at the panel’s edge instead of sitting inside it.' },
  ],
  destination: [
    { t: '02 Search destination, without typing.', d: 'Saved and recent places appear as results and as pins in the street. Looking at either one and tapping picks it.' },
  ],
  route: [
    { t: '03 Route preview on the ground.', d: 'The direct route is drawn as faint yellow chevrons on the pavement before you commit, like the route line on the app’s map.' },
  ],
  sidequests: [
    { t: '04 Sidequests (3+), pinned in place.', d: 'Each suggestion is pinned to the real thing in the street and listed in the panel. Add or skip from either. Your destination stays the same either way.' },
    { t: 'Each row says what it means for Lolo.', d: 'As in the app: “Vintage · Lolo’s glasses 2/3”. Wildcards say so.' },
  ],
  navigating: [
    { t: '06 Active journey: two colours on the ground.', d: 'Purple dots lead to a sidequest, yellow chevrons lead to your destination. The same split as the app’s map.' },
    { t: 'You walk; the photo responds.', d: 'The panorama is projected onto a ground plane and a facade sphere, so stepping forward slides the pavement under you. Head bob, sway and footsteps are locked to your stride.' },
    { t: 'Progress needs intent.', d: 'Walking counts only when you face the path, so turning to look around is free and never moves the plan.' },
  ],
  atStop: [
    { t: 'I’m here / Skip stop.', d: 'The app’s two buttons, pinned beside the place itself. Nothing is collected until you say you’re here.' },
  ],
  capture: [
    { t: '07 Capture a moment.', d: 'Place, Photo or Note, then Save moment. A photo fires the shutter; every moment lands in today’s journey memory.' },
  ],
  crossing: [
    { t: 'Quiet near traffic.', d: 'At the crossing everything hides, including Lolo. This is a scripted moment, not a safety system.' },
  ],
  arrival: [
    { t: '07b Lolo grew.', d: 'The celebration and growth card follow the app: the new trait, progress to the next stage, and what each kind of place is building toward.' },
  ],
  summary: [
    { t: '08 Journey memory saved.', d: 'Two tabs, as in the collection: Journeys is what you experienced, Lolo is who you became.' },
  ],
}
