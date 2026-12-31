import {readFileSync} from 'node:fs'

// Keep one authoritative set of fields and control IDs for the shared club.
// The packaged single-file atlas needs no runtime fetch or external assets.
export function raceTemplate(){
  const source=new URL('../../campuses/university-town/',import.meta.url)
  const html=readFileSync(new URL('index.html',source),'utf8')
  const race=html.match(/<div id="raceHud"[\s\S]*?<\/dialog>/)?.[0]
  if(!race?.includes('id="raceGo"'))throw Error('未找到竞速俱乐部模板')
  const styles=readFileSync(new URL('src/race.css',source),'utf8')
  return `<style>
${styles}
#race,#raceHud{--gold:#ffda76}
#race{border-radius:19px;width:min(708px,95vw)}
#race::backdrop{background:#04112099}
#race .raceLayout{display:block}
#raceTracks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:12px 16px;border:none}
#raceTracks button{margin:0;justify-content:center;gap:10px;padding:9px 4px;min-width:0}
#race .raceBody{padding-top:6px}
#race .raceHero h3{font-size:clamp(20px,4vw,29px)}
#race .raceHead svg{stroke-width:2.5}
#raceHud:not([hidden]){top:16px}
@media(max-width:720px),(max-height:510px){
  body[data-activity=race] #walking #playTools{left:12px;top:84px;transform:none}
}
@media(max-width:640px){
  #raceTracks{padding:9px 8px;gap:4px}
  #raceTracks svg{display:none}
  #raceTracks b{font-size:clamp(11px,3.2vw,14px)}
  #raceTracks button{padding:7px 2px;text-align:center}
  #raceTracks small{font-size:10px}
  #raceHud:not([hidden]){top:10px;left:50%;transform:translateX(-50%)}
  #race .raceBar button{font-size:12px}
}
@media(max-width:365px){
  #race .raceBar button{font-size:11px;padding-inline:4px}
  #raceHud:not([hidden]){transform:translateX(-50%) scale(.89);transform-origin:top center}
}
</style>
${race}`
}
