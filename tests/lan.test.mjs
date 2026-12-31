import test from 'node:test'
import assert from 'node:assert/strict'
import {lanAddress} from '../tools/lan.mjs'
import {phoneShare} from '../launcher/phone.js'

const ipv4=address=>({address,family:'IPv4',internal:false})
const interfaces={
  lo0:[{...ipv4('127.0.0.1'),internal:true}],utun1:[ipv4('10.1.0.1')],
  docker0:[ipv4('172.17.0.1')],en0:[{family:'IPv6',address:'::1'},ipv4('192.168.12.45')],
  en1:[ipv4('172.16.0.4')]
}
test('扫码入口使用局域网网卡，跳过虚拟网卡和回环地址',()=>{
  assert.equal(lanAddress(interfaces),'192.168.12.45')
  assert.equal(lanAddress({eth0:[ipv4('10.10.0.2')]}),'10.10.0.2')
  assert.equal(lanAddress({en0:[ipv4('169.254.0.2')],utun1:interfaces.utun1}),undefined)
})
test('手动选择的局域网地址必须属于本机',()=>{
  assert.equal(lanAddress(interfaces,'172.16.0.4'),'172.16.0.4')
  assert.throws(()=>lanAddress(interfaces,'192.168.12.46'),/LAN_IP/)
})

test('公网扫码保留实际入口路径和校区，不请求本机接口或转发临时参数',async()=>{
  const request=()=>assert.fail('公网不应请求局域网接口')
  const page=new URL('https://campus.test:8443/gdut/index.html?token=private#longdong')
  assert.deepEqual(await phoneShare(page,request),{
    url:'https://campus.test:8443/gdut/index.html#longdong',lan:false
  })
  assert.deepEqual(await phoneShare(new URL('http://campus.test/#private'),request),{
    url:'http://campus.test/',lan:false
  })
})

test('本机扫码沿用启动服务提供的局域网端口和二维码',async()=>{
  const info={url:'http://192.168.12.45:5151/',image:'data:image/png;base64,AAAA'}
  for(const host of ['localhost','127.0.0.1','[::1]']){
    const page=new URL('http://'+host+':5150/')
    const share=await phoneShare(page,path=>{
      assert.equal(path,'/api/mobile')
      return Response.json(info)
    })
    assert.deepEqual(share,{...info,lan:true})
  }
  assert.deepEqual(await phoneShare(new URL(info.url)),{url:info.url,lan:true})
})

test('离线文件和未启动局域网分享的本机预览不展示扫码入口',async()=>{
  assert.equal(await phoneShare(new URL('file:///tmp/dist/index.html')),null)
  const page=new URL('http://localhost:5150/')
  for(const request of [()=>Response.json(null),()=>new Response('missing',{status:404}),
    ()=>new Response('<html>'),()=>Promise.reject(new Error('offline'))]){
    assert.equal(await phoneShare(page,request),null)
  }
})
