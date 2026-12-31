// North of 教六, between the paved square and the research building.
// The fire lane fans out at 环教北路 and turns around the NW corner of
// the white building. Keep the existing elevated footbridge to its east.
import {randomSource} from './materials.js'

export const fireLane='研究院西侧消防通道'
export const fireNodes={
  pinkGrove:[1093.95,451],fireBend:[1093.95,423.5],fireArc:[1094.55,419.4],
  fireTurn:[1096.5,415.4],fireExit:[1099.55,412.35],fireMerge:[1104,408.85],fireShoulder:[1107,406.85],
  fireNorth:[1110,418-110*18/158]
}
export const fireRoute=Object.keys(fireNodes).join(' ')
export const west=1030,east=1091.55,south=444.05
export const north=x=>418-(x-1000)*18/158+9.72
export const mouth={x:1083.95,z:439.6,r:7.6}
// Both the vehicle clearance and the raised grass must stop at the arc.
export const edgeAt=z=>z<=mouth.z?east:mouth.x+Math.sqrt(Math.max(0,mouth.r**2-(z-mouth.z)**2))
export const inPinkGrove=(x,z)=>x>=west&&x<=east&&z<=south&&z>=north(x)&&x<=edgeAt(z)
const angle=55*Math.PI/180,dx=Math.cos(angle),dz=Math.sin(angle)
export const stepYaw=Math.atan2(dx,dz)
export const entrance=(s,offset=0)=>[mouth.x+(mouth.r-s)*dx+offset*dz,mouth.z+(mouth.r-s)*dz-offset*dx]
const [startX,startZ]=entrance(0)
export const groveStart={area:'campus',label:'教六 · 粉花林',name:'教六花海',key:'pinkGrove',
  x:startX+.42*dx,z:startZ+.42*dz,ground:0,yaw:stepYaw,pitch:.16}
export const flights=[{s:3.24,count:11,tread:.345,rise:.145},{s:8.8,count:6,tread:.34,rise:.133}]
const clamp=t=>Math.min(1,Math.max(t,0))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const stepLevel=(s,run=flights)=>run.reduce((h,f)=>h+f.count*f.rise*clamp((s-f.s)/(f.count*f.tread)),0)
const crest=stepLevel(12)
export const sideFlights=[1.08,4.94].map(s=>({s,count:8,tread:.32,rise:crest/16}))
export const plateau=x=>crest*smooth((x-west)/22)
export function bankHeight(x,z){
  if(!inPinkGrove(x,z))return 0
  const h=plateau(x)*Math.min(smooth((south-z)/7.1),smooth((z-north(x))/6.4),smooth((edgeAt(z)-x)/7.6))
  if(x<1075)return h
  if(z<429){
    const d=east-x
    const w=smooth((3.5-Math.abs(z-425.5))/2.3)*smooth((10.1-d)/1.7)
    return h+(stepLevel(d,sideFlights)-h)*w
  }
  const s=(startX-x)*dx+(startZ-z)*dz,side=(x-startX)*dz-(z-startZ)*dx
  // Blend a planar stair bed into the surrounding slope. The last tread
  // and the start of the path share a flat landing above both flights.
  const w=smooth((5-Math.abs(side))/3.54)*smooth((14-s)/2.2)
  return h+(stepLevel(s)-h)*w
}

// West end opens onto the square. Sample the centreline once for paving,
// tree clearances and the small campus map.
const trail=[]
function curve(a,b,c,d){
  for(let i=1;i<=40;i++){
    const t=i/40,u=1-t
    trail.push(a.map((v,j)=>u**3*v+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j]))
  }
}
trail.push(entrance(0),entrance(11.45))
curve(trail.at(-1),entrance(16.4),[1076.9,432.05],[1070.5,432.05])
curve(trail.at(-1),[1063.6,432.05],[1058,436.15],[1050.7,436.15])
curve(trail.at(-1),[1043.3,436.15],[1037.4,434],[west,434])
export const grovePath=trail
export const sidePath=[[east,425.5],[1083.45,425.5],[1081.9,425.62],[1080.55,425.99],
  [1079.3,426.69],[1078.25,427.62],[1075.9,430.47],[1075.04,431.31],[1073.9,432.23]]
export function clearance(x,z,path,nearest){
  let near=Infinity
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],a=path[i][0]-u,b=path[i][1]-v
    const t=clamp(((x-u)*a+(z-v)*b)/(a*a+b*b))
    const d2=(x-u-t*a)**2+(z-v-t*b)**2
    if(d2<near){
      near=d2
      if(nearest)nearest.set(u+t*a,0,v+t*b)
    }
  }
  return Math.sqrt(near)
}

// Keep shoes above the textured surface, interpolating half a riser at
// each end of a flight so the first-person camera climbs continuously.
export function groveGround(x,z){
  if(!inPinkGrove(x,z))return 0
  const y=bankHeight(x,z)
  for(const [s,lateral,run] of [[(startX-x)*dx+(startZ-z)*dz,(x-startX)*dz-(z-startZ)*dx,flights],
    [east-x,z-425.5,sideFlights]]){
    if(Math.abs(lateral)>1.23)continue
    for(const f of run){
      if(s>=f.s-f.tread/2&&s<=f.s+f.tread*f.count)
        return .126+stepLevel(Math.min(f.s+f.tread*f.count,s+f.tread/2),run)
    }
  }
  const paved=clearance(x,z,grovePath)<1.24||clearance(x,z,sidePath)<1.06
  return y+(paved ? .126 : .065)
}

// Link to an eye-level view along the walk without moving the usual entrance.
export function groveView(view){
  const poses={
    walk:[1078.2,432.4,1.77,.13],
    sun:[1067.8,433,.09,.29],
    flowers:[1069.6,432.15,.61,1.39]
  }
  if(!Object.hasOwn(poses,view))return groveStart
  const [x,z,yaw,pitch]=poses[view]
  return {...groveStart,x,z,yaw,pitch,firstPerson:true,ground:groveGround(x,z)}
}

// Stagger the crowns, leaving light at the entrance and room for the
// solar lights, visitors and bicycle on the lower slopes.
const reserved=[[1088,440.6],[1091.75,429.2],[1064.3,443.3],[1081,444],[1090,438.6],
  [1080.6,439.3],[1079.25,438.25],[1090,433.8],[1030,441.65]]
function planting(){
  const rnd=randomSource(40273),trees=[]
  for(let row=0;row<5;row++)for(let j=0;j<13;j++){
    const x=1032.55+4.63*j+1.92*(row%2)+1.64*(rnd()-.5)
    const z=442.25-4.83*row+1.75*(rnd()-.5)-.53*Math.cos(j*.89+row)
    if(z<north(x)+1.4||x>1088.95||reserved.some(([u,v])=>Math.hypot(u-x,v-z)<1.65))continue
    if(x>1068.4&&x<1075.8&&z>435.5)continue
    const gap=Math.min(clearance(x,z,trail),clearance(x,z,sidePath))
    if(gap<2.03||trees.some(t=>Math.hypot(t.x-x,t.z-z)<3.32))continue
    const small=row===0&&j>7||x>1084||rnd()<.105
    const h=small?4.15+rnd()*1.28:5.8+rnd()*1.98
    trees.push({x,z,y:bankHeight(x,z)+.067,h,r:h*(.477+.113*rnd()),brace:true,
      density:small?.44+.46*rnd():.89+.31*rnd()})
  }
  // Break up the regular rows at the bend, with taller sprays over
  // the trail and a shorter fringe in the sightline from the deck.
  for(const [x,z,h] of [[1036,431.25,6.2],[1040,441.2,5.8],[1053.3,438.66,7.4],[1058.3,438.1,6.7],
    [1059.2,431.75,7.2],[1063.4,430.37,7.4],[1067.4,434.86,7.1],[1072.1,435.12,6.3],
    [1075.85,440.7,5.8],[1078.4,433.2,7.4],[1080.25,430.6,6.7],[1083,435.34,5.6],
    [1086.65,434.5,6.4],[1088.4,429.2,5.3],[1083.66,428.56,6.6],[1085.6,421.3,6.3],
    [1078.27,435.32,6.5],[1083.03,434.32,6.55],[1065.6,434.9,6.65],[1075.4,428.55,7.25],[1083.1,441.37,4.35],[1088.25,438.18,5.6],[1089.9,423.26,5.1]]){
    if(clearance(x,z,trail)<1.94||clearance(x,z,sidePath)<1.65||
      trees.some(t=>Math.hypot(t.x-x,t.z-z)<2.78)||reserved.some(([a,b])=>Math.hypot(x-a,z-b)<1.44))continue
    trees.push({x,z,y:bankHeight(x,z)+.065,h,r:h*.526,brace:true,density:1.12})
  }
  return trees
}
// The flowers extend to the ring road behind the crest. Keep the strip
// beside the western square green, and reserve the verge from woodland infill.
const flowerWest=1049.5
export const onFlowerVerge=(x,z)=>x>=flowerWest&&x<1098&&z>=402&&z<=416
export const pinkTrees=[],groveBackdrop=[]
for(const [i,t] of planting().entries()){
  if(t.z>=432&&t.x<=1032.5)continue
  if(t.x<flowerWest){
    groveBackdrop.push({x:t.x,z:t.z,y:t.y,h:t.h*1.45,seed:4100+i})
  }else{
    if(t.x<1084)t.r*=1.12
    pinkTrees.push(t)
  }
}
function fringe(x,z,h,seed){
  const tree={x,z,y:bankHeight(x,z)+.065,h,seed}
  if(x>=flowerWest){
    const height=h*.72
    // The taller roadside trees spread the same branches over a wider crown.
    const density=z<410?1.15+.07*(height-9):.93
    pinkTrees.push({...tree,h:height,r:height*.53,density})
  }else groveBackdrop.push(tree)
}
for(const [i,x] of [1032.5,1037.7,1043,1049.9,1054.6,1061,1066.1,1071.4,1077,1081.8,1087.4].entries()){
  const z=north(x)+.49+.28*Math.sin(i*2)
  fringe(x,z,13.65+1.9*Math.cos(i*1.35),3374+13*i)
}
for(const [i,x] of [1033,1039,1045,1051,1057,1063,1070,1076,1083,1088].entries())
  fringe(x,north(x)-6.8+1.3*Math.cos(i*2),12+i%4,3691+17*i)
fringe(1031.8,430.5,13.7,3562)
// Follow the verge up to the bend, clear of the fire lane.
for(const [i,[x,z,h]] of [[1050,407.5,16],[1056.3,408.1,14.8],[1062,407,14],
  [1068.4,408,15.6],[1073.5,406.9,13.9],[1078.5,407.4,13.8],[1085.6,406.3,15.6],[1091.25,406.7,18]].entries()){
  fringe(x,z,h,4248+i*17)
}

export function paintGrovePlan(c){
  c.save()
  c.beginPath()
  c.moveTo(west,north(west));c.lineTo(east,north(east))
  c.lineTo(east,south);c.lineTo(west,south);c.closePath()
  c.fillStyle='#b9b175';c.fill()
  c.beginPath()
  for(const [x,z] of trail)c.lineTo(x,z)
  c.moveTo(...sidePath[0]);for(const p of sidePath.slice(1))c.lineTo(...p)
  c.strokeStyle='#e2d7c4';c.lineWidth=2.43;c.stroke()
  c.restore()
}

// Keep the canopy symbols off the shared campus ground texture.
export function paintGroveCrowns(c){
  c.save()
  c.beginPath();c.rect(west+1,402,east-west-1,south-403);c.clip()
  for(const {x,z,r,h} of pinkTrees){
    c.fillStyle=h<5?'#d698a3':'#e888ad'
    c.beginPath();c.arc(x,z,r*.87,0,2*Math.PI);c.fill()
  }
  c.restore()
}
