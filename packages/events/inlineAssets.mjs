import {readFile} from 'node:fs/promises'

// University Town's Vite entry uses module-relative URLs. Convert those same
// static references into esbuild data imports before producing a file:// IIFE.
export const inlineAssets = {
  name: 'gdut-inline-assets',
  setup(build) {
    build.initialOptions.loader = {
      '.png':'dataurl', '.jpg':'dataurl', '.jpeg':'dataurl', '.webp':'dataurl',
      '.svg':'dataurl', '.mp3':'dataurl', ...build.initialOptions.loader,
    }
    build.onLoad({filter:/[\\/]university-town[\\/]src[\\/].*\.js$/}, async ({path}) => {
      const imports = []
      const source = await readFile(path, 'utf8')
      const code = source.replace(
        /new URL\(\s*(['"])(\.\/[^'"]+\.(?:png|jpe?g|webp|svg|mp3))\1\s*,\s*import\.meta\.url\s*\)/g,
        (_, quote, asset) => {
          const binding = '__gdutAsset' + imports.length
          imports.push('import ' + binding + ' from ' + JSON.stringify(asset))
          return 'new URL(' + binding + ')'
        })
      return {contents: [...imports, code].join('\n'), loader:'js'}
    })
  },
}
