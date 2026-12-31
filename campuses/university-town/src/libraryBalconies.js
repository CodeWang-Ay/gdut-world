import * as T from 'three'

// Split an axis-aligned wall into solid panels surrounding the doorways.
// All limits are expressed in the wall's horizontal and vertical coordinates.
export function cutWall(left,right,bottom,top,holes,draw){
  let panels=[[left,right,bottom,top]]
  for(const [a,b,c,d] of holes){
    const next=[]
    for(const [l,r,y,h] of panels){
      if(a>=r||b<=l||c>=h||d<=y){next.push([l,r,y,h]);continue}
      const x0=Math.max(a,l),x1=Math.min(b,r)
      if(a>l)next.push([l,a,y,h])
      if(b<r)next.push([b,r,y,h])
      if(c>y)next.push([x0,x1,y,c])
      if(d<h)next.push([x0,x1,d,h])
    }
    panels=next
  }
  for(const [l,r,y,h] of panels)if(r-l>.001&&h-y>.001)draw((l+r)/2,(y+h)/2,r-l,h-y)
}

// u runs along the facade, v increases outwards from the library centre.
// The corner balconies need a right-angle approach from the reading room.
export function libraryBalconies(group,box,signBoard,plan,{sx,sz,sy,deck,rise}){
  const doors=[],half=1.13
  plan.exits=[]
  function add(nx,nz,u,y,v,width,rail,corner=false){
    const level=Math.round((y-deck)/(rise*sy)),floor=deck+level*rise*sy
    const point=(a,b)=>nx?[nx*b,a]:[a,nz*b]
    const uv=(x,z)=>nx?[z,nx*x]:[x,nz*z]
    const place=(col,a,h,b,w,t,d)=>{
      const [x,z]=point(a,b)
      box(col,x,h,z,nx?d:w,t,nx?w:d)
    }
    const inner=nx?33:23.5,side=nx?23.5:33,sign=Math.sign(u)
    const bend=corner?Math.min(inner-1.8,v-1.85):inner
    const start=corner?side:inner,end=corner?Math.abs(u)-half:v-.18
    const length=end-start,base=y+.05
    const [x,z]=corner?point(sign*side,bend):point(u,inner)
    const sideWall=corner?!!nz:!!nx
    const axis=sideWall?'x':'z',wallSign=Math.sign(sideWall?x:z)
    const centre=sideWall?(z-23.5)/sz:x/sx
    plan.exits.push({level,axis,sign:wallSign,centre,half:half/(sideWall?sz:sx)})
    const inward=sideWall?[-wallSign,0]:[0,-wallSign]
    signBoard(x+.18*inward[0],floor+2.87,z+.18*inward[1],1.78,.36,
      Math.atan2(...inward),(level+2)+'F   阳 台','BALCONY')
    const door={nx,nz,u,y,v,level,floor,base,rail,width,point,uv,corner,bend,side,inner,
      entry:[x,z],progress:0,open:false}
    doors.push(door)

    // A short stair bridges the balcony height and the floor grid.
    const wall=0xd6d2c7,stone=0xaaa69e,frame=0x55616a
    const steps=Math.max(1,Math.ceil(Math.abs(base-floor)/.16))
    const passage=(col,a,h,b,w,t,d)=>corner?place(col,sign*b,h,bend+a,d,t,w):place(col,u+a,h,b,w,t,d)
    for(let i=0;i<steps;i++){
      const h=floor+(base-floor)*(i+.5)/steps
      const depth=length/steps
      passage(stone,0,h-.1,start+depth*(i+.5),half*2,.2,depth+.002)
      if(steps>1)passage(0xe5dac2,0,h+.003,start+depth*i+.028,half*2-.06,.009,.042)
      for(const s of [-1,1])passage(0x766c60,s*(half-.012),h+.05,start+depth*(i+.5),.028,.23,depth)
    }
    const bottom=Math.min(base,floor)-.08,top=Math.max(base,floor)+2.62
    const mid=(start+end)/2
    for(const s of [-1,1])passage(wall,s*(half+.045),(bottom+top)/2,mid,.09,top-bottom,length)
    passage(wall,0,top,mid,2*half,.1,length)
    passage(0xffedbf,0,top-.06,mid,.18,.03,length*.64)
    if(corner){
      const a=bend-half,b=v-.18
      place(stone,u,base-.1,(a+b)/2,2*half,.2,b-a)
      place(wall,u,top,(a+b)/2,2*half,.1,b-a)
      place(wall,u,(top+bottom)/2,a-.045,2*half,top-bottom,.09)
      for(const s of [-1,1]){
        const from=s===sign?a:bend+half
        place(wall,u+s*(half+.045),(top+bottom)/2,(from+b)/2,.09,top-bottom,b-from)
      }
    }
    if(top>base+2.55)place(wall,u,(top+base+2.55)/2,v-.165,half*2,top-base-2.55,.08)
    place(stone,u,base-.08,v-.09,half*2,.16,.2)
    for(const s of [-1,1]){
      place(frame,u+s*1.02,y+1.29,v-.065,.16,2.52,.25)
      place(0xc2cbd1,u+s*.974,y+1.29,v+.08,.054,2.52,.055)
    }
    place(frame,u,y+2.54,v-.065,2.2,.1,.25)
    place(frame,u,y+.064,v-.04,2.07,.028,.21)
    return door
  }

  // Cut both the outside curtain and the inner lining of the lower bays.
  function cutPanels(glass){
    const panels=[]
    for(const [x,y,z,w,h,d,shade] of glass){
      const across=w>d,holes=[]
      for(const door of doors){
        const {nx,u,v,base,floor}=door
        if(across===!!nx)continue
        const depth=door.uv(x,z)[1]
        if(Math.abs(depth-v)<.16)holes.push([u-.98,u+.98,base,base+2.45])
        if(!door.corner&&Math.abs(depth-door.inner)<.16)
          holes.push([u-half,u+half,floor,floor+2.62])
      }
      const a=across?x:z,l=across?w:d
      cutWall(a-l/2,a+l/2,y-h/2,y+h/2,holes,(p,b,len,t)=>
        panels.push(across?[p,b,z,len,t,d,shade]:[x,b,p,w,t,len,shade]))
    }
    return panels
  }

  // Two instanced batches for all moving glass leaves and their hardware.
  let leaves,hardware
  function build(){
    function batch(name,n,material){
      const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,n*doors.length)
      mesh.name=name
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      group.add(mesh)
      return mesh
    }
    leaves=batch('图书馆 · 阳台双扇玻璃门',2,new T.MeshStandardMaterial({
      color:0x63869a,roughness:.28,transparent:true,opacity:.56,depthWrite:false
    }))
    hardware=batch('图书馆 · 阳台门框与把手',12,new T.MeshStandardMaterial({color:0xb5c3c9,metalness:.32}))
    // The flight index samples the closed panels once, even if the
    // first takeoff happens while a door is open.
    leaves.userData.flightDoors=doors
    doors.forEach(update)
    leaves.userData.closedMatrices=leaves.instanceMatrix.array.slice()
    leaves.computeBoundingSphere()
    hardware.computeBoundingSphere()
  }
  const matrix=new T.Matrix4()
  function update(door,i){
    const {u,v,y,nx,point,progress}=door
    let k=i*12
    function part(mesh,index,a,h,b,w,t,d){
      const [x,z]=point(a,b)
      mesh.setMatrixAt(index,matrix.makeScale(nx?d:w,t,nx?w:d).setPosition(x,h,z))
      mesh.instanceMatrix.needsUpdate=true
    }
    for(const s of [-1,1]){
      const centre=u+s*(.49+progress*progress*(3-2*progress)*.96)
      part(leaves,2*i+(s+1)/2,centre,y+1.28,v+.04,.95,2.38,.06)
      for(const j of [-1,1]){
        part(hardware,k++,centre+j*.469,y+1.28,v+.04,.046,2.42,.072)
        part(hardware,k++,centre,y+1.28+j*1.19,v+.04,.94,.05,.072)
        part(hardware,k++,centre-s*.36,y+1.16,v+.04+j*.066,.038,.48,.077)
      }
    }
  }
  function tick(dt){
    let changed=false
    doors.forEach((door,i)=>{
      const target=Number(door.open)
      if(door.progress===target)return
      door.progress=T.MathUtils.clamp(door.progress+(door.open?1:-1)*dt/.56,0,1)
      update(door,i)
      changed=true
    })
    return changed
  }
  function action(x,z,ground){
    if(ground<9||Math.abs(x)>43||Math.abs(z)>33)return
    for(const door of doors){
      const [a,b]=door.uv(x,z)
      if(Math.abs(ground-door.base)>1.55||Math.abs(a-door.u)>1.34||Math.abs(b-door.v)>1.95)continue
      return {label:door.open?'关闭阳台门':'打开阳台门',toggle(){
        if(door.open&&Math.abs(b-door.v)<.45)return false
        door.open=!door.open
        return true
      }}
    }
  }
  function height(x,z,previous,r){
    for(const door of doors){
      const {base,floor,uv,u,v,inner,side,rail,width,bend,corner,level}=door
      if(Math.abs(previous-floor)>2.1)continue
      const [a,b]=uv(x,z),du=Math.abs(a-u),dv=b-v
      const start=corner?side:inner,end=corner?Math.abs(u)-half:v-.18
      const p=corner?Math.sign(u)*a:b
      const across=corner?Math.abs(b-bend):du
      if(Math.abs(dv)<r+.08&&du<half&&(!door.open||door.progress<1||du>.9-r))return null
      if(p>=start-.5&&p<=end+(corner?r:0)&&across<half-r){
        return T.MathUtils.lerp(floor,base,T.MathUtils.clamp((p-start)/(end-start),0,1))
      }
      if(corner&&du<half-r&&b>=bend-half+r&&dv<-.18)return base
      if(dv<-.181||b>rail-r-.06||du>width/2-r-.08)continue
      if(dv<r+.08&&du>=half)return null
      if(corner){
        // Stay clear of the outer pier and the open centre of the L gallery.
        if(Math.abs(x)>39.15-r&&Math.abs(z)>28.74-r)return null
        if(door.nz<0&&u<0&&level===3&&z< -26+r&&x< -35.5+r)return null
        if(door.nz>0&&u<0&&level===5&&z>25.65-r&&x< -33.8+r)return null
      }
      return base
    }
  }
  return {doors,add,cutPanels,build,tick,action,height}
}
