import {networkInterfaces} from 'node:os'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import QRCode from 'qrcode'

export function lanAddress(interfaces, preferred){
  const choices=[]
  for(const [name,addresses] of Object.entries(interfaces)){
    for(const {address,internal,family} of addresses??[]){
      if(internal||family!=='IPv4'||!/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))continue
      if(address===preferred)return address
      if(/^(en|eth|wl|ap)\w*\d/.test(name))choices.push(address)
    }
  }
  if(preferred)throw Error('LAN_IP 需要填写本机网卡的局域网 IPv4 地址')
  return choices[0]
}

// Share Vite's existing middleware on one LAN interface, keeping loopback
// available for desktop saves. Neither listener needs a wildcard bind.
export async function share(server, address, port){
  const listener=createServer(server.middlewares)
  server.httpServer.once('close',()=>listener.close())
  while(true){
    try{
      listener.listen(port,address)
      await once(listener,'listening')
      break
    }catch(error){
      if(error.code!=='EADDRINUSE'||port>=65535)throw error
      port++
    }
  }
  const url='http://'+address+':'+port+'/'
  const image=await QRCode.toDataURL(url,{scale:9,margin:4})
  console.log('手机访问  '+url+'\n手机与电脑连接同一 Wi-Fi 后扫码进入游戏')
  console.log(await QRCode.toString(url,{type:'terminal',small:true}))
  return {url,image}
}

export function openBrowser(url){
  const program=process.platform==='darwin'?'open':'xdg-open'
  const child=spawn(program,[url],{stdio:'ignore'})
  const fallback=()=>console.log('请在浏览器中打开 '+url)
  child.on('error',fallback)
  child.on('exit',code=>{if(code)fallback()})
  child.unref()
}

export const address=()=>lanAddress(networkInterfaces(),process.env.LAN_IP)
