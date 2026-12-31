import * as T from 'three'
import {footCrossings,laneWidth,medianHalf,ringPointAt,ringWidth} from './ringSection.js'

const edge=ringWidth/2,white='#ebece3',grass='#739648',stone='#dbd6be'

// The radar, overhead view and driving view use the same paint shapes.
// All coordinates below are metres along the street and to its right.
export function ringSurface(sections,draw){
  for(const s of sections){
    const a=s.start,b=s.length-s.end
    const point=(t,d)=>ringPointAt(s,t,d)
    const fill=(points,color=white,y=.004)=>draw(points.map(([t,d])=>point(t,d)),color,y)
    const strip=(lo,hi,l,r,color,y)=>{
      if(hi>lo)fill([[lo,l],[hi,l],[hi,r],[lo,r]],color,y)
    }
    const line=(lo,hi,d,w)=>strip(lo,hi,d-w/2,d+w/2)

    // Rounded, stone-edged noses stop at the back of the crosswalks.
    // No end cap at a bend: the next slab meets it on the bisector.
    const nose=Math.min(medianHalf,(b-a)*.45)
    const from=a+(a?nose:0),to=b-(s.end?nose:0)
    for(const [r,color,h] of [[medianHalf,stone,.159],[medianHalf-.21,grass,.17]]){
      strip(from,to,-r,r,color,h)
      for(const sign of [-1,1]){
        if(!(sign<0?a:s.end))continue
        const t=sign<0?from:to
        const arc=i=>[t+sign*r*nose/medianHalf*Math.sin(Math.PI*i/14),r*Math.cos(Math.PI*i/14)]
        for(let i=0;i<14;i++)fill([[t,0],arc(i),arc(i+1)],color,h)
      }
    }
    for(const side of [-1,1]){
      line(a,b,side*(edge-.26),.16)
      line(a,b,side*(medianHalf+.19),.14)
      const lo=a+(side<0&&a?Math.min(12,b-a):0)
      const hi=b-(side>0&&s.end?Math.min(12,b-a):0)
      for(const lane of [1,2]){
        const d=side*(medianHalf+lane*laneWidth)
        line(a,lo,d,.16)
        line(hi,b,d,.16)
        const count=Math.max(1,Math.round((hi-lo)/6.8)),step=(hi-lo)/count
        if(step>=2)for(let i=0;i<count;i++)line(lo+step*(i+.24),lo+step*(i+.76),d,.17)
      }
    }
    // Approach from either direction. The campus is on the right when
    // driving clockwise; the reverse approach turns left across the gap.
    for(const sign of [-1,1]){
      const start=sign<0,key=start?s.a:s.b
      if(!(start?a:s.end))continue
      const stop=start?a:b,foot=footCrossings.has(key)
      const zebra=foot?0:stop+sign*2.35
      if(!foot||start)for(let j=-13;j<=13;j++)line(zebra-1.6,zebra+1.6,j*.94,.49)
      line(stop-sign*.58-.19,stop-sign*.58+.19,sign*(edge+medianHalf)/2,edge-medianHalf-.48)
      for(let lane=0;lane<3;lane++){
        const d=sign*(medianHalf+laneWidth*(lane+.5))
        const mark=(back,shape)=>fill(shape.map(([u,v])=>[stop+sign*(u-back),d+sign*v]))
        for(const back of [6.6,24.2]){
          if(back+3.5>b-a||foot)continue
          mark(back,[[-2.34,-.15],[1,-.15],[1,.15],[-2.34,.15]])
          mark(back,[[.58,-.58],[2.43,0],[.58,.58]])
          if(lane===(start?0:2)){
            mark(back,[[-1.18,0],[-.8,0],[-.2,sign*.84],[-.58,sign*.84]])
            mark(back,[[-1.04,sign*.64],[-.06,sign*1.43],[.17,sign*.58]])
          }
        }
        for(const back of foot?[9,20]:[14.6,34.7,46]){
          if(back+2>b-a)continue
          for(const side of [-1,1])for(const end of [-1,1])
            mark(back,[[0,side*.61],[end*1.04,0],[end*.7,0],[0,side*.42]])
        }
      }
    }
  }
}

export function paintRingSurface(c,sections){
  c.save()
  ringSurface(sections,(points,color)=>{
    // The mesh carries the sharp white paint. Keep only a faint trace
    // in the low-resolution ground texture to avoid a halo at street level.
    c.globalAlpha=color===white?.16:1
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.closePath()
    c.fillStyle=color
    c.fill()
  })
  c.restore()
}

// A single batch keeps the lane markings crisp at drone height as well
// as at street level, where the base map has only two pixels per metre.
export function buildRingSurface(scene,sections){
  const vertices=[],colors=[],indices=[],color=new T.Color()
  function face(points,ink,y){
    const base=vertices.length/3
    color.set(ink)
    for(const [x,z,h=y] of points){
      vertices.push(x,h,z)
      colors.push(color.r,color.g,color.b)
    }
    for(let i=2;i<points.length;i++)indices.push(base,base+i-1,base+i)
  }
  ringSurface(sections,(points,ink,y)=>{
    face(points,ink,y)
    if(ink===stone){
      const wall=([x,z],[u,v])=>face([[x,z,0],[x,z,y],[u,v,y],[u,v,0]],'#938f80')
      if(points.length===4){
        wall(points[0],points[1])
        wall(points[2],points[3])
      }else wall(points[1],points[2])
    }
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name='环校外环路 · 六车道与中央绿化带'
  scene.add(mesh)
}
