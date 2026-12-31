import {getTrack,validEntry,validLap,limitMs,weekStart,countdown} from '../src/raceRules.js'

const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
const error=(message,status=400)=>json({error:message},status)
const identifier=/^[a-f0-9]{32}$/
const randomId=()=>crypto.randomUUID().replaceAll('-','')
const clean=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\p{Cc}\p{Cf}<>]/u.test(s)
async function fingerprint(secret){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret))
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
export async function api(req,db,now=Date.now()){
  const url=new URL(req.url)
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return error('仅支持 JSON 请求',405)
  if(Number(req.headers.get('content-length'))>16384)return error('请求过长',413)
  const body=await req.text()
  if(body.length>16384)return error('请求过长',413)
  let data
  try{data=JSON.parse(body)}catch{return error('格式错误')}
  if(!data||typeof data.secret!=='string'||!identifier.test(data.secret))return error('访客标识无效')
  const player=await fingerprint(data.secret)
  const query=(sql,...args)=>db.prepare(sql).bind(...args)
  const {room='',track='ring',nickname,car,title,hours,id,gates}=data
  const action=url.pathname
  if(typeof track!=='string'||!getTrack(track))return error('赛道无效')
  if(action==='/api/race/create'){
    if(!clean(title,24)||![1,24,72,168].includes(hours))return error('请填写比赛名称和时限')
    const code=randomId(),deadline=now+hours*3600000
    await query('INSERT INTO challenges(code,title,deadline,track) VALUES (?,?,?,?)',code,title.trim(),deadline,track).run()
    return json({code,title:title.trim(),deadline,track})
  }
  if(typeof room!=='string'||room&&!identifier.test(room))return error('邀请链接无效')
  const challenge=room?await query('SELECT * FROM challenges WHERE code=?',room).first():null
  if(room&&!challenge)return error('找不到这场好友赛',404)
  if(challenge&&!getTrack(challenge.track))return error('这场好友赛的赛道已下线，请新建比赛',410)
  if(action==='/api/race/board'){
    // An invitation only carries a room code. Let the client discover its course.
    const boardTrack=challenge?.track??track
    const {model='',week=false,page=0}=data
    if(typeof model!=='string'||model&&!validEntry(model,boardTrack)||!Number.isSafeInteger(page)||page<0||page>100000)return error('筛选条件无效')
    // Rank one best finish per anonymous player, keeping the matching car and nickname.
    const {results}=await query(`WITH best AS (
      SELECT *,row_number() OVER (PARTITION BY player ORDER BY ms,finished,id) AS attempt
      FROM runs WHERE track=? AND room=? AND finished>=? AND (?='' OR car=?)
    ), ranked AS (
      SELECT nickname,car,ms,player=? AS mine,row_number() OVER (ORDER BY ms,finished,id) AS place,
      count(*) OVER () AS total FROM best WHERE attempt=1
    ) SELECT * FROM ranked WHERE place BETWEEN ? AND ? OR mine=1 ORDER BY place`,
      boardTrack,room,week?weekStart(now):0,model,model,player,page*20+1,page*20+20).all()
    return json({track:boardTrack,challenge,results,now})
  }
  // Missing track means the classic ring for old clients, even with a new invitation.
  if(challenge&&challenge.track!==track)return error('请使用好友赛指定的赛道',409)
  if(challenge&&challenge.deadline<=now)return error('好友赛已截止',409)
  if(action==='/api/race/start'){
    if(!validEntry(car,track)||!clean(nickname,12))return error('请检查参赛载具和昵称')
    const token=randomId()
    await query('DELETE FROM runs WHERE finished IS NULL AND started<?',now-limitMs-60000).run()
    await query('INSERT INTO runs(id,player,nickname,car,room,started,track) VALUES (?,?,?,?,?,?,?)',
      token,player,nickname.trim(),car,room,now,track).run()
    return json({id:token,track})
  }
  if(action==='/api/race/finish'){
    if(typeof id!=='string'||!identifier.test(id))return error('发车凭证无效')
    const run=await query('SELECT * FROM runs WHERE id=? AND player=? AND room=? AND track=?',id,player,room,track).first()
    if(!run||run.finished!==null)return error('发车凭证已失效',409)
    if(!validLap(run.car,gates,track))return error('检查点或速度异常，成绩未上榜')
    const ms=gates.at(-1)[2],elapsed=now-run.started-countdown
    if(elapsed+250<ms||elapsed-ms>60000)return error('比赛计时不匹配')
    const result=await query('UPDATE runs SET finished=?,ms=? WHERE id=? AND finished IS NULL',now,ms,id).run()
    return result.meta.changes===1?json({ms,track}):error('请勿重复提交',409)
  }
  return error('接口不存在',404)
}
export default {
  async fetch(req,env){
    if(!new URL(req.url).pathname.startsWith('/api/race/'))return new Response('Not found',{status:404})
    try{return await api(req,env.DB)}catch{return error('赛事服务暂不可用',503)}
  }
}
