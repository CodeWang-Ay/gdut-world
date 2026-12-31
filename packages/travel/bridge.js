// Each campus can still run alone. Only the launcher owns cross-campus storage,
// including on file://, where two neighbouring documents may have different origins.
export const channel = 'gdut.travel.v1'
export function connectTravel(campus, showOpening) {
  if (parent === window || new URLSearchParams(location.search).get('shuttle') !== '1') return false
  const target = location.protocol === 'file:' ? '*' : location.origin
  function send(type, payload = {}) {
    parent.postMessage({channel, type, ...payload}, target)
  }
  let starting = false, entered = false, previous
  function report(type = 'position') {
    const position = campus.snapshot()
    const near = !!campus.nearGate()
    const profile = campus.profile?.(), ride = campus.ride?.()
    const key = JSON.stringify([near, position, profile, ride])
    if (type !== 'position' || previous !== key) send(type, {near, position, profile, ride})
    previous = key
  }
  addEventListener('message', async event => {
    if (event.source !== parent || !sameSite(event) || event.data?.channel !== channel) return
    const {type, mode, state} = event.data
    if (type === 'enter' && !starting) {
      starting = true
      try {
        // Only a confirmed departure may update the journal or start travel.
        let destination = state
        if (mode === 'opening') {
          destination = await new Promise(launch => {
            showOpening(launch, () => send('opening-cancel'))
            send('opening-shown')
          })
        }
        await campus.enter(mode, destination, event.data.profile, event.data.ride)
        entered = true
        // Let the new view render before dropping the loading screen.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          report('ready')
          setInterval(() => report(), 900)
        }))
      } catch (error) {
        console.error(error)
        send('failed')
      }
    } else if (type === 'leave' && entered) {
      const reason = campus.blocked?.()
      if (reason) send('blocked', {reason})
      else report('depart')
    }
  })
  addEventListener('keydown', event => {
    if (!entered || event.code !== 'Digit9' || event.repeat || event.altKey || event.metaKey || event.ctrlKey ||
        document.querySelector('dialog[open]') || event.target.closest?.('input,textarea,select,[contenteditable]')) return
    event.preventDefault()
    event.stopImmediatePropagation()
    send('menu')
  }, true)
  addEventListener('blur', () => { if (entered) report() })
  send('hello')
  return true
}

// Opaque file origins are serialized differently by browser engines.
export function sameSite(event) {
  return event.origin === location.origin ||
    (location.protocol === 'file:' && ['null', 'file://'].includes(event.origin))
}
