import {chapterSpan,encodeFlight,supportsVideo,videoPlan,videoTime} from './flightVideo.js'

const $=s=>document.querySelector(s)
const span=({start,end})=>videoTime(start)+' – '+videoTime(end)
const pixels=plan=>plan.width+' × '+plan.height

export function videoDialog(world,invalidate){
  const dialog=$('#videoExport'),form=$('#videoSettings'),fields=form.elements
  const close=dialog.querySelector('.close'),title=$('#exportTitle')
  const submit=$('#startExport'),stop=$('#stopExport'),error=$('#exportError')
  const status=$('#videoStatus'),progress=$('#exportProgress'),eta=$('#exportEstimate')
  const download=$('#videoDownload')
  const namePreferences=new Map()
  let flight,plan,controller
  dialog.addEventListener('close',()=>{
    if(download.hidden)return
    const url=download.href
    download.hidden=true
    download.removeAttribute('href')
    setTimeout(()=>URL.revokeObjectURL(url),60000)
  })

  function settings(){
    document.body.classList.remove('exporting')
    title.textContent='导出视频'
    form.hidden=false
    status.hidden=true
    close.hidden=false
    refresh()
  }
  function warn(message){
    error.hidden=false
    error.textContent=message
  }
  async function refresh(){
    plan=null
    submit.disabled=true
    error.hidden=true
    const values=Object.fromEntries(new FormData(form))
    const chapter=values.range==='chapter',custom=values.range==='custom'
    $('#exportTimes').hidden=!custom
    $('#exportSpan').textContent=custom?'按播放时间轴填写分:秒或秒数，最晚 '+videoTime(flight.tour.duration):''
    $('#exportDuration').textContent=''
    try{
      const next=videoPlan(flight,{...values,fps:Number(values.fps),size:Number(values.size),names:fields.names.checked})
      plan=next
      if(!custom)$('#exportSpan').textContent=(chapter?chapterSpan(flight.tour,flight.time).title+' · ':'')+span(plan)
      $('#exportFormat').textContent=pixels(plan)+' · H.264 · 无声'
      $('#exportDuration').textContent='成片 '+videoTime(plan.duration)
      if(!window.VideoEncoder)return warn('此浏览器无法编码视频，请用支持视频编码的 Chrome 或 Edge 打开本地页面。')
      const supported=await supportsVideo(plan)
      if(plan!==next)return
      if(!supported)return warn('当前设备不支持该 H.264 规格，请降低分辨率或改用 30 帧。')
      submit.disabled=false
    }catch(e){warn(e.message)}
  }
  form.oninput=refresh
  function open(current){
    if(flight)namePreferences.set(flight.tour,fields.names.checked)
    flight=current
    fields.names.checked=namePreferences.get(flight.tour)??flight.tour.exportNames??true
    fields.range.value='all'
    const chapter=chapterSpan(flight.tour,flight.time)
    fields.start.value=videoTime(chapter.start)
    fields.end.value=videoTime(chapter.end)
    $('#exportTour').textContent=flight.name+' · '+flight.rate+'×'
    settings()
    dialog.showModal()
  }
  function cancel(){
    if(!controller){dialog.close();return}
    if(stop.disabled)return
    stop.disabled=true
    stop.textContent='正在取消…'
    controller.abort()
  }
  dialog.oncancel=e=>{e.preventDefault();cancel()}
  close.onclick=stop.onclick=cancel
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!plan||submit.disabled||controller)return
    const job=plan
    const name=flight.name+'-'+span(job).replaceAll(':','-').replace(' – ','_')+'-'+job.width+'x'+job.height+'-'+job.fps+'fps.mp4'
    controller=new AbortController()
    const {signal}=controller
    submit.disabled=true
    stop.disabled=false
    stop.textContent='取消导出'
    let handle
    try{
      if(window.showSaveFilePicker&&window.top===window){
        handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'MP4 视频',accept:{'video/mp4':['.mp4']}}]})
      }
      signal.throwIfAborted()
      title.textContent='正在导出视频'
      close.hidden=form.hidden=true
      status.hidden=false
      document.body.classList.add('exporting')
      $('#exportDetails').textContent=pixels(job)+' · '+job.fps+' fps · '+videoTime(job.duration)
      progress.value=0
      $('#exportPercent').textContent='0%'
      eta.textContent='正在准备画面…'
      stop.focus()
      const blob=await encodeFlight(world,job,handle,signal,(count,elapsed)=>{
        progress.value=count/job.frames
        $('#exportPercent').textContent=Math.floor(progress.value*100)+'%'
        if(count===job.frames){
          eta.textContent='正在保存 MP4…'
          stop.disabled=true
        }else if(elapsed>.8){
          const left=Math.ceil(elapsed*(job.frames-count)/count)
          eta.textContent='预计还需 '+videoTime(left)
        }
      })
      if(blob){
        download.href=URL.createObjectURL(blob)
        download.download=name
        download.hidden=false
        download.click()
      }
      document.body.classList.remove('exporting')
      title.textContent='导出完成'
      $('#exportDetails').textContent=handle?.name??name
      eta.textContent=handle?'已保存到所选位置':'请查看浏览器下载列表'
      stop.textContent='完成'
      stop.disabled=false
      stop.focus()
    }catch(e){
      settings()
      if(e.name!=='AbortError'){
        console.error(e)
        warn(e.name==='NotAllowedError'?'无法写入文件，请选择有写入权限的位置。':'导出失败，请确认磁盘空间充足，或尝试较低的画质。'+e.message)
      }
    }finally{
      controller=null
      invalidate()
    }
  }
  return {open,get busy(){return !!controller},close(){controller?.abort();dialog.close()}}
}
