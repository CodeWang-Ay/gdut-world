import {findCampus} from '../packages/travel/campuses.js'

export async function phoneShare(page, request = fetch) {
  const {protocol, hostname, origin, pathname, hash} = page
  if (!/^https?:$/.test(protocol)) return null

  // A phone cannot use the desktop's loopback address. Only the local
  // launcher knows which LAN interface and port are actually listening.
  if (/(^|\.)localhost\.?$/.test(hostname) || ['[::1]', '0.0.0.0', '[::]'].includes(hostname) ||
      /^127\.\d+\.\d+\.\d+$/.test(hostname)) {
    try {
      const response = await request('/api/mobile')
      const info = response.ok && await response.json()
      return info?.url && info.image ? {...info, lan:true} : null
    } catch {
      return null // A static local preview has no sharing endpoint.
    }
  }

  // Share the actual deployment path and recognized campus links, without
  // forwarding query parameters or arbitrary fragments to another device.
  const url = origin + pathname + (findCampus(hash.slice(1)) ? hash : '')
  const lan = /^(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(hostname) ||
    hostname.endsWith('.local')
  return {url, lan}
}
