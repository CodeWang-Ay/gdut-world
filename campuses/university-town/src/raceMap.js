import {lanes,middleRoute,blocks,specials,ponds} from './campusPlan.js'

export const kilometers=track=>(track.distance/1000).toFixed(2)+' km'

// Use the same projection for the selector, the detailed preview and the
// downloadable card. Fit north-up, including both ways to class.
export function projection(track,w,h,pad){
  const paths=track.paths??[track.preview??track.points],points=paths.flat()
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...zs),right=Math.max(...xs),bottom=Math.max(...zs)
  const scale=Math.min((w-2*pad)/(right-left||1),(h-2*pad)/(bottom-top||1))
  const project=([x,z])=>[w/2+(x-(left+right)/2)*scale,h/2+(z-(top+bottom)/2)*scale]
  return {paths:paths.map(path=>path.map(project)),project,scale}
}
const line=path=>path.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ')
export function silhouette(track){
  const {paths}=projection(track,66,44,4)
  return '<svg viewBox="0 0 66 44" aria-hidden="true">'+paths.map(p=>'<polyline points="'+line(p)+'"/>').join('')+'</svg>'
}

export function showMap(svg,track,local){
  const {paths,project,scale}=projection(track,300,180,19)
  const draw=path=>'M'+line(path.map(project))
  const water=(local?local.water:ponds).map(p=>draw(p)+'Z').join('')
  const roads=(local?local.roads:[...lanes.map(l=>l.points),middleRoute]).map(draw).join('')
  let campus=local?local.footprints.map(p=>draw(p)+'Z').join(''):''
  for(const [x,z,w,h] of local?[]:[...blocks,...specials]){
    const [u,v]=project([x-w/2,z-h/2])
    const a=w*scale,b=h*scale
    if(u+a<0||u>300||v+b<0||v>180)continue
    campus+='M'+u.toFixed(1)+' '+v.toFixed(1)+'h'+a.toFixed(1)+'v'+b.toFixed(1)+'h-'+a.toFixed(1)+'Z'
  }
  const [[x,y]]=paths[0],[u,v]=paths[0].at(-1)
  const stops=track.stops?track.points.slice(1,-1).map((p,i)=>{
    const [x,y]=project(p)
    return `<circle cx="${x}" cy="${y}" r="8" fill="#102533" stroke="currentColor"/>
      <text x="${x}" y="${y+3.5}" fill="white" font-size="11" font-weight="700" text-anchor="middle" stroke="none">${i+1}</text>`
  }).join(''):''
  // Keep the centre of the loop clear. The two stops in 东区 are very close.
  const landmarks=(track.landmarks??[]).map(([p,name])=>{
    const [x,y]=project(p),left=x<150,edge=left?66:233
    const row=name==='一饭'?y-13:name==='东八'?y+1:y
    return `<path d="M${x} ${y}L${edge} ${row}" stroke="#fff2c6" stroke-width="1.2"/>
      <circle cx="${x}" cy="${y}" r="3.5" fill="#fff2c6" stroke="#102533" stroke-width="1.5"/>
      <text x="${edge+(left?-4:4)}" y="${row+4}" text-anchor="${left?'end':'start'}"
        fill="#fff2c6" font-size="12" font-weight="700" stroke="none">${name}</text>`
  }).join('')
  const d=paths.map(p=>'M'+line(p)).join('')
  // All coordinates and names come from the local campus model.
  svg.innerHTML=`<path d="${water}" fill="#255362" stroke="none"/>
    <path d="${campus}" fill="#ffffff0c" stroke="none"/>
    <path d="${roads}" stroke="#b5ebea29" stroke-width="1.3"/>
    <path d="${d}" stroke="#102533" stroke-width="8"/>
    <path d="${d}" stroke="currentColor" stroke-width="3.6"/>
    <path class="raceFlow" d="M${line(paths[0])}" pathLength="100" stroke="#fff" stroke-width="4" stroke-dasharray="1 99"/>
    ${stops}${landmarks}<circle cx="${x}" cy="${y}" r="6" fill="var(--gold)" stroke="#102533" stroke-width="2.5"/>
    ${Math.hypot(u-x,v-y)>9?`<path d="M${u} ${v}v-14h11v7h-10" stroke="white" fill="white"/>`:''}`
}
