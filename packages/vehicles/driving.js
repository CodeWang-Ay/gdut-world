import {finishes} from './finishes.js'

export function boardingLabel(id){
  if(id==='bike')return '骑上单车'
  return finishes[id]?'驾驶'+finishes[id].name:'上车'
}

const preference='gdut.offroad.v1'

export function drivingControls(rides,roadCar,offroadCar,returnPoints,store){
  let preferred=false,racing=false,saved=true
  try{preferred=store.getItem(preference)==='1'}catch{}
  // mount keeps this callback for the whole drive, including race transitions.
  const canDrive=(x,z,r,h)=>(preferred&&!racing?offroadCar:roadCar)(x,z,r,h)
  function recover(p){
    if(racing||rides.kind!=='car')return false
    for(const point of returnPoints(p)){
      if(!rides.fitsCar(point,roadCar)||!rides.fitsCar(point,roadCar,2))continue
      rides.repositionCar(p,point)
      return true
    }
    return false
  }
  function toggle(p){
    if(racing||rides.kind!=='car')return false
    const returning=preferred&&!rides.fitsCar(p,roadCar)
    if(returning&&!recover(p))return false
    preferred=!preferred
    try{store.setItem(preference,preferred?'1':'0');saved=true}catch{saved=false}
    return returning?'returned':preferred?'offroad':'road'
  }
  return {toggle,recover,canDrive,setRacing(value){racing=value},
    get racing(){return racing},get offroad(){return preferred&&!racing},get saved(){return saved}}
}

export function drivingShortcut(code){
  if(code==='KeyZ')return 'offroadToggle'
  if(['Digit0','Numpad0','0'].includes(code))return 'recoverCar'
}

export function drivingButtons(mode,visible,toggle,recover){
  toggle.hidden=recover.hidden=!visible||mode.racing
  if(toggle.hidden||toggle.getAttribute('aria-pressed')===String(mode.offroad))return
  toggle.setAttribute('aria-pressed',String(mode.offroad))
  toggle.dataset.tip=mode.offroad?'关闭越野模式 · Z':'开启越野模式 · Z'
}
