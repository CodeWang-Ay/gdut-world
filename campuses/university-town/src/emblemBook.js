import {renderAlbums} from '../../../packages/profile/book.js'
import {quizChoices} from './emblemHunt.js'
import {emblemSpots} from './emblemSpots.js'
import {gdutEmblemUrl} from './gdutEmblem.js'

export function emblemBook(hunt,showEmblem){
  const el=id=>document.getElementById(id)
  el('emblemHunt').style.setProperty('--seal','url("'+gdutEmblemUrl+'")')
  const slots=emblemSpots.map((spot,i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.onclick=()=>show(i)
    el('emblemSlots').append(button)
    return button
  })
  function show(i){
    slots.forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
    const spot=emblemSpots[i],found=hunt.has(spot.id)
    el('emblemLabel').textContent=found?'已收集':'线索 '+(i+1)
    el('emblemHint').textContent=found?spot.title:spot.hint
  }
  const quiz=el('fsaeQuiz'),feedback=el('quizFeedback')
  el('quizStart').onclick=()=>quiz.showModal()
  quiz.onclose=()=>{
    feedback.textContent=''
    for(const button of el('quizChoices').children)button.disabled=false
  }
  quizChoices.forEach((choice,i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.textContent='ABCD'[i]+'　'+choice
    button.onclick=()=>{
      if(!hunt.answerQuiz(choice)){
        feedback.textContent='选项 '+'ABCD'[i]+' 没接上，再试一次吧。'
        button.disabled=true
        el('quizChoices').querySelector('button:enabled').focus()
        return
      }
      refresh()
      quiz.close()
      if(el('eggs').hidden===false)el('emblemGarage').focus()
    }
    el('quizChoices').append(button)
  })
  function refresh(){
    el('quizStart').hidden=hunt.unlocked
    el('emblemCount').textContent=hunt.count+' / '+hunt.total
    el('emblemGoal').textContent=hunt.unlocked?'已解锁广工 FSAE\n黑银 07、银蓝 E59 和 4 款 989 冠军涂装':'集齐任一校区的校徽，解锁广工 FSAE'
    renderAlbums(el('campusMedals'),hunt.progress(),'university-town')
    const tip=hunt.count===hunt.total?'点校徽回顾地点':'点编号看线索'
    el('emblemSave').textContent=hunt.saved?tip+' · 本机存档':'浏览器未允许保存，进度仅本次有效'
    el('emblemDrive').textContent=hunt.unlocked?'去车库驾驶 →':'预览广工 FSAE →'
    if(hunt.unlocked)for(const option of document.querySelectorAll('option[value="ring-fsae"]'))
      option.textContent='广工 FSAE 电动方程式 · 外环试驾'
    slots.forEach((button,i)=>{
      const spot=emblemSpots[i],found=hunt.has(spot.id)
      button.classList.toggle('goldSeal',found)
      button.textContent=found?'':String(i+1).padStart(2,'0')
      button.setAttribute('aria-label','校徽 '+(i+1)+(found?' · 已收集 · '+spot.title:' · 查看线索'))
    })
    show(Math.max(0,emblemSpots.findIndex(spot=>!hunt.has(spot.id))))
  }
  refresh()
  return function collected(spot,sound){
    refresh()
    if(spot)showEmblem({title:spot.title,count:hunt.count,total:hunt.total,saved:hunt.saved,sound})
  }
}
