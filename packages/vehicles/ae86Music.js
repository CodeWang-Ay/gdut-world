// Audio is local to this browser. Keep the blob out of JSON saves, travel
// messages and offline builds. Passing null explicitly removes the song.
function songStore(value){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('gdut.music',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('songs')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      try{
        const read=value===undefined
        const tx=db.transaction('songs',read?'readonly':'readwrite')
        const store=tx.objectStore('songs')
        const request=read?store.get('ae86'):value?store.put(value,'ae86'):store.delete('ae86')
        tx.oncomplete=()=>resolve(request.result)
        tx.onabort=()=>reject(tx.error)
      }catch(error){reject(error)}
      finally{db.close()}
    }
  })
}

function checkAudio(url){
  return new Promise((resolve,reject)=>{
    const probe=new Audio()
    probe.preload='metadata'
    probe.onloadedmetadata=resolve
    probe.onerror=reject
    probe.src=url
  })
}

// Only reference the owner's local copy. A moved offline page or a public
// deployment still works without the music directory.
async function localDefault(){
  if(!__LOCAL_AE86__)return null
  const base=new URL(document.baseURI)
  let src='/src/music/一路向北.m4a'
  if(base.protocol==='file:'){
    const root=base.pathname.includes('/campuses/university-town/dist/')?'../../../':'../../'
    src=new URL(root+'campuses/university-town'+src,base).href
  }else if(!['localhost','127.0.0.1','[::1]'].includes(base.hostname))return null
  try{
    await checkAudio(src)
    return {src,title:'一路向北'}
  }catch{return null}
}

async function readTrack(file){
  const video=file.type.startsWith('video/')||/\.(mp4|m4v|mov|webm|mkv)$/i.test(file.name)
  const audio=video?await (await import('./mvAudio.js')).mvAudio(file):file
  // Check that this browser can play the format before replacing a saved song.
  const url=URL.createObjectURL(audio)
  try{
    await checkAudio(url)
  }finally{
    URL.revokeObjectURL(url)
  }
  return {file:audio,title:file.name.replace(/\.[^.]+$/,'')||file.name}
}

export function ae86Music(root){
  root.innerHTML=`
    <div><b>上车自动播放</b><small role="status"></small></div>
    <button type="button" id="ae86Choose" title="选择本地音频或 MV，仅在本机保存音频"></button>
    <button type="button" id="ae86Clear" aria-label="移除 AE86 车载音乐">移除</button>
    <input type="file" accept="audio/*,.mp3,.m4a,.flac,.ogg,.wav,.mp4,.m4v,.mov,.webm,.mkv" hidden>`
  const choose=root.querySelector('#ae86Choose'),clear=root.querySelector('#ae86Clear')
  const status=root.querySelector('small'),input=root.querySelector('input')
  let song=null,original=null,edited=false
  function render(text){
    status.textContent=text||song?.title||(original?'已关闭 · 一路向北':'本地音频或 MV · 仅存本机')
    status.title=status.textContent
    choose.textContent=song||original?'换歌':'选择《一路向北》'
    clear.hidden=!song&&!original
    clear.textContent=song?.file?'移除':song?'关闭':'启用'
    clear.setAttribute('aria-label',clear.textContent+' AE86 车载音乐')
  }
  render()
  Promise.all([songStore().catch(()=>null),localDefault()]).then(([saved,track])=>{
    original=track
    if(edited)return
    song=saved?.file instanceof Blob?saved:saved?.disabled?null:original
    render()
  })
  async function change(file){
    edited=true
    choose.disabled=clear.disabled=true
    try{
      render(file?'正在读取音频…':'正在更新…')
      song=file?await readTrack(file):song?null:original
      try{
        // Store a preference for the default track, never a second audio copy.
        await songStore(song?.file?song:!song&&original?{disabled:true}:null)
        render()
      }catch{
        render(song?'仅本次有效 · '+song.title:'仅本次关闭，未能更新存档')
      }
    }catch{
      render('音轨不可用，请换一个文件')
    }finally{
      choose.disabled=clear.disabled=false
    }
  }
  choose.onclick=()=>input.click()
  input.onchange=()=>{
    if(input.files.length)change(input.files[0])
    input.value=''
  }
  clear.onclick=()=>change(null)
  return car=>car==='ae86'?song:null
}
