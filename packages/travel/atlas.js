// Use the same floor, boundary, water and collision checks as a walking step.
// The saved height distinguishes stacked floors at the same horizontal point.
export function restoreWalk(nav, state) {
  if (!state) return null
  const {x, y, z, yaw, pitch} = state
  if (![x, y, z, yaw, pitch].every(Number.isFinite) || pitch < -1.28 || pitch > 1.33) return null
  const floor = nav.level(x, z, y)
  if (!Number.isFinite(floor) || Math.abs(y - floor) > .05) return null
  return {x, y: floor, z, yaw, pitch}
}

export function atlasTravel(walker, sites, enterWalk, showOverview) {
  const gate = sites.find(site => site.id === 'gate')
  return {
    enter(mode, state) {
      if (mode === 'overview') {
        if (walker.active) walker.exit()
        else showOverview()
        return
      }
      enterWalk(mode === 'opening' ? state : 'gate', mode === 'resume' ? state : null)
    },
    snapshot() {
      // A vehicle centre is not necessarily a safe place to resume on foot.
      const p = walker.walkingPoint || walker.position
      if (!p) return null
      const {x, y, z, yaw, pitch} = p
      return {x, y, z, yaw, pitch, view: p.view || walker.view || ''}
    },
    nearGate() {
      const p = walker.position
      // Include the stepped-back portrait view as well as the gate itself.
      return !!p && Math.hypot(p.x - gate.x, p.z - gate.z) <= 28
    },
  }
}
