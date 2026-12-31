import {atlasTemplate} from '../../../packages/atlas/template.mjs'
// Run the walker's actual animation loop with a fixed frame interval, drawing
// only selected frames to keep this practical on software WebGL in CI.
import {build} from 'esbuild'
import {inlineAssets} from '../../../packages/events/inlineAssets.mjs'
import {chromium} from 'playwright'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const output=process.argv.includes('--preview')?'预览':'check/route'
fs.mkdirSync(output,{recursive:true})
const code=await build({
 entryPoints:['src/view.mjs'],bundle:true,format:'iife',write:false,minify:true,plugins:[inlineAssets,{
   name:'walk-test',setup(b){
    b.onLoad({filter:/packages[\\/]player[\\/]walk\.mjs$/},({path})=>{
     const imports="import {local} from '../../campuses/longdong/src/indoor-plan.mjs'\n"
     const contents=imports+fs.readFileSync(path,'utf8').replace('function draw(t){',`let testTime=0
     function draw(t){
       t=testTime+=125`).replace('    camera.updateMatrixWorld()',`
       if(cruise){
         const [,z]=local(guide,p.x,p.z)
         if(z>window.nextPoint)return true
         stopAuto();vx=vz=0
       }
       camera.updateMatrixWorld()`)
     return {contents,loader:'js'}
    })
   }
 }]
})
const html=atlasTemplate().replace('/*BUNDLE*/',()=>code.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('<body>','<body data-walk="plaza">')
fs.mkdirSync('check',{recursive:true})
fs.writeFileSync('check/route.html',html)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:output==='预览'?{width:1440,height:900}:{width:920,height:580},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 page.setDefaultTimeout(70000)
 await page.goto(pathToFileURL(process.cwd()+'/check/route.html').href)
 await page.locator('#splash').waitFor({state:'hidden'})
 async function leg(nextPoint,name,label,button='continueWalk'){
   await page.evaluate(v=>window.nextPoint=v,nextPoint)
   await page.click('#'+button)
   await page.waitForFunction(()=>document.querySelector('#continueWalk').getAttribute('aria-pressed')==='false')
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const title=await page.locator('#walkingAt').innerText()
   if(label)assert.match(title,label)
   if(name)await page.screenshot({path:output+'/'+name+'.jpg',quality:95})
   console.log(name||'end',title)
   assert.deepEqual(errors,[])
 }
 await leg(24.9,'教学楼台阶')
 await leg(12.8,'教学楼入口')
 await leg(-100,null,/教学门厅/)
 await page.click('#walkPlaces')
 await page.click('#rooms [data-go=plaza]')
 await leg(9.9,'图书馆门前',null,'routeAlt')
 await leg(-100,null,/图书馆中庭/)
}finally{await browser.close()}
