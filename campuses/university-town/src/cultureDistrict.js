import {palms} from './palms.js'
import {buildCultureCenter} from './cultureCenter.js'
import {onApproach,stairAt} from './cultureSteps.js'
import {buildCultureGarden,heightAt} from './cultureGarden.js'
import {buildCultureStand,standRouteHeight} from './cultureStand.js'
import {buildNorthTrack} from './northTrack.js'
import {northField} from './sportsPlan.js'

const [cx,cz,width,depth]=northField
const field=(x,z)=>Math.abs(x-cx)<=width/2&&Math.abs(z-cz)<=depth/2
export const inCulture=(x,z)=>x>=682&&x<=991&&z>=452&&z<=612
export const cultureView=(x,z)=>x>678&&x<1010&&z>450&&z<615

// Elevation for the navigation chevrons, independent of the player's
// current level. The same profiles drive the walkable steps.
export function routeHeight(x,z){
  if(field(x,z))return .057
  if(x>=690&&x<=710.5)return standRouteHeight(x,z)
  if(x>=927)return heightAt(x,z-531)
  if(onApproach(x,z))return stairAt(x,z)
  return 0
}
export function buildCultureDistrict(scene){
  const hall=buildCultureCenter(scene),garden=buildCultureGarden(scene)
  const track=buildNorthTrack(scene),stand=buildCultureStand(scene),trees=palms(scene,'文化活动中心 · 椰林道',[469,484.3,495,503,510,523,539,552,559,567,575,588].map(z=>[988.4,z]))
  function height(x,z,prev=0,r=.235){
    if(!inCulture(x,z))return 0
    if(track.blocked(x,z,r)||trees.blocked(x,z,r))return null
    let y
    if(x<=710.5)y=stand.height(x,z,prev,r)
    else if(field(x,z))y=.057
    else if(x>=927)y=garden.height(x,z,prev,r)
    else y=hall.height(x,z,prev,r)
    return y!==null&&Math.abs(y-prev)<.245?y:null
  }
  return {height,update:track.update,trees:garden.trees}
}
