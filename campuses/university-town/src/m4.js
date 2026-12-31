import {makeSportback} from './a5Sportback.js'
import {m4Cabin} from './m4Cabin.js'

// Share the driving envelope while lofting a separate two-door body.
export {carLength,wheelbase} from './a5Sportback.js'

export function makeM4(parent,studio=false){
  return makeSportback(parent,{
    studio,
    name:'宝马 M4 Competition',
    paint:0xb5c6dc,paintLabel:'冰川蓝灰',coat:.88,
    roof:0x14171b,mirror:0x12161a,
    glow:0xe1edfb,low:0x8998ad,boxGlow:0x9caec3,
    grille:'m4',model:'M4',drive:'Competition',
    modelColor:'#f8fafc',modelBg:'#15191e',driveColor:'#f8fafc',driveBg:'#15191e',driveWidth:.2,
    detailName:'双肾格栅与四出排气',
    wheelName:'19 英寸 · M 双辐锻造轮毂',spokeColor:0x16191e,spokeTip:0x626974,
    cabin:m4Cabin
  })
}
