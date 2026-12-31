// Keep the selects as the source of values for settings and dependent fields.
// The trigger retains focus while aria-activedescendant tracks keyboard navigation.
export function preferenceMenu(section){
  const dialog=section.closest('dialog')
  const list=document.createElement('div')
  list.id=section.id+'Options'
  list.className='preferenceOptions'
  list.setAttribute('role','listbox')
  list.hidden=true
  // Otherwise the dialog takes focus and closes the list before the option's click.
  list.addEventListener('mousedown',e=>e.preventDefault())
  const host=dialog??section
  host.append(list)
  let active,index
  function close(){
    if(!active)return
    active.button.setAttribute('aria-expanded','false')
    active.button.removeAttribute('aria-activedescendant')
    list.hidden=true
    active.events.abort()
    active=null
  }
  function highlight(i,scroll=true){
    index=i
    const option=list.children[i]
    active.button.setAttribute('aria-activedescendant',option.id)
    for(const row of list.children)row.classList.toggle('cursor',row===option)
    if(!scroll)return
    if(option.offsetTop<list.scrollTop)list.scrollTop=option.offsetTop
    else if(option.offsetTop+option.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight
  }
  function choose(i){
    const {select,button}=active
    if(select.disabled||!select.options[i]||select.options[i].disabled)return
    close()
    button.focus({preventScroll:true})
    if(i===select.selectedIndex)return
    select.selectedIndex=i
    select.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function open(field){
    close()
    const events=new AbortController()
    const {signal}=events
    active={...field,events}
    const outside=e=>{
      if(!list.contains(e.target)&&!field.button.contains(e.target))close()
    }
    document.addEventListener('pointerdown',outside,{capture:true,signal})
    document.addEventListener('focusin',outside,{signal})
    dialog?.addEventListener('close',close,{signal})
    window.addEventListener('resize',close,{signal})
    const {select,button,label}=field
    list.setAttribute('aria-label',label)
    list.replaceChildren(...Array.from(select.options,(opt,i)=>{
      const row=document.createElement('div')
      row.id=list.id+i
      row.setAttribute('role','option')
      row.setAttribute('aria-selected',opt.selected)
      row.textContent=opt.text
      if(opt.disabled){row.setAttribute('aria-disabled','true');return row}
      row.onclick=()=>choose(i)
      row.onpointermove=e=>{if(e.pointerType==='mouse'&&index!==i)highlight(i,false)}
      return row
    }))
    button.focus({preventScroll:true})
    button.setAttribute('aria-expanded','true')
    const box=button.getBoundingClientRect()
    // A delayed scroll event from focusing a field need not move its anchor.
    document.addEventListener('scroll',e=>{
      if(!e.target.contains(button))return
      const current=button.getBoundingClientRect()
      if(current.top!==box.top||current.left!==box.left)close()
    },{capture:true,signal})
    const minWidth={spawn:284,raceCar:220,raceModel:220}[select.id]??126
    const width=Math.min(innerWidth-16,Math.max(box.width,minWidth))
    list.style.width=width+'px'
    list.style.left=Math.max(8,Math.min(box.left,innerWidth-width-8))+'px'
    list.hidden=false
    const above=box.top-14,below=innerHeight-box.bottom-14
    const height=Math.min(320,list.scrollHeight+2)
    const up=below<height&&above>below
    list.style.maxHeight=Math.min(height,Math.max(48,up?above:below))+'px'
    list.style.top=(up?box.top-list.offsetHeight-6:box.bottom+6)+'px'
    const selected=list.children[select.selectedIndex]
    list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2
    highlight(select.selectedIndex)
  }
  const fields=Array.from(section.querySelectorAll('select'),select=>{
    const label=select.getAttribute('aria-label')||select.parentElement.firstChild.textContent.trim()
    const button=document.createElement('button')
    button.type='button'
    button.className='prefChoice'
    button.setAttribute('role','combobox')
    button.setAttribute('aria-controls',list.id)
    button.setAttribute('aria-expanded','false')
    button.setAttribute('aria-label',label)
    const field={button,select,label}
    const value=document.createElement('span')
    button.append(value)
    const sync=()=>{
      const text=select.selectedOptions[0]?.text??''
      if(value.textContent!==text)value.textContent=text
      button.hidden=select.hidden
      if(select.dataset.view)button.dataset.view=select.dataset.view
      if(active?.button===button&&(select.disabled||select.hidden))close()
      button.disabled=select.disabled||!select.selectedOptions.length
    }
    sync()
    select.addEventListener('change',sync)
    select.before(button)
    select.classList.add('choiceSource')
    button.onclick=()=>active?.button===button?close():open(field)
    button.onkeydown=e=>{
      e.stopPropagation()
      if(e.key==='Tab'){close();return}
      if(e.key==='Escape'){
        if(!active)return
        e.preventDefault();close();return
      }
      if(!['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(e.key))return
      e.preventDefault()
      if(!active){open(field);return}
      const last=select.length-1
      if(e.key==='Enter'||e.key===' ')choose(index)
      else {
        const step=e.key==='Home'||e.key==='ArrowDown'?1:-1
        let next=e.key==='Home'?0:e.key==='End'?last:index+step
        while(select.options[next]?.disabled)next+=step
        if(select.options[next])highlight(next)
      }
    }
    return sync
  })
  return ()=>fields.forEach(sync=>sync())
}
