const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

export function filmControls({toggle,restart,exit}){
  const $=id=>document.getElementById(id)
  const bar=$('filmPlayer'),play=$('filmToggle'),replay=$('filmRestart')
  const progress=$('filmProgress'),time=$('filmTime'),site=$('filmSite')
  let timer,paused,ended
  function wake(){
    clearTimeout(timer)
    bar.classList.remove('idle')
    if(!paused)timer=setTimeout(()=>bar.classList.add('idle'),2000)
  }
  play.onclick=toggle
  replay.onclick=e=>{
    // A subsequent Space should pause playback, not activate restart again.
    if(e.detail)$('viewport').focus({preventScroll:true})
    restart()
  }
  $('filmExit').onclick=exit
  bar.addEventListener('focusin',wake)
  function show(title){
    $('filmTitle').textContent=title
    document.body.classList.add('campus-film')
    bar.hidden=false
    paused=ended=undefined
    window.addEventListener('pointermove',wake)
    window.addEventListener('pointerdown',wake)
    window.addEventListener('keydown',wake)
    wake()
  }
  function update(seconds,duration,stopped,label){
    const done=seconds>=duration
    if(ended!==done||paused!==stopped){
      paused=stopped
      ended=done
      bar.classList.toggle('ended',ended)
      replay.hidden=ended
      const action=ended?'重播':paused?'继续播放':'暂停'
      play.setAttribute('aria-label',action)
      play.title=action+' · 空格'
      play.querySelector('path').setAttribute('d',ended?'M3 4v6h6M3 10a9 9 0 1 1 .7 6':paused?'M7 5v14l12-7Z':'M7 5v14M17 5v14')
      wake()
    }
    const caption=ended?'播放结束':label
    if(site.textContent!==caption)site.textContent=caption
    if(progress.max!==duration)progress.max=duration
    if(progress.value!==seconds)progress.value=seconds
    const stamp=clock(seconds)+' / '+clock(duration)
    if(time.textContent!==stamp)time.textContent=stamp
  }
  function hide(){
    clearTimeout(timer)
    window.removeEventListener('pointermove',wake)
    window.removeEventListener('pointerdown',wake)
    window.removeEventListener('keydown',wake)
    bar.hidden=true
    document.body.classList.remove('campus-film')
  }
  return {show,update,hide}
}
