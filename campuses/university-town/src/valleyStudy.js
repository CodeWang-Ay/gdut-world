import * as T from 'three'
import {paint} from './materials.js'

const deck=8.02,ivory=0xf5f3e9,wood=0xa66a3b,metal=0x384348
const bays=[0xc13739,0xe79133,0x28678a,0x699241,0xbf4f56]
const bayX=i=>1127+(i-2)*2.8
const readingZ=524.44
const counters=[1120.14,1133.86]
const planters=[1123.85,1127,1130.15]
const seats=[]
for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=1127+(i-4.5)*.8,z=readingZ+side*(.791+.091*Math.sin(i*7.8+side))
  seats.push({x,z,side,i,occupied:i===2||i===7&&side===1})
}
export function studySeat(p){
  if(p.ground!==8)return
  let nearest,distance=1.35
  for(const {x,z,side,occupied} of seats){
    if(occupied)continue
    const d=Math.hypot(x-p.x,z-p.z)
    if(d<=distance){
      distance=d
      nearest={x,z,ground:8,y:9.21,yaw:side===1?0:Math.PI,pitch:-.28}
    }
  }
  return nearest
}

// Use the furniture footprints instead of adding any blockers to the
// ground plaza. A four-metre through path separates the two study areas.
const footprints=[
  [1127,515.87,14.16,.16],
  [1127,readingZ,8.06,2.3],
  ...counters.map(x=>[x,readingZ,1.65,1.87]),
  ...planters.map(x=>[x,525.96,1.22,.42])
]
for(const [i] of bays.entries()){
  const x=bayX(i)
  footprints.push([x,516.86,.77,1.25],[x-1.4,516.95,.16,2.3])
  for(const side of [-1,1])footprints.push([x+side*1.04,516.86,.58,1.55])
}
footprints.push([1134,516.95,.16,2.3])
export function studyBlocked(x,z,r=.235){
  return footprints.some(([u,v,w,d])=>Math.abs(x-u)<=w/2+r&&Math.abs(z-v)<=d/2+r)
}

// The rose-coloured back wall carries a single atlas of engraved character
// panels. Keep all five pairs of seats aligned with their own quote.
function lettering(k){
  const phrases=['学而不思则罔','思而不学则殆','温故而知新','知之为知之','不知为不知']
  const map=typeof document==='undefined'?null:paint(2560,512,c=>{
    const bg=c.createLinearGradient(0,0,0,512)
    bg.addColorStop(0,'#a94745');bg.addColorStop(.29,'#ef9386')
    bg.addColorStop(.7,'#e87a71');bg.addColorStop(1,'#ad4543')
    c.fillStyle=bg;c.fillRect(0,0,2560,512)
    c.textAlign='center';c.textBaseline='middle'
    for(const [i,text] of phrases.entries()){
      const u=i*512+256
      for(const [j,glyph] of [...text].entries()){
        const x=u+(j%3-1)*94+(j>=3&&text.length===5?47:0),y=170+Math.floor(j/3)*95
        const invert=(i+j)%3===1
        c.fillStyle='#893734';c.fillRect(x-42,y-36,88,88)
        c.fillStyle=invert?'#eee7d7':'#412d2a';c.fillRect(x-44,y-44,88,88)
        c.strokeStyle=c.fillStyle=invert?'#402a25':'#f2e7d4'
        c.lineWidth=2;c.strokeRect(x-40,y-40,80,80)
        c.font='bold 65px "Kaiti SC","STKaiti","Songti SC",serif';c.fillText(glyph,x,y+3)
      }
      c.fillStyle='#772f29';c.font='600 21px "Songti SC",serif'
      c.fillText([...text].join('  '),u,345)
    }
  })
  const panel=new T.Mesh(new T.PlaneGeometry(14,2.82),new T.MeshBasicMaterial({map,color:map?0xffffff:0xec8479}))
  panel.name='创谷三层 · 读书廊'
  panel.position.set(1127,deck+1.41,515.96)
  k.group.add(panel)
}

export function valleyStudy(k){
  const {box,line,cyl,shadow}=k
  k.floor([[1112,515.5],[1142,515.5],[1142,526.5],[1112,526.5]],deck,'#dfdcd3')
  for(const x of [1115,1119,1123,1127,1131,1135,1139]){
    box(0xdad9c9,x,11.51,521,.18,.14,10.94)
    for(const z of [519.34,readingZ]){
      box(0xb3b8b5,x+1.15,11.491,z,1.46,.16,.29)
      for(const side of [-1,1])box(0xfffeed,x+1.15,11.385,z+side*.067,1.4,.058,.07)
    }
  }
  for(const [x,label,yaw] of [[1110.13,'←  教六  3F  →',Math.PI/2],[1143.87,'←  教四  3F  →',-Math.PI/2]]){
    box(0x305747,x,9.84,521,.072,.64,3.35)
    k.sign(x+Math.sin(yaw)*.041,9.84,521,3.32,.62,yaw,label,'','#305747','#fff5d6')
  }
  box(ivory,1127,deck+1.47,515.87,14.16,2.94,.16)
  box(ivory,1127,deck+2.95,516.95,14.16,.23,2.32)
  box(ivory,1127,deck+2.8,518,14.16,.31,.2)
  lettering(k)
  for(let i=0;i<=bays.length;i++){
    const x=bayX(i)-1.4
    box(bays[Math.min(i,4)],x,deck+1.42,516.95,.14,2.84,2.26)
    box(ivory,x,deck+1.42,518.07,.16,2.84,.08)
  }
  for(const [i,color] of bays.entries()){
    const x=bayX(i)
    box(0xfff9de,x,deck+2.82,516.91,.95,.04,.18)
    for(const side of [-1,1]){
      const u=x+side*1.04
      box(ivory,u,deck+.215,516.86,.58,.43,1.55)
      box(color,u,deck+.445,516.86,.6,.05,1.58)
      box(color,u+side*.25,deck+.67,516.86,.075,.49,1.55)
      box(0x474544,u,deck+.036,516.86,.54,.072,1.46)
    }
    box(ivory,x,deck+.4,516.86,.13,.8,.91)
    box(ivory,x,deck+.775,516.86,.77,.11,1.25)
    box(color,x,deck+.835,516.86,.77,.021,1.25)
    shadow(x,deck+.008,516.9,2.76,2.7)
  }

  // Five adjoining timber tables on white square-section legs.
  for(let i=-2;i<=2;i++){
    const x=1127+i*1.6
    box(i%2?0xc88445:0xcd914f,x,deck+.755,readingZ,1.59,.058,1.09)
    box(0x744630,x,deck+.715,readingZ,1.58,.023,1.065)
    for(const side of [-1,1]){
      const u=x+side*.724
      box(ivory,u,deck+.034,readingZ,.054,.066,1.02)
      for(const d of [-1,1])box(ivory,u,deck+.375,readingZ+d*.48,.053,.72,.055)
    }
    shadow(x,deck+.006,readingZ,2.77,2.44)
  }
  for(const {x,z,side,i,occupied} of seats){
    for(const dx of [-.19,.19]){
      for(const dz of [-.17,.17])line(wood,[x+dx,deck+.43,z+dz],[x+dx*1.12,deck+.02,z+dz*1.26],.026)
      box(wood,x+dx,deck+.583,z+side*.188,.042,.4,.058)
    }
    box(wood,x,deck+.427,z,.476,.055,.44)
    box(ivory,x,deck+.467,z,.46,.04,.424)
    box(ivory,x,deck+.77,z+side*.208,.47,.255,.045,0,side*.12)
    box(wood,x,deck+.625,z+side*.19,.46,.039,.05)
    shadow(x,deck+.012,z,.88,.85)
    if(occupied){
      k.person(x,deck,z,side===1?Math.PI:0,i===7?0x546271:side===1?0x244447:0xefe3bc,'',true)
      const v=readingZ+side*.323
      for(const t of [-1,1]){
        box(0xf5efda,x+t*.086,deck+.792,v,.17,.013,.244)
        for(let j=0;j<7;j++)box(0x9ea4a0,x+t*.086,deck+.8,v+(j-3)*.024,.131,.003,.006)
      }
      cyl(0x729ca6,x+.29,deck+.91,v,.082,.24,.082)
      cyl(metal,x+.29,deck+1.044,v,.086,.03,.086)
    }
  }
  for(const x of counters){
    box(ivory,x,deck+1.022,readingZ,1.64,.123,.72)
    for(const side of [-1,1]){
      box(ivory,x+side*.762,deck+.49,readingZ,.118,.99,.72)
      for(const dx of [-.33,.33]){
        const z=readingZ+side*.61
        cyl(metal,x+dx,deck+.719,z,.375,.087,.375)
        cyl(0x879192,x+dx,deck+.364,z,.055,.67,.055)
        cyl(metal,x+dx,deck+.04,z,.378,.08,.378)
        cyl(0x889499,x+dx,deck+.213,z,.265,.021,.265)
      }
    }
  }
  for(const x of planters){
    box(0x747e7d,x,deck+.174,525.96,1.22,.348,.42)
    for(let i=-4;i<=4;i++){
      const h=.23+.17*Math.cos(i*1.72)
      k.ell(i%2?0x477343:0x608449,x+i*.12,deck+.36+h*.35,525.96,.225,.21+h*.6,.29,0,i*.21)
    }
  }
}
