import {hallKit} from './campusHallKit.js'
import * as T from 'three'
import {parkHeight} from './gymPark.js'
import {crestWalk,parkBridge,parkName,parkStop} from './parkPlan.js'

// Local +z faces the path. The two benches follow its change of direction.
function furniture(x,z,yaw,w,d){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return {x,z,yaw,
    at:(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v],
    blocked:(u,v,r)=>Math.abs((u-x)*c-(v-z)*s)<w/2+r&&Math.abs((u-x)*s+(v-z)*c)<d/2+r}
}
const benches=[furniture(612,103.5,Math.PI+Math.atan(.5),2.38,.78),
  furniture(645,97.1,Math.PI-Math.atan(4/22),2.38,.78)]
// Leave the lake centred and keep the full name in view on portrait screens.
const board=furniture(633.2,79.9,-.26,3.66,.54)
const fixtures=[...benches,board]
export function nearParkFurniture(x,z){
  if(x<608||x>649||z>107)return false
  return Math.abs(x-parkStop[0])<6&&z>44&&z<parkStop[1]+1||
    fixtures.some(p=>(p.x-x)**2+(p.z-z)**2<9)
}

const iron=0x304d49,brass=0xc79f61,wood=0x9f6944,stone=0xc7b99f

function footbridge({out,box}){
  const {x,north,south,half}=parkBridge
  const length=south-north,mid=(north+south)/2
  // A recessed bed shows through the gaps in the transverse planks.
  out(0x624936,x,.009,mid,2*half,.018,length)
  const shades=[0xbb8656,0xae7c54,0xb88052,0xc38c60,0xb5855e]
  const count=Math.round(length/.2),pitch=length/count
  for(let i=0;i<count;i++)
    out(shades[i%shades.length],x,.039,north+(i+.5)*pitch,2*half,.042,pitch-.01)
  const spans=Math.round(length/2)
  for(const side of [-1,1]){
    const edge=x+side*(half-.09)
    out(iron,edge,.135,mid,.15,.15,length)
    out(wood,edge,1.165,mid,.154,.09,length)
    for(const y of [.34,.59,.84,1.095])box(iron,edge,y,mid,.044,.044,length)
    for(let j=0;j<=spans;j++){
      const z=north+.09+j*(length-.18)/spans
      out(iron,edge,.65,z,.092,1.02,.092)
      out(iron,edge,.24,z,.17,.18,.17)
      if(j===0||j===spans){
        out(iron,edge,.71,z,.154,1.29,.164)
        box(brass,edge,1.31,z,.178,.046,.18)
      }
    }
  }
}

function bench({out,box,shadow},{at,yaw}){
  for(const side of [-1,1]){
    const u=side*.9
    shadow(...at(u,.03,0),1.22,1.12)
    out(iron,...at(u,.2,0),.095,.4,.39,yaw)
    out(iron,...at(u,.045,0),.18,.09,.58,yaw)
    out(iron,...at(u,.40,0),.11,.072,.57,yaw)
    out(iron,...at(u,.65,-.277),.068,.59,.07,yaw,-.17)
  }
  for(let j=-2;j<=2;j++)out(wood,...at(0,.46,j*.11),2.36,.065,.102,yaw)
  for(let j=0;j<3;j++)box(0xae774b,...at(0,.61+j*.13,-.22-j*.022),2.36,.117,.054,yaw,-.17)
}

// A continuous strip with shared corners follows the grass. Keep the
// stone borders at constant width through the bends and across the grade.
function crestPaving(scene){
  const vertices=[],colors=[],indices=[]
  const red=new T.Color(0x9e6352),edge=new T.Color(0xccc2ae)
  const offsets=[-2.45,-2.22,-2.22,-1,0,1,2.22,2.22,2.45]
  function row(x,z,a){
    const n=vertices.length/3,w=offsets.length
    offsets.forEach((offset,i)=>{
      const u=x-Math.sin(a)*offset,v=z+Math.cos(a)*offset
      vertices.push(u,parkHeight(u,v)+.038,v)
      const tint=i<2||i>w-3?edge:red
      colors.push(tint.r,tint.g,tint.b)
      if(n&&i&&offset!==offsets[i-1]){
        const k=n+i
        indices.push(k-w-1,k-w,k,k-w-1,k,k-1)
      }
    })
  }
  const angle=i=>Math.atan2(crestWalk[i][1]-crestWalk[i-1][1],crestWalk[i][0]-crestWalk[i-1][0])
  for(let i=2;i<crestWalk.length;i++){
    const [x,z]=crestWalk[i-1],[u,v]=crestWalk[i]
    const steps=Math.ceil(Math.hypot(u-x,v-z)),a=angle(i)
    for(let j=0;j<steps;j++){
      const t=j/steps
      row(x+t*(u-x),z+t*(v-z),j===0?(a+angle(i-1))/2:a)
    }
    if(i===crestWalk.length-1)row(u,v,a)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
  mesh.name='南二路公园 · 红褐色步道'
  mesh.receiveShadow=true
  scene.add(mesh)
}

export function buildParkScenery(scene){
  crestPaving(scene)
  const k=hallKit(scene,parkName+' · 木桥与湖畔休憩区',0,0)
  footbridge(k)
  for(const seat of benches)bench(k,seat)
  const {at,yaw}=board
  for(const side of [-1,1]){
    const u=side*1.44
    k.shadow(...at(u,.03,0),1.43,1.18)
    k.out(stone,...at(u,.135,0),.41,.27,.51,yaw)
    k.out(iron,...at(u,.6,0),.14,.71,.14,yaw)
    k.box(brass,...at(u,.32,0),.16,.046,.16,yaw)
  }
  k.out(wood,...at(0,1.29,0),3.56,.91,.19,yaw)
  k.out(iron,...at(0,1.775,0),3.66,.09,.34,yaw)
  k.box(brass,...at(0,1.72,0),3.6,.03,.24,yaw)
  k.sign(...at(0,1.29,.101),3.4,.74,yaw,parkName,'','#1c5148','#fff1cb')
  k.finish()
  return {blocked:(x,z,r=.235)=>fixtures.some(item=>item.blocked(x,z,r))}
}
