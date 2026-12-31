import {mergeProfile} from '../profile/profile.js'
import {findCampus} from './campuses.js'

const prefix = 'gdut-online.travel.v1.'
export function journal(storage) {
  const memory = new Map()
  let durable = true
  function read(key) {
    if (memory.has(key)) return memory.get(key)
    try { return JSON.parse(storage().getItem(prefix + key)) }
    catch { return null }
  }
  function write(key, value) {
    memory.set(key, value)
    try { storage().setItem(prefix + key, JSON.stringify(value)) }
    catch { durable = false }
  }
  return {
    profile: () => mergeProfile(null, read('profile')),
    sync(profile) {
      const old = read('profile')
      const next = mergeProfile(old, profile)
      if (JSON.stringify(old) !== JSON.stringify(next)) write('profile', next)
    },
    last: () => findCampus(read('last')),
    position(id) {
      const value = read(id)
      return findCampus(id) && Number.isFinite(value?.x) && Number.isFinite(value?.z) ? value : null
    },
    visited: id => !!read('seen.' + id),
    arrive(id) {
      if (!findCampus(id)) return
      write('last', id)
      write('seen.' + id, true)
    },
    record(id, position) {
      // Overview, racing and other temporary states must not clear a walking save.
      if (findCampus(id) && Number.isFinite(position?.x) && Number.isFinite(position?.z)) write(id, position)
    },
    get durable() { return durable }
  }
}
