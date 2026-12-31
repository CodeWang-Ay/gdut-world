// Follow the order of the shared weather menu, including any newly added modes.
export function cycleWeather(buttons,current,select){
  const index=buttons.findIndex(b=>b.dataset.weather===current)
  const next=buttons[(index+1)%buttons.length]
  if(!next)return
  select(next.dataset.weather)
  if(buttons.includes(document.activeElement))next.focus({preventScroll:true})
}
