import {branch,teaching,rooms,floorNames} from './indoor-plan.mjs'
import {libraryUses} from './library-inside.mjs'
export function floorMap(arrival){
 const floor=document.querySelector('#floorJump'),slot=document.querySelector('#floorSlot')
 const canvas=document.querySelector('#locator'),g=canvas.getContext('2d')
 const north=document.querySelector('#localMap b')
 let mode
 floor.onchange=()=>arrival(floor.value)
 function rect(x,z,w,d,c='#fffaf2'){
   g.fillStyle=c;g.fillRect(x,z,w,d)
 }
 function polygon(pts,color){
   g.beginPath();for(const [x,y] of pts)g.lineTo(x,y)
   g.fillStyle=color;g.fill()
 }
 function text(x,z,words){
   g.fillStyle='#305855';g.font='bold 2.35px sans-serif';g.textAlign='center';g.textBaseline='middle'
   g.fillText(words,x,z)
 }
 function stair(x,z,w,d){
    rect(x,z,w,d,'#f1c783')
    for(let j=1;j<9;j++)rect(x+w*j/9,z,.1,d,'#b68c4e')
 }
 return (inside,p)=>{
    const f=inside?.f
    if(mode!==f){
       mode=f
       slot.hidden=!f;north.hidden=!!f
       if(f){
         const titles=f===branch?libraryUses:rooms.map(list=>list.join(' · '))
         floor.replaceChildren(...titles.map((s,i)=>new Option((f===branch?floorNames[i]:(i+1)+'F')+'   '+s,(f===branch?'lib':'teach')+i)))
       }
    }
    if(!inside)return false
    const {u,v,n,level}=inside
    if(floor.selectedIndex!==n)floor.selectedIndex=n
    document.querySelector('#level').textContent=level
    g.setTransform(1,0,0,1,0,0);rect(0,0,328,328,'#aabfbb')
    g.translate(164,164);g.scale(7.1,7.1);g.translate(-u,-v)
    if(f===teaching){
       rect(n>4?-8.37:-28.4,-5.31,n>4?16.74:56.8,11.23)
       stair(-2.83,-5.1,5.93,3.77)
       if(n<5)for(let s of [-1,1]){
          const a=s<0?0:3,b=s<0?1:2
          rect(23.1*s-5.35,5.91,10.7,16.11)
          rect(23.1*s-5,8.41,10,13.32,'#cbdcca');text(23.1*s,15,rooms[n]?.[a]||'')
          rect(12.23*s-5.24,-5.08,10.48,6.72,'#cbdcca');text(12.23*s,-1.81,rooms[n]?.[b]||'')
       }
       if(!n)rect(-5.31,5.72,10.62,14,'#dcdccc')
    }else{
       rect(-14,-44,28,44)
       if(n>0)rect(-7.4,-30.4,14.8,19.68,'#9fc6c7')
       rect(-13.5,-43.6,27,9.9,'#cee2c8')
       text(0,-38.9,n?libraryUses[n]:'共享空间')
       stair(6.3,-16.2,4.6,3.9)
       if(!n){
         rect(-7.24,0,14.48,8,'#dddccf')
         g.strokeStyle='#98b7b0';g.lineWidth=1.3;g.beginPath();g.arc(0,-24,3.32,0,Math.PI*2);g.stroke()
         rect(-8,-7.4,5,1.53,'#d2a972')
       }
    }
    g.translate(u,v);g.rotate(-(p.yaw+f.a))
    polygon([[0,0],[-6.8,-10],[6.8,-10]],'#007d7948')
    polygon([[0,-3.24],[2.2,2.22],[0,1.16],[-2.2,2.22]],'#08655d')
    g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=.42;g.stroke()
    return true
 }
}
