// Hand-drawn centrelines for the six individual metal letters, in a 100-unit
// square. The third coordinate gives each brush stroke its changing half-width.
import {CatmullRomCurve3,Vector3} from 'three'
const strokes=[
  // 广
  [[[44,6,1],[53,8,5],[61,13,4],[55,16,1]],
   [[29,29,1],[38,28,5],[55,22,3],[66,19,3.8],[60,27,2],[47,39,2.8],[30,64,4.6],[10,95,3],[8,97,.4]],
   [[58,34,1],[54,44,2.6],[52,47,2],[67,34,3],[75,30,1],[71,39,3.6],[65,46,1]],
   [[33,53,.6],[44,51,3.6],[64,46,2.4],[80,40,4.2],[89,40,.8]],
   [[39,58,.5],[47,58,3.2],[59,54,2.1],[77,52,3.2],[74,59,2.4],[58,76,2.6],[40,88,3.7],[33,87,.6]],
   [[55,56,2.5],[49,67,3.1],[51,77,2.2],[61,69,1]],
   [[50,67,.8],[61,63,3.1],[65,62,1]],
   [[72,70,1],[79,74,4.2],[82,80,2]]],
  // 东
  [[[18,37,1.3],[28,38,4.7],[45,31,2.3],[67,22,3.7],[75,23,.8]],
   [[53,5,1],[61,10,4.7],[57,20,3.7],[42,40,2.6],[29,55,3.7],[35,54,2.2],[59,38,2.5],[75,32,3.1],[69,42,2],[49,55,.6]],
   [[55,30,.6],[57,39,3.5],[54,66,2.6],[54,88,4.4],[50,92,2.6],[37,86,.8]],
   [[43,64,.5],[55,58,3.3],[65,52,1.2]],
   [[29,77,.7],[24,86,3.9],[18,90,4.1],[10,88,.6]],
   [[67,67,.6],[76,70,4.2],[80,76,3],[73,77,.6]]],
  // 工
  [[[30,29,.6],[38,33,5.2],[62,29,2.9],[77,26,5.4],[72,32,3.5],[58,47,4.7],[44,63,3.3],[37,68,1.1]],
   [[9,67,.8],[23,70,6.1],[37,66,4.2],[60,60,3.9],[77,55,2.5],[83,55,.5]]],
  // 业
  [[[34,12,.4],[41,19,4.6],[42,31,3.2],[40,35,.7]],
   [[60,5,1.5],[64,9,4.6],[57,30,3.1],[55,35,1]],
   [[22,27,.6],[30,30,4],[46,26,2.2],[50,23,.8]],
   [[9,44,1],[18,47,4.8],[29,45,3.4],[56,35,3],[71,31,4],[82,32,1.6]],
   [[40,35,1],[34,48,2.4],[37,49,1.8],[57,42,2.6],[50,49,2.6],[31,62,1],[48,58,4],[57,56,1.2]],
   [[24,67,.6],[31,69,3.8],[48,63,3],[55,62,1.2]],
   [[45,55,.7],[46,61,4.4],[44,77,2.5],[44,85,3],[36,80,2.3],[27,84,2.4],[18,94,4.6],[16,95,1.4]],
   [[62,66,1.2],[70,70,4.8],[75,78,3.2],[70,80,.4]]],
  // 大
  [[[8,62,1],[17,64,5.6],[33,59,3.5],[58,52,3.1],[77,42,3.7],[90,41,1.2]],
   [[48,9,1.1],[55,15,5.7],[56,28,4.3],[51,54,3.7],[44,69,3.5],[30,82,4],[18,87,.7]],
   [[65,58,.6],[73,65,3.5],[80,73,6.2],[87,77,1.5]]],
  // 学
  [[[20,19,.5],[29,26,4.5],[34,34,1.3]],
   [[53,4,.6],[56,9,5],[48,20,3.7],[39,24,1.2]],
   [[14,32,1.2],[22,39,4.4],[25,44,3.2],[34,37,2.1],[44,31,2.8],[52,31,.9]],
   [[35,25,1],[48,25,3.6],[56,26,2.7],[75,17,4.1],[80,19,3.3],[67,33,3.8],[60,42,1.3]],
   [[41,41,.5],[50,31,2.5],[57,28,1.3],[49,40,2],[42,45,.5]],
   [[25,51,.5],[33,54,3.8],[51,47,2.7],[72,43,4.1],[65,51,2.8],[46,63,2.6],[56,62,3],[65,64,3.9],[59,70,1.2]],
   [[10,75,.9],[20,78,5],[35,72,3.1],[54,66,2.5]],
   [[46,64,.6],[48,69,3.8],[48,90,3.6],[45,94,2.8],[30,88,.7]]]
]

// Silver backing, dark return, then a gently crowned brass face. Each strip
// follows the local normal, so the rim width stays constant on thin strokes.
function letterStroke({quad,tri},points,cx,cy,order){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'catmullrom',.38)
  const path=curve.getPoints((points.length-1)*3)
  const colors=['#625e54','#d7dddf','#fff8e9','#5b4025','#bd8748','#ffe6a1','#edbd65','#905f2b','#472f22','#ecece2','#a6a59a','#393837','#655c4d']
  let last
  for(const [i,p] of path.entries()){
    const v=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)])
    const len=Math.hypot(v.x,v.y),a=v.y/len,b=v.x/len
    const w=Math.max(.006,p.z*.014),r=w+.041,depth=order*.0011
    const row=[[-r,.451],[-r,.5],[-r+.008,.514],[-w,.514],[-w,.576],[-w*.69,.599],[0,.61],[w*.73,.599],[w,.576],[w,.514],[r-.008,.514],[r,.5],[r,.451]]
      .map(([offset,z])=>[cx+(p.x-50)*.0145+offset*a,cy+(50-p.y)*.0157+offset*b,z+depth])
    if(last)for(let k=0;k<row.length;k++){
      const j=(k+1)%row.length
      quad(last[k],last[j],row[j],row[k],colors[k])
    }
    if(i===0||i===path.length-1){
      const end=row[6].slice();end[2]=.49
      for(let k=0;k<row.length;k++)tri(end,row[k],row[(k+1)%row.length],colors[k])
    }
    last=row
  }
}

function flag({rod,quad,tri}){
  // The pole is at the gap between 工 and 业. A slack flag drops back
  // towards the support, exposing only a narrow, folded part of the fly.
  const x=1.132,z=.791,top=9.12
  rod(x,7.655,z,.039,3.04,'#cbc8b7',14,.028)
  rod(x,9.187,z,.058,.079,'#d9c9a3',12,.047)
  rod(x,6.26,z,.109,.157,'#7e7770')
  const cloth=(u,v,d=0)=>[x+u*(-.334+.083*Math.sin(v*5+u*7))-.107*Math.sin(Math.PI*u)-.049*Math.sin(u*7)*v,
    top-.176-.997*v-1.12*u*u+.20*v*u+.07*Math.sin(7*u)*v,
    z+.018+.193*u+.084*Math.sin(u*12+v*4)*Math.sin(u*Math.PI)+d]
  for(let j=0;j<16;j++)for(let i=0;i<28;i++){
    const u=i/28,U=(i+1)/28,v=j/16,V=(j+1)/16
    quad(cloth(u,v),cloth(U,v),cloth(U,V),cloth(u,V),'#e83b36')
  }
  for(const [cx,cy,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const start=r===3?-Math.PI/2:Math.atan2(5-cy,5-cx)
    const pt=i=>{
      const a=start+Math.PI*i/5,R=r*(i%2?.382:1)
      return [R*Math.cos(a),R*Math.sin(a)]
    }
    // Subdivide each point of the star to follow the fold in the flag.
    for(let i=0;i<10;i++){
      const a=pt(i),b=pt(i+1),n=r
      const at=(u,v)=>cloth((cx+(u*a[0]+v*b[0])/n)/30,(cy+(u*a[1]+v*b[1])/n)/20,.005)
      for(let u=0;u<n;u++)for(let v=0;v<n-u;v++){
        tri(at(u,v),at(u+1,v),at(u,v+1),'#ffd959')
        if(u+v<n-1)tri(at(u+1,v),at(u+1,v+1),at(u,v+1),'#ffd959')
      }
    }
  }
}

export function roofName(api){
  const {box,beam}=api
  for(const [i,glyph] of strokes.entries()){
    const x=1.01+(i-2.5)*1.496
    const rail=i===2?7.45:7.29
    for(const u of [x-.213,x+.213]){
      box(u,7.075,.377,.036,1.81,.043,'#2e302e')
      beam([u,6.19,-.64],[u,7.87,.37],.019,'#333933')
      box(u,6.204,-.64,.133,.034,.19,'#898982')
    }
    for(const y of [rail,7.94])box(x,y,.409,.64,.033,.089,'#423d32')
    glyph.forEach((points,j)=>letterStroke(api,points,x,8.025,j))
  }
  flag(api)
}
