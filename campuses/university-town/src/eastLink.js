import * as T from 'three'
import {boxKit,stone,paint,grain,randomSource} from './materials.js'
import {placard} from './staircase.js'
import {EAST_END as inner,DEPTH as depth} from './galleries.js'
import {LINK_X as mid,LINK_END as end,EAST_DECK,STOREY} from './eastPaths.js'
import {eastRowScale,eastCourts,eastEightNorth} from './eastDirectory.js'

// The ground-floor walls stop at the end of East 8. The bay underneath
// the bridge to East 7 stays open in both directions.
const left=35.34, right=39.56
const slab='#e4d4b4',column='#f4e3c2',metal='#63928b',trim='#b7aa8e'
const outer=39.8,center=(inner+outer)/2
function arcade(b,line,start,finish,spans){
  const d=finish-start, center=(finish+start)/2
  const levels=[EAST_DECK]
  for(let k=0;k<=spans;k++){
    const z=start+.17+(d-.34)*k/spans
    for(const x of [left,right]){
      line(column,[x,0,z],[x,levels.at(-1)-.03,z],.234)
      for(const y of levels)line(slab,[x,y-.62,z],[x,y-.41,z],.32)
      line(trim,[x,0,z],[x,.22,z],.261)
    }
    for(const y of levels)b(slab,mid,y-.36,z,4.56,.41,.47)
  }
  for(const y of levels){
    b(trim,mid,y-.185,center,4.66,.37,d)
    for(const x of [left,right]){
      b(slab,x,y-.208,center,.481,.678,d)
      for(let i=0;i<4;i++)line(metal,[x,y+.30+.238*i,start],[x,y+.30+.238*i,finish],.041)
      for(let k=0;k<=spans;k++)b(metal,x,y+.56,start+(finish-start)*k/spans,.068,1.08,.069)
    }
  }
}
// Muted square ceramic paving, with the same dark joints and warm trim as
// the west terrace. The outer curb has two tile courses across its width.
function terraceTiles(){
  const rnd=randomSource(861),map=paint(512,512,(c,w,h)=>{
    c.fillStyle='#514942';c.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
      c.fillStyle='#d2bfae';c.fillRect(x+3,y+3,61,61)
      c.fillStyle='rgba(77,52,36,'+rnd()*.16+')';c.fillRect(x+3,y+3,61,61)
      c.fillStyle='#fffef256';c.fillRect(x+3,y+3,61,1)
      c.fillStyle='#342b2533';c.fillRect(x+63,y+3,1,61)
    }
    grain(c,w,h,rnd,21)
  })
  return (columns,rows)=>{
    const pattern=map.clone()
    pattern.repeat.set(columns/8,rows/8)
    return new T.MeshStandardMaterial({map:pattern,roughness:.76})
  }
}

export function balconies(b,line,sharedDeck){
  const width=outer-inner,railX=outer-.16,ends=[.145,depth-.145]
  const rail=new T.MeshStandardMaterial({color:'#346158',metalness:.33,roughness:.29})
  const tile=terraceTiles()
  const floor=tile(28,170),curb=tile(2,170),short=tile(26,2),face=tile(166,1)
  const clay='#bd8771',cream='#ece0bf'
  const light=new T.MeshBasicMaterial({color:'#fff4da'})
  function post(x,y,z){
    b(rail,x,y+.642,z,.075,1.002,.091)
    b(rail,x,y+.177,z,.126,.029,.144)
  }
  // The shared third-floor deck has its own continuous outer rail.
  for(let level=1;level<7;level++){
    const y=level*STOREY
    if(sharedDeck&&y===EAST_DECK)continue
    b(clay,center,y-.132,depth/2,width,.242,depth)
    b(floor,center,y-.006,depth/2,width,.02,depth)
    b(curb,railX,y+.081,depth/2,.32,.162,depth)
    b(face,railX-.16,y+.081,depth/2,depth-.58,.16,.008,Math.PI/2)
    for(const z of ends){
      b(short,(inner+outer-.32)/2,y+.081,z,width-.32,.162,.29)
      for(const x of [inner+.086,center,railX])post(x,y,z)
    }
    for(const h of [.35,.61,.88,1.145]){
      const radius=h>1?.056:.042
      line(rail,[railX,y+h,ends[0]],[railX,y+h,ends[1]],radius)
      for(const z of ends)line(rail,[inner,y+h,z],[railX,y+h,z],radius)
    }
    // Posts and tubular columns stay on the curb. No partitions or cross
    // rails interrupt the path between the two short ends of the terrace.
    for(let k=0;k<=6;k++){
      const z=.27+(depth-.54)*k/6
      if(k<6)post(railX,y,z+(depth-.54)/12)
      line(cream,[railX,y+.158,z],[railX,y+3.13,z],.132)
      for(const h of [.242,2.93])line(trim,[railX,y+h-.074,z],[railX,y+h+.074,z],.151)
      b(slab,center,y+2.952,z,width,.222,.27)
      if(k<6){
        const lampZ=z+(depth-.54)/12
        b(trim,center,y+3.001,lampZ,.196,.094,1.215)
        b(light,center,y+2.935,lampZ,.136,.051,1.14)
      }
    }
    b(slab,railX,y+2.961,depth/2,.32,.203,depth)
    for(const z of [2.1,25.3]){
      line('#e2ddd2',[inner+.083,y,z],[inner+.083,y+3.06,z],.065)
      for(const h of [.16,1.13,2.86])line(trim,[inner+.083,y+h-.036,z],[inner+.083,y+h+.036,z],.079)
    }
  }
  const roof=7*STOREY
  b('#cec9bb',center,roof+.06,depth/2,width,.45,depth)
  b('#939586',center,roof+.323,depth/2,width,.092,depth)
  b('#e2dfd2',outer-.081,roof+.665,depth/2,.162,.612,depth)
  for(const z of [.066,depth-.066])b('#e2dfd2',center,roof+.665,z,width,.612,.161)
}

export function buildEastLink(group,sharedDeck=false){
  const {box:b,line,done}=boxKit(group,16)
  balconies(b,line,sharedDeck)
  // Only the standalone building needs an extra slab beyond the terrace.
  if(!sharedDeck)arcade(b,line,depth,end,1)
  for(let i=0;i<=6;i++){
    const z=.245+(depth-.49)*i/6
    for(const x of [left,right]){
      if(x===left&&z>7.8&&z<19.6)continue
      line(column,[x,0,z],[x,3.04,z],.234)
      line(slab,[x,2.68,z],[x,2.89,z],.32)
      line(trim,[x,0,z],[x,.22,z],.261)
    }
    b(slab,center,2.886,z,outer-inner,.29,.47)
  }
  const floor=stone('#c9c8b9',8,.095)
  const length=sharedDeck?(eastCourts[0]+3.05-eastEightNorth)/eastRowScale:end
  floor.repeat.set(1,length/4.7)
  const tiles=new T.Mesh(new T.PlaneGeometry(outer-inner,length).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:floor}))
  tiles.position.set(center,.003,length/2);tiles.receiveShadow=true;group.add(tiles)
  b(slab,mid,1.48,.08,4.5,2.96,.23)
  b('#3f4744',mid,1.94,-.052,2.62,1.17,.06)
  for(let i=-1;i<=1;i++)b('#57615e',mid+i*.841,1.85,-.091,.809,.91,.031)
  // Both galleries and the whole landing meet the link at ground level.
  b(slab,left,1.47,4.05,.21,2.94,8.1)
  b(slab,left,1.47,(19.3+depth)/2,.21,2.94,depth-19.3)
  const panelSpan=depth/7
  b(slab,right,.53,depth/2,.28,1.06,depth)
  b(trim,right,1.08,depth/2,.38,.074,depth)
  for(let i=0;i<7;i++){
    const z=(i+.5)*panelSpan
    b(trim,mid,2.98,z,1.32,.132,.21)
    b('#fff1c7',mid,2.915,z,1.25,.04,.156)
    if(i%2===0){
      for(const h of [1.24,1.45,1.66])line(metal,[right,h,z-panelSpan/2],[right,h,z+panelSpan/2],.042)
      continue
    }
    b('#deceb6',right,1.914,z,.24,2.04,panelSpan-.1)
    for(const side of [-1,1]){
      b('#716e61',right+side*.144,1.59,z,.066,1.28,3.12)
      b('#f0e9d3',right+side*.187,1.59,z,.03,1.18,3.02)
      b('#406572',right+side*.21,2.038,z,.024,.222,2.98)
      for(let j=-1;j<=1;j++)for(let l=0;l<7;l++)
        b('#97a1a0',right+side*.214,1.817-l*.108,z+j*.947,.022,.034,.77-l*.031)
    }
  }
  // The arrows are in the traveller's frame at each turn.
  b('#245950',right-.2,1.72,9.51,.06,.505,2.14)
  placard(group,'东八出口　→',right-.235,1.72,9.51,2.12,.48,'#1f6058','#fffce1',-Math.PI/2)
  placard(group,'←　五楼 · 532',mid,2.46,11.42,1.94,.384)
  placard(group,'↑　东八出口',mid,2.46,11.343,1.94,.384,'#205c55','#fffad7',Math.PI)
  b(metal,mid,2.46,11.382,1.96,.403,.065)
  for(const x of [36.69,38.21])b(metal,x,2.85,11.38,.028,.424,.029)
  done()
}

export function extendLink(group){
  const {box:b,line,done}=boxKit(group)
  arcade(b,line,end,165,31)
  b('#dfd3b9',right,.55,(end+165)/2,.26,1.1,165-end)
  done()
}
