import * as T from 'three'
import {waterfront} from './administrationWaterfront.js'
import {frontPiers,flowerPierOffsets,plazaWing,rearPiers,upperCourt,westStair} from './administrationPlan.js'
import {administrationEnd} from './thirdGallery.js'

const trim=0xf4eee3,stone=0xd9cab7,frame=0x364951
const {west,east,landing}=upperCourt,well=waterfront.well
const lanternX=22.18,lanternHalfWidth=6.48,lanternHalfDepth=5.22

// The east lantern has two trapezoids and two triangular hips. Use the
// actual planes for flight collision, including the space above each hip.
function lantern({box,group},roof){
  const x=lanternX,a=lanternHalfWidth,b=lanternHalfDepth,ridge=a-b
  const eave=roof+1.96,rise=1.65,slope=Math.hypot(b,rise)
  const glass=new T.MeshPhongMaterial({vertexColors:true,specular:0xa5bec5,shininess:44})
  box(0x464746,x,roof+.22,0,2*a+.35,.66,2*b+.35)
  box(stone,x,roof+.86,0,2*a,.69,2*b)
  box(0x557c86,x,roof+1.55,0,2*a,.8,2*b)
  box(trim,x,roof+1.095,0,2*a+.3,.115,2*b+.3)
  box(frame,x,eave+rise+.068,0,2*ridge+.1,.108,.135)
  box(0xd6c6ae,x,eave+rise+.136,0,2*ridge+.1,.036,.084)

  // Work in a local plane with its eave along X and the ridge at -Z.
  function pair(halfWidth,halfRidge,angle,bays){
    const profile=new T.Shape()
    profile.moveTo(-halfWidth,0)
    profile.lineTo(halfWidth,0)
    profile.lineTo(halfRidge,slope)
    if(halfRidge)profile.lineTo(-halfRidge,slope)
    profile.closePath()
    const geometry=new T.ExtrudeGeometry(profile,{bevelEnabled:false,depth:.065})
    const pos=geometry.attributes.position,colors=[]
    const low=new T.Color(0x376571),high=new T.Color(0x83b5be)
    for(let j=0;j<pos.count;j++)colors.push(...(pos.getY(j)>0?high:low).toArray())
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.rotateX(-Math.atan2(b,rise))
    const panels=new T.InstancedMesh(geometry,glass,2)
    panels.name=halfRidge?'行政楼 · 天窗长坡':'行政楼 · 天窗端坡'
    for(let i=0;i<2;i++){
      const yaw=angle+i*Math.PI,dx=Math.round(Math.sin(yaw)),dz=Math.round(Math.cos(yaw))
      const x0=x+dx*(halfRidge?b:a),z0=dz*(halfRidge?b:a)
      panels.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).setPosition(x0,eave,z0))
      panels.setColorAt(i,new T.Color(dx>0?0xb7cace:dz<0?0xdce6ef:0xffffff))
      for(const level of [roof+.55,roof+1.16,eave])
        box(frame,x0,level,z0,2*halfWidth+.1,.105,.13,yaw)
      // The diagonal hips trim the parallel glazing bars on each slope.
      for(let j=0;j<=bays;j++){
        const u=halfWidth*(2*j/bays-1),px=x0+dz*u,pz=z0-dx*u
        const hip=j===0||j===bays
        if(hip&&!halfRidge)continue
        box(frame,px,roof+1.55,pz,.088,.8,.13,yaw)
        const run=hip?b:Math.min(b,halfWidth-Math.abs(u))
        const shift=hip?-Math.sign(u)*b:0
        const v=new T.Vector3(dz*shift-dx*run,rise*run/b,-dx*shift-dz*run)
        const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),v.clone().normalize())
        const width=hip ? .126 : .066
        box(frame,px+v.x/2,eave+.068+v.y/2,pz+v.z/2,v.length(),width,width,rotation)
        if(hip)box(0xd6c6ae,px+v.x/2,eave+.137+v.y/2,pz+v.z/2,v.length(),.052,.052,rotation)
      }
    }
    panels.castShadow=panels.receiveShadow=true
    group.add(panels)
  }
  pair(a,ridge,0,8)
  pair(b,0,Math.PI/2,7)
}

// The two paving beds behind the louvres sit on a darker waterproof deck.
// Reuse the stone atlas for the joints and the same instanced boxes for curbs.
function roofDeck({box,clad},roof){
  function bed(left,right,back,front,y,h,color,tint){
    box(color,(left+right)/2,roof+y-h/2,(back+front)/2,right-left,h,front-back)
    clad?.paving(left,right,back,front,roof+y+.012,tint,tint*1.12)
  }
  const slab=(l,r,n,s)=>bed(l,r,n,s,-.045,.36,0x5a5652,.105)
  slab(-37,37,-17.66,-well)
  // Only the occupied eighth-floor annex continues under the plaza canopy.
  slab(37,plazaWing.rearWall,-14.84,-10.41)
  // Cover the stair enclosure and lift wing only. Leave the lattice
  // above the west and lake sides of the atrium open to daylight.
  slab(-37,westStair.east,-well,landing)
  slab(east,37,-well,10.48)
  bed(-33.2,-22.15,-16.85,-9.22,.068,.12,0xbca98e,.65)
  bed(15.3,33.34,-15.9,-8.43,.046,.1,0xbeb7af,.52)
  bed(15.3,33.34,-15.9,-13.38,.122,.085,0xcececa,.78)
}

// In plan the northern screen has 32 narrow bays. The ten southern bays
// are left open above the terrace, with a continuous girder over the piers.
function roofFrame({box,collar},roof){
  const edge=administrationEnd.columnX-1207,depth=waterfront.pierZ,front=flowerPierOffsets[1]
  const left=west-.83,right=east+.83
  const lightL=lanternX-lanternHalfWidth-.57,lightR=lanternX+lanternHalfWidth+.57
  const lightD=lanternHalfDepth+.52
  function across(l,r,z,w=.72){
    box(stone,(l+r)/2,roof-.115,z,r-l,.83,w)
    box(trim,(l+r)/2,roof+.354,z,r-l,.108,w+.045)
  }
  function along(x,n,s,w=.65){
    box(0xe0d3c0,x,roof-.115,(n+s)/2,w,.8,s-n)
    box(trim,x,roof+.328,(n+s)/2,w+.039,.1,s-n)
  }
  function divide(l,r,n,s,count,width){
    for(let i=1;i<count;i++)along(l+(r-l)*i/count,n,s,width)
  }
  for(const sign of [-1,1]){
    across(-edge-.48,edge+.48,sign*depth,1.1)
    along(sign*edge,-depth,depth,.96)
    // Short returns tie the outer fascia to the frame at the pier heads.
    for(const offset of sign<0?flowerPierOffsets:administrationEnd.offsets){
      for(const z of [-offset,offset]){
        box(stone,sign*36.29,roof-.1,z,1.64,.55,.46)
        collar?.(stone,sign*edge,roof+.44,z,1.04,.17,1.04)
      }
    }
    for(const x of sign<0?rearPiers:frontPiers){
      box(stone,x,roof-.1,sign*(depth+20)/2,.51,.55,20-depth)
      collar?.(stone,x,roof+.472,sign*depth,1.06,.16,1.06)
    }
  }
  for(const z of [-12.9,-front,-8.13,front])across(-edge,edge,z)
  divide(-edge,edge,-depth,-12.9,32,.39)
  divide(-edge,edge,front,depth,10,.69)
  // Second, shorter row above the rear corridor, interrupted by paving.
  divide(left-3,lightL,-front,-8.13,18,.39)
  along(lightL,-front,-8.13,.39)
  divide(22,33,-front,-8.13,5,.4)

  // Asymmetric returns around the court and the single east lantern.
  for(const x of [-31.4,-27.85,-24.82,left,right,lightL,lightR,32.4])along(x,-8.13,front)
  for(const z of [-flowerPierOffsets[0],-.74,flowerPierOffsets[0],7.03])across(-edge,left,z,.47)
  for(const z of [-lightD,.92,7.36])across(right,lightL,z,.5)
  for(const z of [-lightD,lightD])across(lightL,lightR,z,.52)
  for(const z of [-.74,.92,5.51,7.03])across(lightR,edge,z,.47)
  divide(lightL,lightR,lightD,front,7,.4)
}

export function buildAdministrationRoof(kit,roof){
  const {box,side}=kit
  const front=side(0),end=side(-Math.PI/2)
  function ring(left,right,depth,width,y,h,color){
    for(const s of [-1,1]){
      box(color,(left+right)/2,roof+y,s*(depth-width/2),right-left,h,width)
      box(color,s<0?left+width/2:right-width/2,roof+y,0,width,h,2*(depth-width))
    }
  }

  roofDeck(kit,roof)
  roofFrame(kit,roof)
  // Independent outer coping and inner well curb. Keep the entire shaft
  // clear down to the water, including the upper and lower trim courses.
  ring(-38,38,21,1.07,0,.61,stone)
  ring(-38.04,38.04,21.04,.18,-.24,.12,0x7a7169)
  ring(-38.06,38.06,21.06,.68,.33,.15,trim)
  ring(west-.83,east+.83,well+.83,.84,.08,.63,stone)
  ring(west-.86,east+.86,well+.86,.86,.43,.105,trim)
  for(const s of [-1,1]){
    front.guard(-37.55,37.55,s*20.55,roof+.4)
    end.guard(-20.55,20.55,s*37.55,roof+.4)
    front.guard(west-.39,east+.39,s*(well+.39),roof+.48)
  }
  for(const x of [west-.39,east+.39])end.guard(-well-.39,well+.39,-x,roof+.48)
  lantern(kit,roof)
}
