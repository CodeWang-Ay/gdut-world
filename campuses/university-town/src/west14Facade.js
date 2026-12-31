import * as T from 'three'
import {grain,randomSource,sharedPaint} from './materials.js'

// West 14 faces the canal cross street. Its two stair screens separate four
// banks of balconies. Heights are fitted to the existing roof and light well.
const porcelain='#f0f1ef',frame='#e1e5e4',reveal='#b7b8b6',shadow='#535965'
const brick='#ae645c',metal='#323e46',glass='#485461',steel='#859398'
const twoSides=[-1,1]

function finishes(){
  const panel=(name,w,h,base,draw)=>{
    const map=sharedPaint('west14-'+name,w,h,draw)
    return map?new T.MeshLambertMaterial({map}):base
  }
  const band=panel('slate',768,96,'#828a94',(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#515964')
    shade.addColorStop(.14,'#7c8590')
    shade.addColorStop(.94,'#8a939c')
    shade.addColorStop(1,'#777f88')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    for(let i=1;i<6;i++){
      c.fillStyle='#50596666';c.fillRect(i*w/6,0,1,h)
      c.fillStyle='#cdd2d648';c.fillRect(i*w/6+1,0,1,h)
    }
    grain(c,w,h,randomSource(14),5)
  })
  const fan=panel('compressor',192,128,'#637177',(c,w,h)=>{
    c.fillStyle='#dfdfd8';c.fillRect(0,0,w,h)
    c.fillStyle='#acb0af';c.fillRect(128,0,2,h)
    c.fillStyle='#59777f';c.fillRect(145,18,32,8)
    c.fillStyle='#a5acab'
    for(let y=45;y<=99;y+=5)c.fillRect(140,y,38,2)
    c.translate(63,64)
    const disc=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()}
    disc(57,'#838685');disc(54,'#283337')
    for(let i=0;i<3;i++){
      c.rotate(2*Math.PI/3)
      c.fillStyle='#0e191f';c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-25,-28,-9,-56,11,-49)
      c.bezierCurveTo(48,-42,10,-15,0,0);c.fill()
    }
    c.strokeStyle='#899496';c.lineWidth=1.4
    for(let r=15;r<=54;r+=6){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
    }
    for(let i=0;i<5;i++){
      c.rotate(Math.PI/5);c.beginPath();c.moveTo(0,-53);c.lineTo(0,53);c.stroke()
    }
    disc(11,'#475357')
  })
  const panes=['#80999c','#688087','#576778','#9a9698'].map((tint,i)=>{
    const mat=panel('pane'+i,96,224,glass,(c,w,h)=>{
      const fill=c.createLinearGradient(0,0,0,h)
      fill.addColorStop(0,'#1b232e');fill.addColorStop(.45,tint);fill.addColorStop(1,'#45525d')
      c.fillStyle=fill;c.fillRect(0,0,w,h)
      c.fillStyle='#7a8589';c.fillRect(0,0,w,48)
      c.fillStyle='#ddd5cb48'
      for(let j=0;j<6;j++)c.fillRect(9+j*4,50,2,h-50)
      c.fillStyle='#222d34'
      c.fillRect(0,0,7,h);c.fillRect(w-7,0,7,h)
      c.fillRect(0,43,w,10);c.fillRect(0,h-6,w,6)
      c.fillRect(34,0,4,45)
    })
    if(mat.isMaterial)mat.userData.campusWindows='west14'
    return mat
  })
  const alcove=panel('reveal',128,160,reveal,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#333337');shade.addColorStop(.4,'#858480');shade.addColorStop(1,'#aaaaab')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    const side=c.createLinearGradient(0,0,w,0)
    side.addColorStop(0,'#28212c77');side.addColorStop(.56,'#30232a00');side.addColorStop(1,'#42393866')
    c.fillStyle=side;c.fillRect(0,0,w,h)
  })
  return {band,fan,panes,alcove}
}

export function west14Front(b,sign,x,face,width,depth,top){
  const {band,fan,panes,alcove}=finishes()
  const base=3.42,count=7,rise=(top-base)/count
  const left=x-width/2,right=x+width/2
  const finWidth=4.55
  const cores=[x-width/4,x+width/4]
  // Positive offset projects towards the road. The window line is recessed
  // from the outer sill, with deeper service balconies between pairs of lights.
  const part=(color,u,y,offset,w,h,d)=>b(color,u,y,face+offset,w,h,d)
  function condenser(u,y,t,wall){
    const back=t+.16-wall
    part(reveal,u,y-.297,t+.16-back/2,.8,.044,back)
    part('#d8d9d4',u,y,t,.78,.55,.36)
    part(fan,u,y,t+.187,.777,.54,.018)
    for(const s of twoSides){
      part(metal,u+s*.26,y-.336,t+.16-back/2,.039,.048,back)
      part(metal,u+s*.26,y-.205,wall+.012,.04,.37,.036)
    }
    part(steel,u+.35,y+.18,t-back/2,.045,.048,back)
  }
  function bank(a,e,level,end){
    const y=base+level*rise,c=(a+e)/2,w=e-a,pitch=w/3
    const sill=y+1.19,head=y+rise-.23,h=head-sill,mid=(sill+head)/2
    if(level)part(band,c,y+.47,-.075,w,1.34,.21)
    part(porcelain,c,sill-.058,-.49,w,.148,1.32)
    part(frame,c,head+.067,-.52,w,.14,1.31)
    part(shadow,c,mid,-1.15,w,h,.08)
    for(let j=0;j<3;j++){
      const origin=a+j*pitch
      const at=t=>origin+t*pitch
      function section(l,r){
        const center=at((l+r)/2),size=(r-l)*pitch
        part(alcove,center,mid,-.646,size,h,1.06)
        part(porcelain,center,mid,-.075,size,h,.086)
      }
      section(0,.05)
      section(.17,.283)
      section(.402,.45)
      section(.708,.75)
      section(.96,1)
      for(const [k,t] of [.11,.342].entries()){
        part(panes[(level+j*3+k+end+1)%4],at(t),mid,-.16,pitch*.124,h,.048)
      }
      // A condenser hangs near the head of one recess. The neighbouring
      // opening has a dark rear door, a low divider and a drying rail.
      part(alcove,at(.58),mid,-1.085,pitch*.257,h,.08)
      condenser(at(.61),head-.4,-.62,-1.05)
      part(panes[(j+level)%4],at(.83),mid,-1.075,.69,h,.08)
      part(reveal,at(.904),sill+.2,-.68,.44,.41,.53)
      part(steel,at(.856),head-.105,-.39,pitch*.204,.027,.032)
    }
  }
  function screen(u){
    const h=top-base+.75
    part('#2e363f',u,base+h/2,-.64,finWidth,h,.22)
    for(const s of twoSides){
      part(frame,u+s*(finWidth/2-.18),base+h/2,-.32,.38,h,1.04)
      part(porcelain,u+s*(finWidth/2-.17),base+h/2,.21,.33,h,.08)
    }
    for(let i=-4;i<=4;i++){
      // Narrow blades leave a line of shadow even at street level looking east.
      part(i%2?'#b4a1a5':'#cab9bd',u+i*.426,base+h/2,.086,.16,h,.105)
      part('#ebe0df',u+i*.426,base+h/2,.15,.177,h,.026)
    }
    for(let f=0;f<=count;f++)part(frame,u,base+f*rise,.085,finWidth,.115,.21)
    part(porcelain,u,top+.65,-.22,finWidth+.04,.25,1.03)
  }
  // The recessed structural wall stops behind the balcony returns.
  part(reveal,x,(top+base)/2,-(depth+1.16)/2,width-.06,top-base,depth-1.16)
  for(const s of twoSides){
    const l=s<0?left:x,r=s<0?x:right,u=(l+r)/2
    const edgeA=l+(s<0?.48:.88),edgeB=r-(s<0?.88:.48)
    for(let f=0;f<count;f++){
      bank(edgeA,u-finWidth/2,f,-1)
      bank(u+finWidth/2,edgeB,f,1)
      for(const end of [u-finWidth/2,edgeB]){
        part(reveal,end-.43,base+f*rise+1.86,-.5,.86,1.49,.91)
        condenser(end-.43,base+(f+1)*rise-.69,.14,-.05)
      }
      part(frame,u,base+f*rise+.04,-depth+.05,r-l,.22,.21)
    }
    screen(u)
    part(porcelain,u,top+.24,-.67,r-l-.18,1.01,1.43)
    part(frame,u,top+.32,-depth/2,r-l-.12,.2,depth-.08)
    part('#babcb8',u,top+.438,-depth/2,r-l-.5,.041,depth-.64)
    for(const dir of twoSides){
      const a=dir<0?l:edgeB,e=dir<0?edgeA:r
      part(frame,(a+e)/2,(top+base+.74)/2,-depth/2,e-a,top-base+.74,depth+.1)
    }
  }
  // Expansion joint and the solid white belt above the red ground storey.
  part('#656b74',x,(base+top)/2,.061,.105,top-base,.042)
  part(porcelain,x+.47,(base+top+.82)/2,.17,.83,top-base+.82,.34)
  for(let i=1;i<=count;i++)part(reveal,x+.47,base+i*rise,.173,.84,.023,.345)
  for(const [a,b] of [[left,cores[0]-finWidth/2],[cores[0]+finWidth/2,cores[1]-finWidth/2],[cores[1]+finWidth/2,right]]){
    part(frame,(a+b)/2,base+.426,-.08,b-a,1.47,.37)
    for(let v=a+3.2;v<b-.1;v+=3.2)part('#bbbeba',v,base+.426,.11,.013,1.42,.014)
  }
  part(porcelain,x,base-.265,-.54,width+.12,.115,1.36)
  part(brick,x,base/2,-depth/2-.12,width,base,depth-.24)
  part('#794e4c',x,.16,-.205,width,.32,.1)
  function glazing(u,w,bottom,h,n){
    const y=bottom+h/2
    part(metal,u,y,-.19,w,h,.145)
    for(let i=0;i<n;i++){
      const t=u-w/2+(i+.5)*w/n
      part(panes[(i+1)%4],t,y,-.109,w/n-.062,h-.13,.033)
      if(bottom>.4){
        const flap=h*.29
        const angle=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.29)
        b(metal,t,bottom+h-flap/2,face+.016,w/n-.024,flap,.062,angle)
        b(i%3?'#657278':'#536875',t,bottom+h-flap/2+.014,face+.055,w/n-.09,flap-.078,.027,angle)
      }
    }
    part('#222c31',u,bottom+h*.71,-.07,w,.068,.07)
    part('#292f33',u,bottom+h,-.055,w+.12,.11,.24)
  }
  for(const u of cores){
    glazing(u,2.9,.14,2.91,4)
    glazing(u+3.97,4.2,.77,2.01,7)
    for(const off of [-3.22,7.83])glazing(u+off,1.83,1.65,.66,3)
    part('#c0c1bb',u+2.64,2.986,.64,10.7,.16,2.02)
    part(porcelain,u+2.64,3.093,.64,10.85,.11,2.09)
    for(const v of [u-1.64,u+1.64])part(frame,v,1.48,-.035,.16,2.96,.32)
  }
  for(const u of [left+10,right-4.7]){
    part('#636262',u,1.13,-.2,1.38,2.26,.13)
    for(const s of twoSides){
      part('#d8d4ca',u+s*.335,1.12,-.12,.646,2.19,.062)
      part(metal,u+s*.18,1.43,-.08,.085,.46,.02)
    }
  }
  glazing(x,5.55,.035,2.7,8)
  part(shadow,x,2.69,.16,6,.43,1.04)
  part(frame,x,2.96,.16,6.15,.14,1.1)
  sign('西十四栋',x,2.68,face+.695,2.55,.4,0,'#345966','#fffcf1')
  glazing(x+5.66,4.04,.43,1.86,6)
  part('#476c75',x+5.66,2.63,-.05,4.14,.51,.21)
  for(const side of twoSides){
    part(steel,x+side*.11,1.13,-.022,.033,.55,.065)
    part(frame,x+side*2.8,1.29,-.108,.16,2.58,.29)
  }
  for(let i=0;i<5;i++)part(i%2?'#a2c5cc':frame,x+4.26+i*.56,1.3,-.058,.41,.54,.025)
  condenser(x+3.38,2.58,.175,-.24)
}
