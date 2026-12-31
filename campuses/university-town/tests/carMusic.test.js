import test from 'node:test'
import assert from 'node:assert/strict'
import {musicPlayer} from '../src/carMusic.js'

function setup(tracks=[{title:'Day',src:'day.mp3'},{title:'Night',src:'night.mp3'}]){
  const audio={
    paused:true,ended:false,src:'',currentTime:0,
    play(){this.paused=false;return Promise.resolve()},
    pause(){this.paused=true},
    removeAttribute(name){assert.equal(name,'src');this.src='';this.currentTime=0;this.ended=false}
  }
  const cabin={},errors=[]
  const player=musicPlayer(audio,tracks,
    (tracks,index,playing,loading)=>Object.assign(cabin,{tracks,index,playing,loading}),err=>errors.push(err))
  player.activate(true)
  return {audio,player,cabin,errors}
}

test('public audio loads only on play and can retry after a failed download',async()=>{
  let attempts=0
  const src={async load(){
    if(++attempts===1)throw Error('offline')
    return 'blob:day'
  }}
  const {audio,player,cabin,errors}=setup([{title:'Day',src}])
  assert.equal(attempts,0)
  player.toggle()
  assert.ok(cabin.loading&&audio.paused)
  await Promise.resolve()
  assert.ok(!cabin.loading&&!cabin.playing&&!audio.src)
  assert.match(errors[0],/重试/)
  player.toggle()
  await Promise.resolve()
  assert.equal(audio.src,'blob:day')
  assert.ok(cabin.playing&&!cabin.loading&&!audio.paused)
  player.activate(false)
  player.activate(true)
  assert.equal(attempts,2)
})

test('pending music cannot start or raise an error after a pause, dismount or track change',async()=>{
  for(const action of ['pause','dismount','skip','reject']){
    const {promise,resolve,reject}=Promise.withResolvers()
    const {audio,player,cabin,errors}=setup([
      {title:'Day',src:{load:()=>promise}},{title:'Night',src:'night.mp3'}
    ])
    player.toggle()
    assert.ok(cabin.loading)
    if(action==='pause')player.toggle()
    else if(action==='dismount')player.activate(false)
    else player.skip(1)
    if(action==='reject')reject(Error('offline'))
    else resolve('blob:day')
    await Promise.resolve()
    const changed=action==='skip'||action==='reject'
    assert.equal(audio.src,changed?'night.mp3':'')
    assert.equal(audio.paused,!changed)
    assert.equal(cabin.loading,false)
    assert.deepEqual(errors,[])
  }
})

test('the stereo loads on demand, resumes an interrupted drive and respects manual pause',()=>{
  const {audio,player,cabin}=setup()
  assert.ok(audio.paused&&!audio.src)
  player.toggle()
  assert.equal(audio.src,'day.mp3')
  assert.ok(cabin.playing&&!audio.paused)
  audio.currentTime=29
  player.activate(false)
  assert.ok(audio.paused&&!cabin.playing)
  player.activate(true)
  assert.equal(audio.currentTime,29)
  assert.ok(!audio.paused)
  player.toggle()
  player.activate(false)
  player.activate(true)
  assert.ok(audio.paused)
})

test('skip and natural playback wrap the playlist without starting a track outside a car',()=>{
  const {audio,player,cabin}=setup()
  player.skip(-1)
  assert.equal(cabin.index,1)
  assert.equal(audio.src,'night.mp3')
  audio.ended=true
  audio.onended()
  assert.equal(audio.src,'day.mp3')
  player.activate(false)
  audio.ended=true
  audio.onended()
  assert.ok(audio.paused)
  assert.equal(cabin.index,0)
})

test('local selection is session-only and releases the old object URL on a track change',async()=>{
  const {audio,player,cabin}=setup()
  const song=name=>Object.assign(new Blob(['test'],{type:'audio/mpeg'}),{name})
  player.local([song('My song.mp3'),song('夜晚.mp3')])
  const url=audio.src
  assert.ok(url.startsWith('blob:'))
  assert.equal(cabin.tracks[cabin.index].title,'My song')
  player.local([])
  assert.equal(audio.src,url)
  player.skip(1)
  assert.equal(cabin.tracks[cabin.index].title,'夜晚')
  await assert.rejects(fetch(url))
  player.local([song('New.wav')])
  assert.equal(cabin.tracks.length,3)
  player.skip(1)
  assert.equal(audio.src,'day.mp3')
})

test('a delayed rejection cannot interrupt a new track, and a blocked play can be retried',async()=>{
  const {audio,player,cabin,errors}=setup()
  const play=audio.play
  audio.play=()=>Promise.reject(new Error())
  player.toggle()
  audio.play=play
  player.skip(1)
  await Promise.resolve()
  assert.ok(cabin.playing&&errors.length===0)
  audio.play=()=>Promise.reject({name:'NotAllowedError'})
  player.skip(-1)
  await Promise.resolve()
  assert.equal(errors.length,1)
  assert.ok(!cabin.playing)
  audio.play=play
  player.toggle()
  assert.ok(!audio.paused&&cabin.playing)
})

test('an AE86 song starts once per drive, loops, and leaves the regular playlist paused',async()=>{
  const {audio,player,cabin}=setup()
  const song={title:'Drive',file:new Blob(['test'])}
  const regular=cabin.tracks
  player.activate(true,song)
  const url=audio.src
  assert.ok(audio.loop&&cabin.playing&&url.startsWith('blob:'))
  assert.equal(cabin.tracks[cabin.index],song)
  audio.currentTime=7
  player.activate(true,song)
  player.activate(false)
  assert.ok(audio.paused)
  player.activate(true,song)
  assert.equal(audio.src,url)
  assert.equal(audio.currentTime,7)
  player.toggle()
  player.activate(false,song)
  player.activate(true,song)
  assert.ok(audio.paused)
  player.activate(false,null)
  await assert.rejects(fetch(url))
  player.activate(true,null)
  assert.equal(cabin.tracks,regular)
  assert.ok(!cabin.playing&&audio.paused)
  player.activate(true,song)
  assert.ok(cabin.playing)
  player.skip(1)
  assert.ok(!audio.loop)
  assert.equal(audio.src,'day.mp3')
})

test('changing cars or replacing the AE86 song preserves the other car’s track and time',()=>{
  const {audio,player,cabin}=setup()
  player.skip(1)
  audio.currentTime=42
  player.activate(true,{title:'First',src:'first.mp3'})
  assert.equal(audio.src,'first.mp3')
  player.activate(true,{title:'Replacement',src:'second.mp3'})
  assert.equal(audio.src,'second.mp3')
  player.activate(false,null)
  assert.ok(audio.paused)
  player.activate(true,null)
  assert.equal(cabin.index,1)
  assert.equal(audio.src,'night.mp3')
  assert.equal(audio.currentTime,42)
  assert.ok(!audio.loop&&cabin.playing)
})
