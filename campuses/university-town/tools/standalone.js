import {readFile,writeFile} from 'node:fs/promises'
import {build} from 'vite'

// The hosted game fetches the MP4 encoder on demand. Bundle it together
// with all media for file://, without re-writing generated import expressions.
const {output}=await build({
  logLevel:'error',
  build:{write:false,assetsInlineLimit:()=>true,modulePreload:false,
    rollupOptions:{output:{inlineDynamicImports:true}}}
})
const page=output.find(file=>file.fileName==='index.html').source
const js=page.match(/<script type="module" crossorigin src="\/([^"]+)"><\/script>/)
const css=page.match(/<link rel="stylesheet" crossorigin href="\/([^"]+)">/)
if(!js||!css)throw Error('Missing Vite assets')
const script=output.find(file=>file.fileName===js[1]).code.replaceAll(/<\/script/gi,'<\\/script')
const styles=output.find(file=>file.fileName===css[1]).source
const license=await readFile(new URL('../LICENSE',import.meta.resolve('three')),'utf8')
// The globe textures are already embedded, so no separate image preloads.
const html=page.replace(/<link rel="preload" as="image" [^>]*>/g,'')
  .replace(css[0],()=>'<style>'+styles+'</style>')
  .replace(js[0],()=>'<script type="module">\n/*\n'+license+'\n*/\n'+script+'\n</script>')
if(html.includes('/assets/'))throw Error('Unresolved Vite asset in standalone page')
// Retain the old standalone filename for existing desktop shortcuts.
await Promise.all(['地球online-广工','广工漫游'].map(title=>writeFile('dist/'+title+'.html',html)))
