// Bake a palette index and a 5-bit spark intensity for each occupied sample.
// Usage: node tools/victoryStars.mjs <2022 bench photo> <2023 jersey photo>
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {finaleLetters} from '../src/fireworkLettering.js'

const bench={
  size:[740,514],center:[497,291],step:1.4,scale:.219,
  number:[516,349,.36,127,108],
  outline:[
    362,430,367,421,380,412,390,401,394,374,401,347,393,345,389,336,
    399,279,408,255,418,218,427,205,440,197,452,197,471,203,503,208,
    489,198,487,192,489,186,496,180,496,172,500,168,506,166,504,158,
    507,155,524,148,527,140,537,136,532,123,540,117,561,115,580,118,
    602,128,615,143,623,162,623,183,618,200,607,209,589,216,585,225,
    575,231,592,245,605,252,616,268,621,285,619,305,610,333,601,356,
    588,391,573,429,551,428,542,433,526,449,512,438,442,439,409,438],
  seat:[285,409,329,422,395,435,440,439,508,438,523,444,526,455,520,469,516,451,
    504,448,417,450,351,440,302,424,307,452,299,448],
  face:[486,191,508,156,536,134,557,150,553,172,571,170,578,186,561,194,549,201,573,220,557,218,503,210],
  arm:[385,341,402,225,438,190,476,203,465,233,448,253,416,287,413,319,401,349],
  hair:[480,193,530,102,623,106,630,206,574,232,538,214,514,214],
  name:[501,233,599,267,588,309,491,266]
}
const victory={
  size:[940,524],center:[495,241],step:1.65,scale:.159,
  number:[536,276,-.08,70,61],
  outline:[
    402,455,394,381,394,355,372,384,354,402,339,402,322,395,317,376,
    321,346,335,297,335,263,341,242,354,224,372,215,398,208,401,202,
    421,192,411,150,409,113,399,105,386,88,391,80,385,80,401,62,
    395,56,417,53,427,43,435,29,443,35,461,23,455,32,474,28,486,33,
    503,34,499,40,514,51,507,54,517,70,504,74,503,93,511,123,
    508,153,503,175,553,184,611,179,626,176,644,175,657,183,672,201,
    675,213,663,226,663,265,671,302,670,346,664,365,655,374,635,375,
    623,369,587,310,575,354,566,418,563,444,536,458,492,463,439,459],
  holes:[[614,226,626,241,631,255,630,276,620,267,612,245,606,242]],
  face:[409,115,426,110,434,95,454,87,464,74,479,81,494,73,503,84,
    519,126,505,169,505,176,533,192,440,201,415,185],
  hair:[379,74,422,4,519,12,516,99,476,111,410,119],
  arm:[296,409,305,210,396,212,399,201,423,187,441,194,449,213,443,242,405,319,385,375,359,408],
  fist:[625,170,681,170,677,381,610,382,580,309,604,248,631,277,629,242,615,225],
  name:[446,221,616,198,611,238,566,246,506,251,445,269],
  ball:[580,246,612,243,561,417,514,404,496,384,500,343,520,307,569,289]
}
function inside(p,x,y){
  if(!p)return false
  let hit=false
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y)&&x<p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]))hit=!hit
  }
  return hit
}
// Re-cut the fine jersey lettering in the fold of the fabric. A negative
// stroke stays open even when its source spans only one or two pixels.
const ink={
  陈:[[2,22,2,3,8,3,6,9,8,13,8,16,6,17,4,17],[10,6,23,6],[15,1,10,13,23,13],[17,9,17,22,14,22],[13,16,9,21],[20,16,23,21]],
  国:[[3,23,3,2,21,2,21,23],[3,21,21,21],[6,6,18,6],[12,6,12,17],[6,11,18,11],[6,17,18,17],[15,13,17,15]],
  豪:[[12,1,12,3],[2,3,22,3],[7,6,17,6,17,9,7,9,7,6],[2,14,2,11,22,11,22,14],[6,14,18,14],[12,14,3,17],[11,15,14,18,14,21,13,23,10,23],[12,17,3,20],[14,19,5,23],[19,16,15,19,22,22]],
  广:[[11,1,14,4],[22,6,5,6,5,13,4,18,2,22]],
  东:[[2,6,22,6],[11,2,4,13,21,13],[13,9,13,21,12,22,9,22],[7,16,2,21],[17,16,22,21]],
  工:[[4,4,20,4],[12,4,12,20],[2,20,22,20]],
  业:[[8,2,8,21],[16,2,16,21],[2,7,5,15],[22,7,19,15],[1,21,23,21]],
  大:[[2,9,22,9],[12,2,12,8,11,12,9,16,6,19,2,22],[13,9,15,14,18,19,22,22]],
  学:[[5,2,7,5],[11,1,13,5],[20,2,17,7],[2,11,2,7,22,7,22,11],[6,11,18,11,12,15,12,21,11,22,8,22],[2,16,22,16]]
}
function onStroke(c,x,y){
  for(const path of ink[c]){
    for(let i=2;i<path.length;i+=2){
      const a=path[i-2],b=path[i-1],u=path[i]-a,v=path[i+1]-b
      const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)))
      if(Math.hypot(x-a-u*t,y-b-v*t)<1.15)return true
    }
  }
  return false
}
function nameplate(pose,x,y){
  const [text,ox,oy,a,width,height]=pose===bench?['陈国豪',545,270,.365,99,29]:['广东工业大学',531,228,-.144,150,24]
  const u=((x-ox)*Math.cos(a)+(y-oy)*Math.sin(a))/width+.5
  const v=(-(x-ox)*Math.sin(a)+(y-oy)*Math.cos(a))/height+.5
  if(u<0||u>=1||v<0||v>=1)return
  const col=u*text.length
  return onStroke(text[Math.floor(col)],(col%1)*26-1,v*24)
}

// Match the moving jersey number's rotation, leaving just a thin dark
// border following the two digit contours rather than a rectangular patch.
const digits=[]
finaleLetters('23',26,22,-11,0,(x,y)=>digits.push([x,y]))
function shadow(u,v){
  let distance=4
  for(const [x,y] of digits){
    if(Math.abs(x-u)>distance||Math.abs(y-v)>distance)continue
    distance=Math.min(distance,Math.hypot(x-u,y-v))
  }
  return Math.max(0,Math.min(1,(distance-.88)/1.79))
}
function bake(file,pose){
  const [w,h]=pose.size,[cx,cy]=pose.center,[nx,ny,angle,nw,nh]=pose.number
  const rgb=execFileSync('ffmpeg',['-v','error','-i',file,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:2000000})
  if(rgb.length!==w*h*3)throw Error('Unexpected source dimensions')
  const light=(x,y)=>{
    const i=(Math.round(y)*w+Math.round(x))*3
    return .28*rgb[i]+.6*rgb[i+1]+.12*rgb[i+2]
  }
  const inBody=(x,y)=>inside(pose.outline,x,y)&&!pose.holes?.some(p=>inside(p,x,y))
  const rows=[],cos=Math.cos(angle),sin=Math.sin(angle)
  for(let y=0;y<h;y+=pose.step){
    const row=[]
    for(let x=0;x<w;x+=pose.step){
      const dx=x-nx,dy=y-ny
      const u=dx*cos+dy*sin,v=dy*cos-dx*sin
      const body=inBody(x,y)
      if(!body&&!inside(pose.seat,x,y))continue
      const luminance=light(x,y)
      const local=(light(x+4,y)+light(x-4,y)+light(x,y+4)+light(x,y-4))*.25
      const edge=body&&(!inBody(x-2,y)||!inBody(x+2,y)||!inBody(x,y-2)||!inBody(x,y+2))
      const detail=luminance+.77*(luminance-local)
      let hue=0,power=(detail-111)/151
      if(!body){hue=4;power=.57}
      else if(inside(pose.face,x,y)||inside(pose.arm,x,y)||inside(pose.fist,x,y)){
        hue=1
        power=(detail-73)/152
      }else if(inside(pose.hair,x,y)){
        hue=2
        power=(detail-14)/130
      }else if(inside(pose.ball,x,y)){
        const i=(Math.round(y)*w+Math.round(x))*3
        hue=rgb[i+1]>68?5:3
        power=(rgb[i]-54)/133
      }
      if(body){
        const name=nameplate(pose,x,y)
        if(name!==undefined){
          if(name)continue
          power=.88;hue=0
        }else if(inside(pose.name,x,y))power=.76
        if(Math.abs(u)<nw/2&&Math.abs(v)<nh/2){
          const unit=((nw-11)/26+(nh-7)/22)*.5
          power=(.64-v/nh*.22)*shadow(u/unit,-v/unit)
          hue=0
        }
      }
      if(edge){power=1;hue=6}
      const intensity=Math.max(0,Math.min(31,Math.round(power*31)))
      if(intensity)row[Math.round(x/pose.step)]=hue*32+intensity
    }
    if(!row.length)continue
    const first=row.findIndex(Boolean)
    const line=Math.round(y/pose.step),count=row.length-first
    if(count>255)throw Error('Particle row exceeds byte length')
    rows.push(line&255,line>>8,first&255,first>>8,count,...row.slice(first))
  }
  return {cx,cy,scale:pose.scale,step:pose.step,number:[(nx-cx)*pose.scale,(cy-ny)*pose.scale,-angle,(nw-11)*pose.scale,(nh-7)*pose.scale],data:Buffer.from(rows).toString('base64')}
}
const poses=[bake(process.argv[2],bench),bake(process.argv[3],victory)]
writeFileSync(new URL('../src/fireworkPoses.js',import.meta.url),
  '// Particle samples from the two supplied photographs. Generated by tools/victoryStars.mjs.\nexport const poses='+JSON.stringify(poses)+'\n')
