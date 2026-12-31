import * as T from 'three'
import {buildCourts,fields,hillCourt,GRAVITY as gravity,HEIGHT,RIM,OFFSET,SURFACE} from './hoopsCourt.js'
import {dunkNames,dunkHeight,dunkSpeed,startMove,poseMove,moveStep} from './hoopsMoves.js'
import {dunkSound} from './dunkSound.js'
import {basketballMesh,createTeam,radius} from './hoopsPlayers.js'

const ground=SURFACE+radius,clamp=T.MathUtils.clamp
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const towards=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const facing=(p,b)=>-Math.cos((p.yaw||0)-towards(p,b))
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const clock=t=>1-2*Math.abs(t/1.84%1-.5)
const hand=p=>{
  const a=p.yaw||0,c=Math.cos(a),s=Math.sin(a),h=p.pitch||0
  const forward=.625*Math.cos(h)+.208*Math.sin(h)
  return vec(p.x+.227*c-forward*s,1.65+.625*Math.sin(h)-.208*Math.cos(h),p.z-.227*s-forward*c)
}
const chest=mate=>vec(mate.x+.52*Math.sin(mate.yaw),1.261,mate.z+.52*Math.cos(mate.yaw))
const launch=(from,to,seconds)=>to.clone().sub(from).multiplyScalar(1/seconds)
  .add(vec(0,gravity*seconds/2,0))

// Resolve contact against the closest point on the rim, and the front of
// the board. The score is registered separately on a downward crossing.
function deflect(pos,v,n,overlap,restitution){
  const rate=v.dot(n)
  pos.addScaledVector(n,overlap)
  if(rate<0)v.addScaledVector(n,-(1+restitution)*rate)
}
function shotStep(s,dt){
  const {pos,v,rim}=s
  const y=pos.y
  pos.addScaledVector(v,dt)
  pos.y-=gravity*dt*dt/2
  v.y-=gravity*dt
  const dx=pos.x-rim.x,dz=pos.z-rim.z
  const r=Math.hypot(dx,dz),dy=pos.y-HEIGHT,d=Math.hypot(r-RIM,dy)
  if(d<radius+.014&&r>.0001&&d>.0001){
    const n=vec(dx*(1-RIM/r),dy,dz*(1-RIM/r)).divideScalar(d)
    deflect(pos,v,n,radius+.014-d,.61)
  }
  if(Math.abs(dx)<.98&&pos.y>2.92&&pos.y<4.11&&dz*rim.side>.36-radius&&dz*rim.side<.39){
    deflect(pos,v,vec(0,0,-rim.side),dz*rim.side-.36+radius,.64)
  }
  if(!s.made&&y>=HEIGHT&&pos.y<HEIGHT&&r<RIM-radius+.002){
    s.made=true
    v.x*=.19;v.z*=.19;v.y*=.74
  }
  if(pos.y<ground&&v.y<0){
    pos.y=ground
    v.y*=-.62;v.x*=.7;v.z*=.7;s.bounces++
  }
  // Keep the rebound available on the practice court.
  for(const [axis,limit] of [['x',7.15],['z',13.74]]){
    const off=pos[axis]-s.match[axis]
    if(Math.abs(off)>limit){
      pos[axis]=s.match[axis]+Math.sign(off)*limit
      v[axis]*=-.5
    }
  }
}

function advanceShot(s,dt){
  const count=Math.ceil(dt*144)
  for(let i=0;i<count;i++)shotStep(s,dt/count)
}

export function buildHoops(group,sound=dunkSound()){
  // Keep each game in coordinates relative to its own playing surface.
  // The hoops, players, shadows, first-person hands and ball rise together.
  const ball=basketballMesh()
  const courts=[...fields,hillCourt].map((field,kit)=>{
    const hill=new T.Group()
    hill.name=field.name+' 区 · 山坡篮球场'
    hill.position.y=field.ground
    group.add(hill)
    return buildGames(hill,[field],ball,kit,sound)
  })
  return {
    canMove:p=>courts.some(c=>c.canMove(p)),
    get move(){return courts.find(c=>c.move)?.move},
    perform:(kind,p)=>courts.some(c=>c.perform(kind,p)),
    avatar(visible){
      let wrists
      for(const court of courts)wrists=court.avatar(visible)??wrists
      return wrists
    },
    spots:courts.map(c=>c.spots[0]),
    blocked:(x,z,r)=>courts.some(c=>c.blocked(x,z,r)),
    action:(p,show,message)=>courts.some(c=>c.action(p,show,message)),
    hud:p=>courts[0].hud(p)||courts[1].hud(p)||courts[2].hud(p),
    update(p,dt,message){
      let active=false
      for(const c of courts)active=c.update(p,dt,message)||active
      return active
    },
    reset(){for(const c of courts)c.reset()}
  }
}

function buildGames(group,venues,prototype,kit,sound){
  const {blocked:blockedCourt,moveBasket,resetBasket}=buildCourts(group,venues)
  const moving=new T.Group()
  moving.name='篮球场 · 球友和篮球';group.add(moving)
  const actors=[],games=[]
  function actor(x,z,kit,lead,ball){
    const a={x,z,ox:x,oz:z,kit,lead,id:actors.length,yaw:0,dribble:.7}
    if(ball){
      a.ball=prototype.clone()
      moving.add(a.ball)
    }
    actors.push(a)
    return a
  }
  for(const field of venues){
    const {pitch,z,name,number}=field,x=field.matchX??(field.x-(field.columns%2?0:pitch/2))
    const mate=actor(x-1.24,z-8.53,kit,true,true)
    mate.number=number
    const spot={label:'篮球场 '+name+' 区',x,z:z-6.42,yaw:.155,pitch:.093,ground:field.ground}
    games.push({x,z,spot,mate,name:field.player,zone:name})
    const pairs=[[pitch+1,-7],[pitch,-5.3],[-pitch+1,-8],[-pitch-1,-5.2],[3,-23],[5,-24.8]]
    if(name==='A')for(const side of [-1,1]){
      const wing=side*pitch
      if(side===1)pairs.push([wing-1,-34],[wing+.7,-32.3])
      else pairs.push([wing*2-1,-4.7],[wing*2+.7,-2.9])
      pairs.push([wing+1,31.3],[wing+1.6,33.4])
    }
    for(const [j,[u,v]] of pairs.entries()){
      const player=actor(x+u,z+v,(j+1+kit)%4,false,j%2===0)
      player.scale=.965+.018*(j%4)
      player.yaw=j%2?Math.PI:0
    }
  }
  const team=createTeam(moving,actors.length)
  const ball=prototype.clone()
  moving.add(ball)
  let time=0,session=null,wrists
  function reset(){
    if(session)sound.stop()
    resetBasket()
    for(const {mate} of games){
      mate.x=mate.ox;mate.z=mate.oz;mate.reach=0;mate.speed=0;mate.fall=0
      mate.ball.visible=true
    }
    ball.visible=false
    wrists=undefined
    session=null
  }
  const near=p=>games.find(g=>dist(g.mate,p)<3.4)
  const rimFor=(p,match)=>{
    const targets=[-1,1].map(side=>({x:match.x,z:match.z+side*OFFSET,side}))
    return targets.sort((a,b)=>facing(p,b)-facing(p,a))[0]
  }
  function mode(p,s){
    if((p.pitch||0)<-1.03)return 'exit'
    const target=rimFor(p,s.match)
    if(facing(p,s.match.mate)>.957&&facing(p,target)<.967)return 'pass'
    if(facing(p,target)>.69&&dist(p,target)>1.08)return 'shot'
    return 'aim'
  }
  function phase(s,key){
    s.phase=key;s.t=0
  }
  function receive(s,p,message){
    phase(s,'held')
    s.pos.copy(hand(p))
    if(!s.attempts&&!s.passes)message('光点居中按 E 投篮，面向球友按 E 传球')
  }
  function feed(s,p){
    const mate=s.match.mate
    phase(s,'feed')
    mate.reach=1;mate.speed=0
    s.ready=false
    s.pos.copy(chest(mate))
    s.duration=clamp(dist(mate,p)/8.65,.46,1.95)
    s.v=launch(s.pos,hand(p),s.duration)
  }
  function start(game,p,message){
    reset()
    const mate=game.mate
    mate.yaw=towards(mate,p)
    mate.ball.visible=false
    ball.visible=true
    session={match:game,score:0,attempts:0,pos:ball.position,passes:0,result:''}
    feed(session,p)
    message(game.name+'传球了！按 E 接球，练投三次')
  }
  function pass(s,p){
    phase(s,'pass')
    const mate=s.match.mate
    mate.yaw=towards(mate,p)
    s.duration=clamp(dist(mate,p)/9,.4,1.8)
    s.v=launch(s.pos,chest(mate),s.duration)
    s.passes++
  }
  function shoot(s,p){
    s.rim=rimFor(p,s.match)
    const distance=dist(p,s.rim)
    s.points=distance>=6.75||Math.abs(p.x-s.rim.x)>=6.6?3:2
    s.error=clock(s.t)-.5
    const miss=Math.max(0,Math.abs(s.error)-.104)
    const aim=vec(s.rim.x+Math.sign(s.error)*miss*2.82,HEIGHT,s.rim.z+.71*miss)
    s.duration=clamp(.795+distance*.059,1.01,2.23)
    s.pos.copy(hand(p))
    s.v=launch(s.pos,aim,s.duration)
    s.attempts++;s.made=false;s.bounces=0;s.result=''
    phase(s,'shot')
  }
  function canMove(p){
    return session?.phase==='held'&&mode(p,session)!=='exit'
  }
  function perform(kind,p){
    const s=session
    if(!canMove(p)||(kind!=='cross'&&!Object.hasOwn(dunkNames,kind)))return false
    s.rim=rimFor(p,s.match)
    s.result=''
    // A turn and a dunk can arrive between the same two frames. Start
    // from the current grip so the arms never reach for the old basket.
    s.move=startMove(kind,p,s.match,s.rim,hand(p))
    phase(s,s.move.dunk?'dunk':'cross')
    if(s.move.dunk){
      sound.prepare()
      s.attempts++;s.points=2;s.made=false;s.bounces=0
    }
    return true
  }
  function action(p,showAct,message){
    const s=session
    if(!s){
      const game=near(p)
      if(!game)return false
      showAct('和'+game.name+'约球',()=>start(game,p,message))
      return true
    }
    const who=s.match.name,intent=mode(p,s)
    if(intent==='exit'){
      showAct('结束练球',()=>{reset();message('下次再来！')})
    }else if(s.phase==='feed'||s.phase==='catch'){
      showAct(s.ready?'准备接球':s.phase==='catch'&&s.t>.57?'捡球':'接球',()=>{
        if(s.phase==='catch')receive(s,p,message)
        else s.ready=true
      })
    }else if(s.phase==='held'){
      if(intent==='pass')showAct('传给'+who,()=>pass(s,p))
      else if(intent==='shot')showAct('投篮',()=>shoot(s,p))
      else showAct('查看练球提示',()=>message('对准篮筐投篮，面向球友传球，低头可退出'))
    }else if(s.phase==='done')showAct('再来一局',()=>start(s.match,p,message))
    else return false
    return true
  }
  function hud(p){
    const s=session
    if(!s)return ''
    const prefix=s.score+' 分  ·  '+s.attempts+'/3  '
    switch(s.phase){
      case 'feed':case 'catch':return prefix+(s.ready?'准备接球':s.phase==='catch'&&s.t>.57?'按 E 捡球':'按 E 接球')
      case 'pass':case 'return':return prefix+'传球 × '+s.passes+'  ·  等待回传'
      case 'held':{
        const intent=mode(p,s)
        if(intent==='exit')return prefix+'按 E 退出'
        if(intent==='pass')return prefix+'按 E 传球  ·  对准篮筐投篮'
        if(intent==='aim')return prefix+'看向篮筐投篮  ·  看向球友传球'
        const cursor=Math.round(clock(s.t)*14)
        const bar=Array.from({length:15},(_,i)=>(i===6?'[':'')+(i===cursor?'●':'·')+(i===8?']':'')).join('')
        return prefix+bar+'  '+(cursor>=6&&cursor<=8?'现在投！':'中间出手')
      }
      case 'dunk':case 'cross':return prefix+(s.result||s.move.label)+(s.move.slow?'  ·  0.4×':'')
      case 'shot':return prefix+'篮球飞行中'
      case 'chase':return prefix+s.result+'  ·  '+s.match.name+'抢篮板'
      case 'retrieve':return prefix+s.match.name+'去捡球了'
      case 'done':return s.match.zone+' 区  ·  三投结束  '+s.score+' 分  ·  低头按 E 退出'
    }
    return ''
  }

  function stepGame(s,p,dt,message){
    const mate=s.match.mate
    s.t+=dt
    if(s.move){
      const m=s.move
      poseMove(m,p,s.match,s.pos,s.t)
      ball.rotation.x+=dt*7
      if(m.kind==='cross'&&s.t>m.end-.27){
        const gather=T.MathUtils.smoothstep(s.t,m.end-.27,m.end)
        s.pos.lerp(hand(p),gather)
        for(const [i,w] of m.wrists.entries()){
          w.lerp(vec(s.pos.x+(i?.12:-.12)*-m.side,s.pos.y+group.position.y-.07,s.pos.z-.06*m.side),gather)
        }
      }
      if(m.dunk&&s.t>=m.release){
        // Integrate only the fraction of this frame after the release.
        if(!m.released){
          m.released=true
          s.pos.set(s.rim.x,dunkHeight,s.rim.z)
          s.v=vec(0,-dunkSpeed,0)
        }
        advanceShot(s,Math.min(dt,s.t-m.release))
        if(m.impact>=0)moveBasket(s.rim,m.frame,m.impact)
        if(s.made&&!s.result){
          sound.hit()
          s.score+=s.points
          s.result=m.dunk+'！+2 分'
          message(s.result+'  ·  当前 '+s.score+' 分')
        }
      }
      if(s.t>=m.end){
        resetBasket()
        s.move=null
        mate.speed=mate.reach=mate.fall=0
        if(m.kind==='cross'){
          s.pos.copy(hand(p))
          phase(s,'held')
        }else phase(s,'chase')
      }
      return
    }
    if(s.phase==='held')s.pos.copy(hand(p))
    if(s.phase==='pass'||s.phase==='feed'){
      const inbound=s.phase==='feed'
      const target=inbound?hand(p):chest(mate)
      const left=s.duration-s.t
      if(left<=0){
        s.pos.copy(target)
        if(inbound){
          if(s.ready)receive(s,p,message)
          else phase(s,'catch')
        }else phase(s,'return')
      }else{
        // Recompute the remaining pass for a receiver who is still moving.
        s.v=launch(s.pos,target,left+dt)
        s.pos.addScaledVector(s.v,dt)
        s.pos.y-=gravity*dt*dt/2
        mate.reach=inbound?Math.max(0,1-s.t*3):Math.min(1,s.t*3)
      }
    }else if(s.phase==='catch'){
      // The ball lands within reach, so a missed prompt never stalls play.
      if(s.t<.55){
        s.pos.copy(hand(p));s.pos.y=Math.max(ground,s.pos.y-4.905*s.t*s.t)
      }else{
        s.pos.y=ground+Math.max(0,.23-s.t*.099)*Math.abs(Math.sin(9*(s.t-.55)))
        if(dist(p,s.pos)>1.7)phase(s,'retrieve')
      }
    }else if(s.phase==='return'){
      s.pos.copy(chest(mate))
      if(s.t>.44)feed(s,p)
    }else if(s.phase==='shot'||s.phase==='chase'||s.phase==='retrieve'){
      if(s.phase!=='retrieve')advanceShot(s,dt)
      if(s.phase==='shot'&&(s.made||s.bounces>0||s.t>s.duration+1.32)){
        if(s.made)s.score+=s.points
        s.result=s.made?s.points+' 分命中！':s.error<0?'力道不足':'用力过猛'
        message(s.result+'  ·  当前 '+s.score+' 分')
        phase(s,'chase')
      }
      if(s.phase==='chase'||s.phase==='retrieve'){
        const d=dist(mate,s.pos)
        mate.yaw=towards(mate,s.pos)
        if(d>.63){
          const speed=Math.min(dt*5.24,d-.61)
          mate.x+=(s.pos.x-mate.x)*speed/d;mate.z+=(s.pos.z-mate.z)*speed/d
          mate.speed=1
        }else{
          mate.speed=0;mate.reach=1
          if(s.pos.y<1.66&&s.t>.45){
            if(s.attempts>=3){
              phase(s,'done')
              message('三投结束，共得 '+s.score+' 分。低头按 E 退出')
            }else feed(s,p)
          }
        }
      }
    }else if(s.phase==='done')s.pos.copy(chest(mate))
    if(s.phase!=='held')ball.rotation.x+=dt*7
  }
  function update(p,dt,message){
    wrists=undefined
    const close=games.some(g=>dist(p,g)<94)
    moving.visible=close
    if(session&&(Math.abs(p.x-session.match.x)>7.68||Math.abs(p.z-session.match.z)>14.15)){
      reset();message('已离开球场，练球结束')
    }
    if(!close)return false
    dt=moveStep(session?.move,dt)
    time+=dt
    if(session)stepGame(session,p,dt,message)
    team.begin()
    for(const a of actors){
      if(a.lead){
        if(!session||session.match.mate!==a||!['chase','retrieve'].includes(session.phase)){
          a.yaw=towards(a,p)
          if(!session||session.match.mate!==a)a.reach=0
        }
      }else{
        a.x=a.ox+.78*Math.sin(time*1.6+a.id)
        a.z=a.oz+.3*Math.sin(time*1.8+a.id)
        a.speed=.42
      }
      const beat=(time*1.41+a.id*.183)%1
      a.dribble=4*beat*(1-beat)
      team.pose(a,time)
    }
    if(session){
      const {phase,t}=session
      team.shadow(session.pos)
      if(session.move)wrists=session.move.wrists
      if(phase==='held')wrists=team.hands(p,session.pos,0,group.position.y)
      if((phase==='shot'||phase==='pass')&&t<.26)wrists=team.hands(p,hand(p),Math.sin(t*Math.PI/.26),group.position.y)
    }
    team.end()
    return true
  }
  const blocked=(x,z,r=.23)=>blockedCourt(x,z,r)||actors.some(a=>Math.hypot(a.x-x,a.z-z)<.277+r)
  reset()
  update(games[0].spot,0,()=>{})
  return {
    canMove,
    get move(){return session?.move},
    avatar(visible){team.showAvatar(visible);return wrists},
    spots:games.map(g=>g.spot),perform,blocked,action,hud,update,reset
  }
}
