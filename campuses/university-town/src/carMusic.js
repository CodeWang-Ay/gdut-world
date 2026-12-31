import {roamStore} from './raidInstance.js'
import {registerMusic} from './gameSound.js'
import {ae86Music} from '../../../packages/vehicles/ae86Music.js'

// Keep the user's play/pause choice separate from a temporary interruption
// (dismount, map, tab switch). A single media element retains its playhead.
export function musicPlayer(audio,presets,change,report){
  let tracks=presets,index=0,active=false,wanted=false,request=0,localURL
  let theme=null,regular,offset=0
  function update(loading=false){
    change(tracks,index,active&&wanted,loading)
  }
  function failed(error,loading=false){
    wanted=false
    update()
    if(loading)report('音乐加载失败，点击播放重试')
    else report(error?.name==='NotAllowedError'?'点击播放按钮继续听歌':'这首歌无法播放，请换一首或选择其他音频文件')
  }
  async function sync(){
    const token=++request
    if(active&&wanted){
      const track=tracks[index]
      if(!audio.src){
        let src=track.src
        // Only the public bundle defers built-in songs. A pause, dismount or
        // change of track while loading invalidates this playback request.
        if(src?.load){
          update(true)
          try{src=await src.load()}
          catch(error){
            if(token===request&&wanted)failed(error,true)
            return
          }
          if(token!==request||!wanted)return
        }
        audio.src=src??(localURL=URL.createObjectURL(track.file))
      }
      if(offset){audio.currentTime=offset;offset=0}
      audio.loop=track===theme
      audio.play().catch(error=>{
        if(token===request&&wanted)failed(error)
      })
    }else audio.pause()
    update()
  }
  function unload(){
    audio.pause()
    audio.removeAttribute('src')
    if(localURL){URL.revokeObjectURL(localURL);localURL=null}
    offset=0
  }
  function select(next){
    unload()
    index=(next+tracks.length)%tracks.length
    wanted=true
    sync()
  }
  audio.onended=()=>{if(active&&wanted&&audio.ended)select(index+1)}
  audio.onerror=()=>{if(audio.error&&wanted)failed(audio.error)}
  return {
    // Passing no song during a temporary interruption preserves manual pause.
    // An actual change of car swaps playlists, including the old playhead.
    activate(on,song=theme){
      if(active===on&&song===theme)return
      if(song!==theme){
        if(!theme)regular={tracks,index,wanted,offset:offset||audio.currentTime}
        unload()
        theme=song
        if(theme){
          tracks=[theme,...regular.tracks]
          index=0
          wanted=true
        }else{
          ;({tracks,index,wanted,offset}=regular)
          regular=null
        }
      }
      active=on
      sync()
    },
    toggle(){wanted=!wanted;sync()},
    skip(delta){select(index+delta)},
    select,
    local(files){
      if(!files.length)return
      const base=theme?[theme,...presets]:presets
      tracks=base.concat(Array.from(files,file=>({file,title:file.name.replace(/\.[^.]+$/,'')||file.name})))
      select(base.length)
    }
  }
}

function clock(seconds){
  const s=Math.floor(seconds)
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}

export function carMusic(root,nowPlaying,message){
  const presets=[
    {title:'环校晴天',src:new URL('./music/sunlit-loop.mp3',import.meta.url).href},
    {title:'湖畔夜航',src:new URL('./music/lakeside.mp3',import.meta.url).href}
  ]
  const $=s=>root.querySelector(s)
  const audio=new Audio(),play=$('#musicPlay'),menu=$('#musicMenu'),panel=$('#musicPanel')
  const list=$('#musicList'),seek=$('#musicSeek'),volume=$('#musicVolume'),files=$('#musicFiles')
  const theme=ae86Music(document.querySelector('#ae86Music'))
  registerMusic(audio)
  const key='gdut.music.volume'
  try{volume.value=roamStore.getItem(key)??volume.value}catch{}
  function setVolume(){
    audio.volume=Number(volume.value)/100
    $('output').value=volume.value+'%'
  }
  setVolume()
  volume.oninput=setVolume
  volume.onchange=()=>{try{roamStore.setItem(key,volume.value)}catch{}}

  function progress(){
    const duration=Number.isFinite(audio.duration)?audio.duration:0
    seek.disabled=!duration
    seek.max=duration||1
    seek.value=audio.currentTime
    $('#musicTime').textContent=clock(audio.currentTime)
    $('#musicEnd').textContent=clock(duration)
  }
  audio.ontimeupdate=audio.ondurationchange=audio.onemptied=progress
  seek.oninput=()=>{audio.currentTime=Number(seek.value)}
  let playlist
  function update(tracks,index,playing,loading){
    if(playlist!==tracks){
      playlist=tracks
      list.replaceChildren(...tracks.map(({title},i)=>{
        const b=document.createElement('button')
        b.textContent=title
        b.title=title
        b.onclick=()=>player.select(i)
        return b
      }))
    }
    list.querySelector('[aria-current]')?.removeAttribute('aria-current')
    list.children[index].setAttribute('aria-current','true')
    $('#musicTitle').textContent=loading?'音乐加载中…':tracks[index].title
    play.setAttribute('aria-label',loading?'取消播放':playing?'暂停音乐':'播放音乐')
    root.classList.toggle('playing',playing)
    nowPlaying(playing&&!loading?tracks[index].title:'')
  }
  const player=musicPlayer(audio,presets,update,text=>{
    expand(false)
    message(text)
  })
  function expand(open){
    menu.setAttribute('aria-expanded',String(open))
    panel.hidden=!open
    if(open)list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
  }
  menu.onclick=()=>expand(panel.hidden)
  play.onclick=player.toggle
  $('#musicPrev').onclick=()=>player.skip(-1)
  $('#musicNext').onclick=()=>player.skip(1)
  $('#musicAdd').onclick=()=>files.click()
  files.onchange=()=>{
    player.local(files.files)
    files.value=''
  }
  document.addEventListener('pointerdown',e=>{
    if(!panel.hidden&&!root.contains(e.target))expand(false)
  })
  return {
    driving(on,car){
      if(root.hidden===on){
        root.hidden=!on
        if(!on)expand(false)
      }
      player.activate(on,car===undefined?undefined:theme(car))
    },
    handleKey(e,code){
      if(root.hidden)return false
      if(code==='Escape'&&!panel.hidden)expand(false)
      else if(code==='KeyJ'||code==='BracketLeft'||code==='BracketRight'){
        if(!e.repeat){
          if(code==='KeyJ')player.toggle()
          else player.skip(code==='BracketLeft'?-1:1)
        }
      }else return false
      e.preventDefault()
      return true
    }
  }
}
