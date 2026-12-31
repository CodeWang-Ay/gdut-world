// Use the hull's number and paint on both faces of the berth sign.
const colours=[0x13797d,0xb94434,0xd78a1e,0x2869aa]
export const boatColour=i=>colours[i%colours.length]
export const boatNumber=i=>String(i+1).padStart(2,'0')
