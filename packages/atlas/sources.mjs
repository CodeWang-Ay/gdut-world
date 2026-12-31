// Used by pack:campus. Follow static imports (including inline game art) so
// the editable archive can be rebuilt outside this workspace. Do not include
// unrelated campus files, local media directories or installed dependencies.
import {createRequire} from 'node:module'
import {relative,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {viewOptions} from './template.mjs'

const root = fileURLToPath(new URL('../../',import.meta.url))
const {build} = createRequire(resolve('package.json'))('esbuild')
const {metafile} = await build({...viewOptions(),metafile:true})
const extras = new Set()
for (const path of Object.keys(metafile.inputs)) {
  const entry = relative(root, resolve(path)).split(sep).join('/')
  if (entry.startsWith('packages/') || entry.startsWith('campuses/university-town/src/')) extras.add(entry)
}
for (const file of ['template.mjs','sources.mjs','controls.html','walk.html','roam.css','panel.html','help.html','play.css','activities.html','hud.css','flight.css']) {
  extras.add('packages/atlas/'+file)
}
for(const id of ['raid','skydive']){
  extras.add('packages/'+id+'/panel.html')
  extras.add('packages/'+id+'/play.css')
}
extras.add('packages/racing/template.mjs')
extras.add('packages/vehicles/showroom.css')
extras.add('packages/vehicles/meters.css')
extras.add('campuses/university-town/index.html')
extras.add('campuses/university-town/src/race.css')
extras.add('campuses/university-town/src/flightHud.css')
extras.add('campuses/university-town/src/ufoOverlay.css')
extras.add('campuses/university-town/src/choices.css')
extras.add('packages/events/inlineAssets.mjs')
extras.add('packages/opening/opening.css')
console.log(JSON.stringify([...extras].sort()))
