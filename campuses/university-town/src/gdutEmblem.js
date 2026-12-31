export const gdutEmblemUrl=new URL('./gdut-emblem.png',import.meta.url).href

// Share the decoded image, keeping each surface's own texture and colours.
let ready
export function onEmblemLoad(draw){
  if(typeof Image==='undefined')return
  ready??=new Promise(resolve=>{
    const image=new Image()
    image.onload=()=>resolve(image)
    // Keep the existing backing material on failure. Later views can retry.
    image.onerror=()=>{ready=undefined;resolve(null)}
    image.src=gdutEmblemUrl
  })
  return ready.then(image=>{if(image)draw(image)})
}
