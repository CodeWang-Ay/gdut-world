import {rideKind} from './profile.js'

// Wrap the existing campus entry points. Arrive on a validated local floor
// first, then mount at rest using the destination's ordinary collision checks.
export function gameTravel(campus, game) {
  return {
    ...campus,
    profile:game.profile,
    ride:() => rideKind(game.ride()),
    enter(mode, state, profile, ride) {
      game.restore(profile)
      campus.enter(mode, state)
      if (mode === 'drive' && rideKind(ride)) game.mount(ride,profile?.cockpit===true)
    }
  }
}
