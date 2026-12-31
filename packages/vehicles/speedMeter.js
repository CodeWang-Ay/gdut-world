// Both campus views use the same speedometer markup and ride state.
export function createSpeedMeter(speed,selectGear){
  const gears=speed.querySelector('#speedGears')
  const bell=gears.querySelector('#bikeBell'),horn=gears.querySelector('#carHorn')
  const arc=speed.querySelector('#speedArc'),gear=speed.querySelector('#gear')
  const model=speed.querySelector('#speedModel'),digits=speed.querySelector('strong')
  let limits,buttons=[],lastSpeed,lastMax,lastLimit
  function drawGears(ride){
    if(limits!==ride.speedLimits){
      limits=ride.speedLimits
      const bike=ride.kind==='bike'
      gears.setAttribute('aria-label',bike?'单车前进挡和车铃':'汽车前进挡和喇叭')
      bell.hidden=!bike
      horn.hidden=bike
      buttons=limits.map((limit,i)=>{
        const button=document.createElement('button'),number=i+1
        button.type='button'
        button.dataset.gear=number
        button.dataset.limit=limit
        button.title=number+' 挡 · '+limit+' km/h'
        button.setAttribute('aria-label',button.title)
        button.setAttribute('aria-keyshortcuts',String(number))
        button.innerHTML='<kbd>'+number+'</kbd>'+limit
        button.onclick=()=>selectGear(number)
        return button
      })
      gears.replaceChildren(...buttons,bell,horn)
      lastLimit=null
    }
    if(lastLimit!==ride.speedLimit){
      lastLimit=ride.speedLimit
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(limits[i]===lastLimit)))
    }
  }
  return function drawMeter(ride){
    const boat=ride.kind==='boat'
    if(gears.hidden!==boat)gears.hidden=boat
    if(!boat)drawGears(ride)
    const km=Math.round(ride.speed*3.6),max=boat?ride.speedLimit:limits.at(-1)
    if(km!==lastSpeed||max!==lastMax){
      lastSpeed=km
      lastMax=max
      digits.textContent=String(km).padStart(2,'0')
      arc.style.strokeDasharray=Math.min(100,km/max*100)+' 100'
    }
    if(model.textContent!==ride.label)model.textContent=ride.label
    if(gear.textContent!==ride.gear)gear.textContent=ride.gear
    speed.classList.toggle('braking',ride.braking)
  }
}
