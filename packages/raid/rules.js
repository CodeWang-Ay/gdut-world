// Timing, loot, six-slot inventory and extraction are identical for every campus.
// Local maps provide nearby targets and patrol routing on their own navigation mesh.
export const limit=900,capacity=6
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function newRound(map){
  return {...map,bag:[],elapsed:0,pass:0,stamina:100,exhausted:false,job:null,alarm:0,
    eventAt:40+Math.floor(map.random()*50)}
}
const loot=[
  [['一饭加鸡腿券',800],['早八免点名卡',1200],['东八风扇遥控器',1600],['二手高数课本',600]],
  [['实验室开发板',5500],['满电充电宝',3800],['绝版广工饭卡',7200]],
  [['方程式赛车方向盘',26000],['高数满分笔记',18000],['图书馆永久座位',32000]],
  [['绩点 4.0 成绩单',188888],['保研金券',288888],['永不挂科护身符',168888]]
]
const localLoot={
  dorm:['东八泡面锅','宿舍空调遥控器','免熄灯特许证'],
  classroom:['早八免点名卡','期末划重点讲义','高数满分笔记'],
  library:['逾期豁免券','绝版校史','图书馆永久座位'],
  lab:['万用表','实验室开发板','方程式赛车方向盘']
}
export function rollItem(random,hot,event,kind){
  const r=random(),tier=hot?(r<.2?3:r<.74?2:1):r<.025?3:r<.16?2:r<.48?1:0
  const pool=loot[tier], [generic,price]=pool[Math.floor(random()*pool.length)]
  const name=localLoot[kind]?.[tier]??generic
  return {name,tier,value:event?price*2:price}
}
export const value=bag=>bag.reduce((sum,item)=>sum+item.value,0)
export function bank(vault,bag){
  const items={...vault.items}
  for(const item of bag)items[item.name]=(items[item.name]||0)+1
  return {items,total:vault.total+value(bag),wins:vault.wins+1,best:Math.max(vault.best,value(bag))}
}
export function interactRaid(run,p){
  const target=run.nearby(run,p)
  if(!target)return '靠近金色物资箱或绿色撤离圈'
  if(run.job)return
  if(target.exit&&!run.bag.length)return '空手不算学分，先带件物资回来'
  if(!target.exit&&run.bag.length>=capacity)return '背包已满，打开背包丢弃物品或撤离'
  const duration=target.exit?5:target.hot?3:1.6
  run.job={target,duration,left:duration}
}
export const bonus=r=>r.elapsed>=r.eventAt&&r.elapsed<r.eventAt+45
export function usePass(run,index){
  if(run.bag[index]?.name!=='早八免点名卡'||run.pass>0)return false
  run.bag.splice(index,1)
  run.pass=10
  run.alarm=0
  if(!run.bag.length&&run.job?.target.exit)run.job=null
  for(const g of run.guards)g.chasing=false
  return true
}
export function advanceRaid(run,p,dt,{bike=false,sprint=false,canStep=()=>true}={}){
  run.elapsed+=dt
  if(run.elapsed>=limit)return {loss:'末班校巴已收车，撤离超时'}
  run.pass=Math.max(0,run.pass-dt)
  run.alarm=Math.max(0,run.alarm-dt)
  run.stamina=Math.max(0,Math.min(100,run.stamina+dt*(sprint&&!run.exhausted?-12:8)))
  if(!run.stamina)run.exhausted=true
  if(run.stamina>=35)run.exhausted=false
  for(const g of run.guards){
    const loss=run.patrol(run,g,p,dt,canStep,bike)
    if(loss)return {loss}
  }
  const job=run.job
  if(!job)return
  if(bike||run.nearby(run,p)!==job.target){
    run.job=null
    return {note:'离开范围，进度已中断'}
  }
  job.left-=dt
  if(job.left>0)return
  run.job=null
  if(job.target.exit)return run.bag.length?{win:job.target.exit}:{note:'背包空了，先去搜箱'}
  const item=rollItem(run.random,job.target.hot,bonus(run),job.target.kind)
  if(run.souvenir)run.souvenir(item,job.target)
  run.bag.push(item)
  job.target.open=true
  run.alarm=job.target.hot?12:6
  return {item}
}
