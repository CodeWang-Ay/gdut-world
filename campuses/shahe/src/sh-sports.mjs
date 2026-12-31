import {arc,pi,sin,cos} from './mesh.mjs'

export function sports(api){
  const {group,frame,box,rod,block,path,ring,disc,beam,quad,label}=api
  const white='#f7eee0',rail='#467673',wall='#dbd9cd'
  function court(x,z,a,inside=false){
    frame(x,z,a,()=>{
      box(0,.083,0,17.83,.122,31.61,inside?'#b9875d':'#689b85')
      box(0,.15,0,14.99,.016,28,inside?'#daae72':'#ba664f')
      for(const s of [-1,1]){
        box(0,.164,11.1*s,4.86,.008,5.8,inside?'#b98051':'#59987d')
        box(0,.174,14*s,15.1,.012,.062,white)
        box(7.5*s,.174,0,.062,.012,28.08,white)
        for(const t of [-1,1]){
          box(2.43*t,.173,s*11.09,.071,.012,5.8,white)
          box(6.75*t,.171,s*12.66,.064,.013,2.68,white)
        }
        box(0,.174,8.2*s,4.91,.012,.071,white)
        ring(0,8.2*s,1.8,.063,.18,white)
        path(arc(0,12.4*s,6.75,pi*(s===1?1.05:.05),pi*(s===1?1.95:.95),40),.066,.18,white)
        const dz=s*15.084
        box(0,.336,dz,1.234,.363,1.32,rail)
        box(0,1.768,dz,.262,2.9,.312,rail)
        beam([0,3.1,dz],[0,3.46,s*12.83],.128,rail,6)
        beam([0,2.16,dz],[0,3.41,s*13.19],.068,rail,6)
        box(0,3.644,s*12.79,1.825,1.091,.083,'#c1d6d2')
        for(const d of [-1,1]){
          box(.88*d,3.64,s*12.73,.066,1.094,.066,white)
          box(0,3.64+.523*d,s*12.73,1.82,.061,.074,white)
          box(d*.33,3.39,s*12.724,.043,.524,.056,'#b0452c')
          box(0,3.39+d*.239,s*12.724,.67,.041,.052,'#b0452c')
        }
        const rim=k=>[.239*cos(k*pi/8),3.165,s*12.48+.239*sin(k*pi/8)]
        for(let k=0;k<16;k++){
          beam(rim(k),rim(k+1),.022,'#ca4a29',6)
          beam(rim(k),[.147*cos(k*pi/8+.52),2.795,s*12.48+.147*sin(k*pi/8+.52)],.006,white,4)
        }
      }
      ring(0,0,1.81,.067,.18,white)
      box(0,.175,0,15,.012,.061,white)
    })
  }
  group('室外篮球场')
  const a=.18
  block(-16,7,17.84,31.6,a);court(-16,7,a)
  frame(-16,7,a,()=>{
    for(let j of [-1,1]){
      for(let t of [-1,1]){
        rod(8.61*j,3.97,14.96*t,.071,7.83,rail,8)
        box(8.53*j,7.88,14.96*t,.92,.516,.227,white)
      }
      for(let k=-2;k<=2;k++)rod(4.4*k,1.935,j*15.889,.054,3.811,rail,7)
      for(let k=0;k<8;k++)box(0,.316+k*.474,j*15.916,17.67,.03,.037,rail)
    }
  })
  group('原运动馆 · 桁架与室内球场')
  frame(19,12,a,()=>{
    block(0,0,43.6,31.72)
    box(0,.056,0,43.6,.097,31.72,'#b8aa91')
    court(0,0,-pi/2,true)
    for(let s of [-1,1]){
      const x=s*21.55,z=s*15.69
      box(x,4.384,0,.366,8.76,31.63,wall)
      if(s<0)box(0,2.031,z,43,.39+3.6,.34,'#cac4b2')
      else for(let d of [-1,1])box(d*12,1.929,z,18.9,3.81,.34,'#cac4b2')
      box(0,4.34,z,43.29,.92,.43,white)
      box(0,7.835,z,43.56,1.58,.44,wall)
      for(let i=-6;i<=6;i++){
        box(3.318*i,5.89,z,3.23,2.31,.31,'#667e86')
        box(3.318*i,5.85,z,.083,2.27,.41,white)
        box(3.318*i,5.94,z,3.3,.079,.43,white)
        box(3.318*i+1.66,4.34,z,.287,8.601,.58,white)
      }
      quad([-22.12,8.5,z*1.058],[22.12,8.5,z*1.058],[22.12,10.33,0],[-22.12,10.33,0],'#969e9d')
    }
    for(let i=-8;i<=8;i++){
      const x=2.717*i
      for(let s of [-1,1]){
        beam([x,8.522,s*16.69],[x,10.37,0],.069,'#d6ddd8',5)
        if(i%2===0){
          beam([x,8.21,15.64*s],[x,8.21,0],.091,rail)
          for(let j=0;j<6;j++)beam([x,8.216,j*2.58*s],[x,9.994-.242*j,(j+1)*2.58*s],.053,rail)
        }
      }
    }
    box(0,3.894,17.21,7.9,.246,3.97,white)
    label(0,4.53,15.989,5.87,.91,'运动馆','#335960',white)
  })
}
