import {branch,teaching,roomName,libraryUses} from './indoor-plan.mjs'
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
         const titles=f===branch?libraryUses:Array.from({length:f.floors},(_,i)=>roomName(i,-1)+' · '+roomName(i,1))
         floor.replaceChildren(...titles.map((s,i)=>new Option(((i+1)+'F')+'   '+s,(f===branch?'lib':'teach')+i)))
       }
    }
    if(!inside)return false
    const {u,v,n,level}=inside
    if(floor.selectedIndex!==n)floor.selectedIndex=n
    document.querySelector('#level').textContent=level
    g.setTransform(1,0,0,1,0,0);rect(0,0,328,328,'#aabfbb')
    g.translate(164,164);g.scale(7.1,7.1);g.translate(-u,-v)
    rect(-f.w/2,-f.d/2,f.w,f.d)
    if(f===teaching){
       stair(-3.6,-8.7,7.2,2.5)
       for(let s of [-1,1]){
          rect(s*11.64-6.42,3,12.84,7.78,'#c5dbc8')
          rect(s*11.64-1,3,2,1.4)
          text(s*11.64,7,roomName(n,s))
          rect(s*12.8-5.6,-10.6,11.2,7.6,'#d5e4dd')
       }
       text(0,7,'七号楼')
    }else{
       rect(-10,-8.5,20,17,n?'#92b3ae':'#c8d9b6')
       text(0,0,'中庭')
       stair(-3.6,-14.8,7.2,2.6)
       g.beginPath();g.arc(0,-6.24,2.16,0,Math.PI*2);g.fillStyle='#efc77f';g.fill()
       rect(-12,13,24,11,'#c5dbc8');text(0,18,n?libraryUses[n]:'入口')
       for(let s of [-1,1])rect(s*20-5,-24,10,48,'#d5e4dd')
    }
    g.translate(u,v);g.rotate(-(p.yaw+f.a))
    polygon([[0,0],[-6.8,-10],[6.8,-10]],'#007d7948')
    polygon([[0,-3.24],[2.2,2.22],[0,1.16],[-2.2,2.22]],'#08655d')
    g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=.42;g.stroke()
    return true
 }
}
