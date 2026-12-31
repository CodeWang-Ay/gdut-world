import {existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {raceTemplate} from '../racing/template.mjs'
import {inlineAssets} from '../events/inlineAssets.mjs'

// Keep the studio, gauges and control artwork in sync with University Town.
// The atlas toolbar already owns #garage and has no persistent parking lot.
function townControls(html,source){
  const buttons=new Map()
  for(const [button,id] of source.matchAll(/<button [^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/button>/g))buttons.set(id,button)
  const blocks={
    boardRide:buttons.get('act')?.replace('id="act"','id="boardRide" aria-keyshortcuts="E"'),
    diveStart:buttons.get('diveStart')?.replace('</button>','<span id="diveBest"></span><span>离机后可提前开伞</span></button>'),
    garage:source.match(/<section id="garage">[\s\S]*?<\/section>/)?.[0]
      ?.replace('id="garage"','id="showroom"').replace(/<div class="setRow" id="garageReturn">[\s\S]*?<\/div>/,''),
    compass:source.match(/<div id="compass"[^>]*>[\s\S]*?<\/div>/)?.[0],
    showControls:source.match(/<div id="showControls"[^>]*>[\s\S]*?<\/div>/)?.[0],
    identity:source.match(/<div class="identity">[\s\S]*?<\/div>\s*<\/div>/)?.[0],
    flightMap:buttons.get('map')?.replace('id="map"','id="flightMap"'),
    flightVertical:source.match(/<div id="flightVertical"[^>]*>[\s\S]*?<\/div>/)?.[0],
    flightReadout:source.match(/<div id="flightReadout"[\s\S]*?<div id="flightHelp"[\s\S]*?<\/div>/)?.[0]
      ?.replace('<div id="flightGears"', '<strong id="flightSite"></strong><div id="flightGears"'),
    stereo:source.match(/<section id="stereo"[\s\S]*?<\/section>/)?.[0],
    weatherOptions:source.match(/<div class="weather-options" role="group" aria-label="天气">[\s\S]*?<\/div>/)?.[0],
    speed:source.match(/<div id="speed" hidden>[\s\S]*?<\/div>\s*<\/div>/)?.[0],
    resizeMini:buttons.get('resizeMini')?.replace('aria-controls="mini"','aria-controls="localMap"')
  }
  return html.replace('<div class="walkBottom">','<div class="walkBottom"><!--town:boardRide-->')
    .replace('<span>拖动环视</span>','<span>拖动环视</span><span><kbd>E</kbd> 交互</span><span><kbd>M</kbd> 地点</span>')
    .replace('<button id="walk"', '<button class="glass" id="currentLocation" hidden>当前位置</button><button id="walk"')
    .replace(/<button id="localMap"[^>]*>[\s\S]*?<\/button>/,
    map=>'<div class="miniFrame">'+map+'<!--town:resizeMini--></div>')
    .replace(/<!--town:(\w+)-->/g,(_,id)=>{
      const control=blocks[id]??buttons.get(id)
      if(!control)throw Error('缺少大学城漫游控件 '+id)
      return control
    })
}

// All five offline atlases share the same controls, garage and collection book.
// Inline them before inserting the JS bundle so file URLs need no fetch at runtime.
export function atlasTemplate(){
  let html=readFileSync('src/view.html','utf8')
  for(const [marker,file] of [
    ['/*PLAY_STYLE*/','play.css'],
    ['<!--PLAY_CONTROLS-->','controls.html'],
    ['<!--WALK_ACTIONS-->','walk.html'],
    ['<!--PLAY_PANEL-->','panel.html'],
    ['<!--PLAY_HELP-->','help.html']
  ]){
    if(!html.includes(marker))throw Error('缺少漫游模板标记 '+marker)
    html=html.replace(marker,()=>readFileSync(new URL(file,import.meta.url),'utf8').trimEnd())
  }
  const fragment=path=>readFileSync(new URL(path,import.meta.url),'utf8').trimEnd()
  if(!html.includes('<dialog id="about"')||!html.includes('</head>'))throw Error('缺少挑战面板插入位置')
  const modes=['raid','skydive']
  const town=fragment('../../campuses/university-town/index.html')
  html=townControls(html,town)
  // Use a dormant copy of the common opening without the town-only destinations.
  const opening=town.match(/<section id="opening"[\s\S]*?<\/section>/)[0]
    .replace(/(<select id="spawn"[^>]*>)[\s\S]*?<\/select>/,'$1</select>')
  const css=[fragment('roam.css'),fragment('../vehicles/showroom.css'),fragment('../vehicles/meters.css'),fragment('../vehicles/stereo.css'),
    fragment('../../campuses/university-town/src/choices.css'),fragment('hud.css'),fragment('../player/showcase.css'),
    fragment('../../campuses/university-town/src/flightHud.css'),fragment('flight.css'),
    fragment('../../campuses/university-town/src/ufoOverlay.css'),
    ...modes.map(id=>fragment('../'+id+'/play.css')),
    fragment('phone.css'),fragment('phone-overview.css'),fragment('../events/emblemFeedback.css'),
    fragment('../opening/opening.css')].join('\n')
  const panels=modes.map(id=>fragment('../'+id+'/panel.html')).join('\n')
  return html.replace('</head>',()=>'<style>'+css+'</style></head>')
    .replace('<dialog id="about"',()=>'<template id="introTemplate">'+opening+'</template>\n<dialog id="about"')
    .replace('<dialog id="about"',()=>fragment('activities.html')+'\n'+panels+'\n'+raceTemplate()+'\n<dialog id="about"')
}

export function viewOptions(){
  // Archive builds may have npm dependencies only inside the selected campus.
  return {absWorkingDir:process.cwd(),nodePaths:[resolve('node_modules')],entryPoints:['src/view.mjs'],
    define:{__LOCAL_AE86__:String(existsSync(new URL('../../campuses/university-town/src/music/一路向北.m4a',import.meta.url)))},
    bundle:true,write:false,format:'iife',legalComments:'none',minify:true,target:'es2020',plugins:[inlineAssets]}
}
