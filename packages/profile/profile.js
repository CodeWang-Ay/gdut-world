// Only these settings travel. World coordinates, races, parked vehicles and
// unfinished actions belong to their campus and never enter this document.
import {mergeResults} from './results.js'
import {mergeVaults} from './vault.js'
import {campusSpots} from './landmarks.js'
import {campuses} from '../travel/campuses.js'
import {finishes, restoreFinish, stock} from '../vehicles/finishes.js'

export const townIds = ['south-gate','east-eight-532','second-dining','library-arch',
  'basketball-court','lab-bridge','sixth-balcony','admin-terrace']
// Keep the original "town" and "longdong" keys so existing v1 saves load
// unchanged. New atlas collections use their travel IDs, never global spot IDs.
export const albums = campuses.map(({id,name}) => {
  const key = id === 'university-town' ? 'town' : id
  const ids = key === 'town' ? townIds : campusSpots[id].map(s => s.id)
  return {id,name,key,ids}
})
export const longdongIds = albums.find(album => album.id === 'longdong').ids
export const sharedCampus = id => albums.some(album => album.id === id)
export const rideKind = kind => kind === 'car' || kind === 'bike' ? kind : null
export const unlocked = p => p.quiz === true || albums.some(({key,ids}) =>
  ids.length && Array.isArray(p[key]) && ids.every(id => p[key].includes(id)))

function union(ids, a, b) {
  return ids.filter(id => (Array.isArray(a) && a.includes(id)) || (Array.isArray(b) && b.includes(id)))
}

export function restoreGarage(value, canRace) {
  const cars = {}
  for (const id of Object.keys(finishes)) {
    // Copy known fields only. Older bikes and convertibles lacked some options.
    const v = restoreFinish(id, value?.cars?.[id])
    cars[id] = stock(id)
    for (const key of Object.keys(cars[id])) if (v[key] !== undefined) cars[id][key] = v[key]
  }
  if (cars.mx5.lights === 'closed') cars.mx5.lights = 'off'
  const selected = value?.selected
  const car = selected === 'bike' ? value.lastCar : selected
  const lastCar = typeof car === 'string' && Object.hasOwn(cars, car) && car !== 'bike' &&
    (car !== 'fsae' || canRace) ? car : 'a5'
  return {cars, lastCar, selected:selected === 'bike' ? 'bike' : lastCar}
}

// Collections grow by set union. An untouched garage stays absent so arriving
// from a new campus cannot reset an existing university-town save.
export function mergeProfile(old, incoming) {
  const next = {quiz:old?.quiz === true || incoming?.quiz === true}
  for (const {key,ids} of albums) next[key] = union(ids, old?.[key], incoming?.[key])
  for (const key of ['firstPerson','cockpit','night','sound']) {
    const v = typeof incoming?.[key] === 'boolean' ? incoming[key] : old?.[key]
    if (typeof v === 'boolean') next[key] = v
  }
  const results = mergeResults(old?.results, incoming?.results)
  if (Object.keys(results).length) next.results = results
  const vaults = mergeVaults(old?.vaults, incoming?.vaults)
  if (Object.keys(vaults).length) next.vaults = vaults
  const garage = incoming?.garage?.cars ? incoming.garage : old?.garage
  if (garage?.cars) next.garage = restoreGarage(garage, unlocked(next))
  return next
}
