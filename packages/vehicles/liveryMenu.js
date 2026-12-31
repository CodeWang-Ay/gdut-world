import {formulaLiveries} from './finishes.js'

// The livery number is shared by four designs. Select and save by paint key.
const swatches={
  black:'linear-gradient(122deg,#181a21 48%,#aeb6c1 49%,#fff 68%,#565f6d 69%)',
  silver:'linear-gradient(135deg,#8d979e,#fff 32%,#adb9c2 54%,#45c6e7 55% 67%,#121922 68%)',
  redGold:'linear-gradient(132deg,#e33b49,#b80f2b 48%,#f5f5f3 49% 59%,#d4af37 60% 67%,#151518 68%)',
  jersey:'linear-gradient(128deg,transparent 54%,#191a20 55% 59%,#ee0b2d 60% 76%,#ffb021 77%),repeating-linear-gradient(55deg,#fff 0 5px,#cdd1d4 6px 10px)',
  ribbon:'linear-gradient(155deg,#fff 0 29%,#ee0b2d 30% 46%,#fff 47% 52%,#12151d 53% 71%,#ee0b2d 72%)',
  playbook:'radial-gradient(circle at 33% 56%,transparent 13%,white 15% 19%,transparent 22%),linear-gradient(135deg,#141722 55%,#ef283c 56% 63%,#141722 64%)'
}
export function paintOptions(container,item,pick){
  const formula=!!item.raceNumbers
  container.replaceChildren()
  container.classList.toggle('liveries',formula)
  let champion
  const options=formula?formulaLiveries:item.paint.map(str=>{
    const [color,name]=str.split(' ')
    return {color,name}
  })
  for(const {color,name,number,design} of options){
    const b=document.createElement('button')
    b.dataset.color=color
    if(formula){
      if(champion!==(number==='989')){
        champion=number==='989'
        const title=document.createElement('span')
        title.textContent=champion?'989 · 冠军纪念':'常规涂装'
        container.append(title)
      }
      b.dataset.raceNumber=number
      b.dataset.design=design
      b.textContent=champion?name:name+' '+number
      b.style.setProperty('--swatch',swatches[design])
    }else b.style.setProperty('--paint','#'+color)
    b.title=formula?name+' '+number:name
    b.setAttribute('aria-label',b.title)
    b.onclick=()=>pick(color,number)
    container.append(b)
  }
}

export function selectPaint(container,label,color){
  for(const b of container.querySelectorAll('button')){
    const active=b.dataset.color===color
    b.setAttribute('aria-pressed',String(active))
    if(active)label.textContent=b.title
  }
}

export function teamAngles(canvas,onView){
  const bar=document.createElement('div')
  bar.className='teamAngles'
  bar.setAttribute('role','group')
  bar.setAttribute('aria-label','冠军涂装特写')
  bar.hidden=true
  for(const [key,label] of [['left','左侧'],['right','右侧'],['nose','车鼻'],['cup','奖杯']]){
    const b=document.createElement('button')
    b.dataset.teamAngle=key
    b.textContent=label
    b.onclick=()=>onView(key)
    bar.append(b)
  }
  canvas.parentElement.append(bar)
  return (active,showNose)=>{
    bar.hidden=!active
    for(const b of bar.children){
      b.hidden=b.dataset.teamAngle==='nose'&&!showNose
      b.setAttribute('aria-pressed',String(b.dataset.teamAngle===active))
    }
  }
}
