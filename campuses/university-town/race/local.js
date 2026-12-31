import {readFileSync} from 'node:fs'
import {api} from './worker.js'

// Node's built-in SQLite mirrors the small D1 interface used by the Worker.
export function database(path=':memory:'){
  const {DatabaseSync}=process.getBuiltinModule('node:sqlite')
  const db=new DatabaseSync(path)
  const script=file=>db.exec(readFileSync(new URL(file,import.meta.url),'utf8'))
  try{
    // Keep concurrent preview/dev startups from both attempting the upgrade.
    db.exec('BEGIN IMMEDIATE')
    const columns=db.prepare('PRAGMA table_info(runs)').all()
    if(columns.length&&!columns.some(c=>c.name==='track'))script('./upgrade-tracks.sql')
    script('./schema.sql')
    db.exec('COMMIT')
  }catch(e){db.close();throw e}
  return {
    close:()=>db.close(),
    prepare:sql=>({bind:(...args)=>{
      const statement=db.prepare(sql)
      return {first:()=>statement.get(...args),all:()=>({results:statement.all(...args)}),
        run:()=>({meta:statement.run(...args)})}
    }})
  }
}
export function localRaces(server){
  const db=database(process.env.RACE_DB_PATH||'.race.sqlite')
  server.httpServer?.once('close',()=>db.close())
  server.middlewares.use(async(req,res,next)=>{
    if(!req.url.startsWith('/api/race/'))return next()
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){
        body+=chunk
        if(body.length>16384){res.writeHead(413);res.end();return}
      }
      const response=await api(new Request('http://localhost'+req.url,{
        method:req.method,headers:req.headers,body:req.method==='POST'?body:undefined
      }),db)
      res.writeHead(response.status,Object.fromEntries(response.headers))
      res.end(await response.text())
    }catch(e){console.error(e);res.writeHead(503);res.end()}
  })
}
