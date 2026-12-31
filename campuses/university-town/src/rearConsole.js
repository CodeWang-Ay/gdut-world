import {parts} from './vehicleParts.js'
import {finishTrim} from './cabinTrim.js'

// Continue the existing centre armrest down to the transmission tunnel.
// The two decks end at slightly different offsets and heights.
export function rearConsole(cab,m4){
  const trim=parts(cab,(m4?'M4':'A5')+' · 后排出风口与充电接口',.16)
  const x=m4?-.023:.007,z=m4?.542:.507
  const black=0x101115,coal=0x25262b,silver=m4?0x999ea4:0xc4c5c7
  const box=(col,dx,y,dz,w,h,d,r=0)=>trim.box(col,x+dx,y,z+dz,w,h,d,r)
  box(black,0,.242,.12,.216,.119,.49,.036)
  box(coal,0,.394,-.057,.234,.336,.15,.038)
  box(black,0,.43,.014,.203,.209,.026,.012)
  box(silver,0,.474,.027,.186,.085,.008,.004)
  box(black,0,.474,.031,.18,.08,.008,.004)
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++)box(0x3b3b40,s*.046,.474+i*.013,.036,.078,.004,.012,.001)
    box(silver,s*.046,.474,.043,.032,.007,.007,.002)
    box(coal,s*.057,.384,.028,.038,.021,.008,.003)
    box(s===1?0x619eda:0xdd614a,s*.057,.384,.033,.015,.002,.002)
    if(s<0)box(0xdd614a,s*.057,.384,.033,.002,.012,.002)
    box(0x757880,s*.03,.303,.021,.028,.013,.01,.005)
    box(black,s*.03,.303,.026,.022,.008,.007,.003)
  }
  box(coal,0,.475,.036,.01,.076,.011,.004)
  box(0x565960,0,.385,.028,.046,.02,.015,.006)
  for(let j=-4;j<=4;j++)box(silver,j*.004,.385,.036,.001,.014,.003)
  finishTrim(trim,.51,.38,'outgoingLight*=.45+.39*smoothstep(.25,.52,localTrim.y);')
}
