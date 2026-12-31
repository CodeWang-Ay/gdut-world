// A narrow desktop window or a touchscreen laptop should keep desktop graphics.
export function isMobileDevice(nav) {
  return !!nav && (nav.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod/i.test(nav.userAgent) ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1))
}
export const mobile = isMobileDevice(globalThis.navigator)
