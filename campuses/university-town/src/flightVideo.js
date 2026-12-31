export function videoTime(seconds){
  const cs=Math.round(seconds*100),two=n=>String(n).padStart(2,'0')
  return two(Math.floor(cs/6000))+':'+two(Math.floor(cs/100)%60)+(cs%100?'.'+two(cs%100).replace(/0$/,''):'')
}

export function parseVideoTime(value){
  const match=/^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(value.trim().replace('：',':'))
  if(!match||match[1]!==undefined&&Number(match[2])>=60)return NaN
  return Number(match[1]??0)*60+Number(match[2])
}

export function chapterSpan(tour,time){
  const index=tour.chapterAt(time),chapter=tour.chapters[index]
  return {title:chapter.label??chapter.title,start:chapter.time,end:tour.chapters[index+1]?.time??tour.duration}
}

export function videoPlan({tour,time,rate},{range,start,end,shape,size,fps,names}){
  if(range==='all'){start=0;end=tour.duration}
  else if(range==='chapter')({start,end}=chapterSpan(tour,time))
  else {start=parseVideoTime(start);end=parseVideoTime(end)}
  if(!(start>=0&&end>start&&end<=tour.duration))throw Error('请填写 00:00 到 '+videoTime(tour.duration)+' 之间的时间，结束时间须晚于开始时间。')
  const tall=shape==='tall',long=size*16/9
  const frames=Math.max(1,Math.round((end-start)*fps/rate))
  const bitrate={1080:12,1440:22,2160:44}[size]*(fps===60?1.5:1)*1e6
  return {tour,start,end,rate,names,fps,frames,duration:frames/fps,bitrate,width:tall?size:long,height:tall?long:size}
}

export async function supportsVideo({width,height,fps,bitrate}){
  const {canEncodeVideo,Quality}=await import('./videoEncoder.js')
  return canEncodeVideo('avc',{width,height,frameRate:fps,quality:new Quality({bitrate})})
}

export function videoFrame(plan,index){
  const {tour,start,rate,fps,width,height,names}=plan
  const view=tour.flightView(start+index*rate/fps,width/height)
  view.showNames=names
  return view
}

// Write incrementally on desktop. Only commit the chosen file after the MP4
// index is complete. The muxer may close its stream even when canceled.
export async function encodeFlight(world,plan,handle,signal,progress){
  const {BufferTarget,CanvasSource,Mp4OutputFormat,Output,Quality,StreamTarget}=await import('./videoEncoder.js')
  const {width,height,fps,frames,bitrate}=plan
  const file=await handle?.createWritable()
  let output
  try{
    signal.throwIfAborted()
    const target=file?new StreamTarget(new WritableStream({write:chunk=>file.write(chunk)}),
      {chunked:true,chunkSize:4*1024*1024}):new BufferTarget()
    output=new Output({format:new Mp4OutputFormat({fastStart:'reserve'}),target})
    world.resize(plan)
    const gl=world.renderer.getContext()
    if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)throw Error('显卡无法创建该尺寸的画面，请降低分辨率。')
    const video=new CanvasSource(world.renderer.domElement,{codec:'avc',quality:new Quality({bitrate})})
    output.addVideoTrack(video,{frameRate:fps,maximumPacketCount:frames})
    await output.start()
    const started=performance.now()
    let last=started
    for(let i=0;i<frames;i++){
      signal.throwIfAborted()
      if(i)world.weather.update(1/fps)
      world.draw(videoFrame(plan,i))
      if(gl.isContextLost())throw Error('图形设备连接中断，请刷新页面并降低分辨率后重试。')
      // Capture immediately, before the browser clears the WebGL buffer.
      await video.add(i/fps,1/fps)
      const now=performance.now()
      if(now-last>=150||i+1===frames){
        progress(i+1,(now-started)/1000)
        last=now
        await new Promise(resolve=>setTimeout(resolve,0))
      }
    }
    signal.throwIfAborted()
    await output.finalize()
    signal.throwIfAborted()
    if(file)await file.close()
    else return new Blob([target.buffer],{type:'video/mp4'})
  }catch(error){
    if(output?.state==='started')await output.cancel().catch(()=>{})
    await file?.abort().catch(()=>{})
    throw error
  }finally{
    world.resize()
  }
}
