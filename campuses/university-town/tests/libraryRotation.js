// The library is rotated 90° clockwise in plan so its south/photo front
// faces east. These helpers rotate old test-frame points into that frame.
export const libraryTurn = Math.PI/2
export const rotatePoint = (x, z) => [1115 + (z - 726.2), 726.2 - (x - 1115)]
export const rotateDirection = (dx, dz) => [dz, -dx]
