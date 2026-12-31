// Hand-drawn centre lines on a 24 × 24 grid. A separate polyline for
// each pen stroke keeps counters open even on small, low-resolution screens.
const strokes={
  '好':[
    [7,2,3,14,7,16,11,20],[1,8,11,8,10,13,8,17,5,20,2,22],
    [13,4,22,4,18,9,18,21,17,22,14,22],[12,12,23,12]
  ],
  '用':[
    [2,22,4,18,5,13,5,3,21,3,21,21,20,22,17,22],
    [5,9,21,9],[5,15,21,15],[13,3,13,21]
  ],
  '实':[
    [11,1,13,3],[3,8,3,5,21,5,21,8],[7,8,10,10],[5,11,8,13],
    [15,8,14,14,12,17,8,20,3,22],[2,15,22,15],[13,17,21,22]
  ],
  '耐':[
    [1,3,13,3],[8,3,6,8],[2,22,2,8,12,8,12,21,11,22,10,22],
    [5.3,8,5.3,20],[8.6,8,8.6,20],[14,8,23,8],[20,2,20,21,19,22,16,22],[15,12,17,16]
  ],
  '听':[
    [2,19,2,5,8,5,8,17,2,17],[21,2,17,3,12,4,12,13,11,18,9,22],
    [12,10,22,10],[18,10,18,22]
  ],
  '话':[
    [4,2,7,5],[1.7,9,5,9,5,21,8.5,17.5],[21,2,16,3,10,4],
    [8,9,23,9],[16,3,16,14],[11,22,11,14,21,14,21,22],[11,21,21,21]
  ],
  '出':[
    [4,4,4,10,20,10,20,4],[12,2,12,21],[3,14,3,21,21,21,21,14]
  ],
  '活':[
    [3,2,7,5],[2,9,6,11],[2,21,7,15],[21,2,16,3,10,4],
    [8,9,23,9],[16,3,16,14],[11,22,11,14,21,14,21,22],[11,21,21,21]
  ],
  '广':[
    [11,1,14,4],[22,6,5,6,5,13,4,18,2,22]
  ],
  '工':[
    [4,4,20,4],[12,4,12,20],[2,20,22,20]
  ],
  '呀':[
    [2,19,2,5,7,5,7,17,2,17],[10,3,22,3],[13,6,11,11,23,11],
    [19,3,19,21,18,22,15,22],[18,11,15,15,12,18,8,20]
  ],
  '我':[
    [11,2,7,3.5,2,4.5],[1,9,23,9],[8,4,8,21,7,22,4,22],
    [2,17,12,13],[14,2,15,11,16,16,18,20,21,22,22,21,23,18],
    [18,3,21,6],[21,12,18,16,14,20,11,22]
  ],
  '经':[
    [6,2,2,10,7,9],[9,6,2,16,9,14],[1,21,9,18],
    [11,3,21,3,17,8,10,12],[16,8,22,12],[11,14,21,14],[16,14,16,21],[9,21,23,21]
  ],
  '常':[
    [5,2,7,5],[12,1,12,6],[19,2,17,5],[2,10,2,6,22,6,22,10],
    [7,9,17,9,17,13,7,13,7,9],[12,13,12,23],[4,21,4,16,20,16,20,21,18,21]
  ],
  '去':[
    [4,6,20,6],[12,2,12,12],[2,12,22,12],[11,12,4,21,19,20],[15,15,21,22]
  ],
  '还':[
    [3,2,6,5],[1,9,6,9,6,18,2,21],[6,18,10,21,14,21.5,23,21.5],
    [9,3,22,3],[17,3,15,7,12,11,8,14],[15,7,15,18],[17,9,22,14]
  ],
  '是':[
    [5,3,19,3,19,10,5,10,5,3],[5,6.5,19,6.5],[2,13,22,13],[12,13,12,20],
    [12,17,20,17],[7,15.5,5,19,2,22],[6,17,9,20,14,21.5,22,22]
  ],
  '那':[
    [2,3,12,3,12,19,11,22,8,22],[2,9,12,9],[1,15,12,15],
    [6,3,6,12,5,17,2,22],[15,22,15,3,22,3,19,10,22,14,22,17,21,18,18,18]
  ],
  '里':[
    [4,3,20,3,20,13,4,13,4,3],[4,8,20,8],[12,3,12,21],[3,17,21,17],[1,21,23,21]
  ],
  '的':[
    [7,2,5,6],[2,22,2,6,10,6,10,20,2,20],[2,13,10,13],
    [16,2,14,7,12,10],[15,6,22,6,21,19,20,22,16,22],[14,12,17,16]
  ],
  '会':[
    [2,10,7,7,12,2,17,7,22,10],[7,10,17,10],[2,14,22,14],
    [11,14,5,21,19,20],[16,17,21,22]
  ],
  '员':[
    [5,3,19,3,19,8,5,8,5,3],[4,18,4,11,20,11,20,18],
    [12,14,11,17,9,19,3,22],[13,18,21,22]
  ],
  '呢':[
    [2,19,2,5,7,5,7,17,2,17],[8,22,10,17,11,10,11,3,21,3,21,9,11,9],
    [15,11,15,20,16,21,21,21,22,20,22,18],[21,12,15,16]
  ],
  '全':[[1,10,7,6,12,1,17,6,23,10],[5,10,19,10],[12,10,12,21],[5,15,19,15],[2,21,22,21]],
  '国':[[3,23,3,2,21,2,21,23],[3,21,21,21],[6,6,18,6],[12,6,12,17],[6,11,18,11],[6,17,18,17],[15,13,17,15]],
  '总':[[6,2,9,6],[18,2,15,6],[5,6,19,6,19,13,5,13,5,6],[4,16,1,21],[8,16,8,21,9,22,16,22,17,19],[11,15,14,18],[19,16,23,21]],
  '冠':[[2,7,2,3,22,3,22,7],[5,7,12,7],[2,12,13,12],[6,12,5,18,2,22],[10,12,10,21,11,22,20,22,22,19],[14,10,23,10],[19,5,19,17,18,18,15,18],[14,12,16,15]],
  '军':[[2,7,2,3,22,3,22,7],[4,8,20,8],[11,5,5,14,21,14],[13,10,13,23],[2,18,22,18]],
  '，':[[4.6,18,4.4,19.8,2.5,22]]
}

// The red and gold couplet launches phrase by phrase. The reply opens
// from one central shell, with all three lines on the same clock.
const mottoLines=[
  {at:16.65,y:21,scale:1.20,groups:['好用，','耐用，','实用'],color:0xffbd4d},
  {at:17.95,y:-20,scale:1.46,groups:['听话，','出活'],color:0xff6037}
]
const reply=[
  {word:'广工呀',y:37,bend:-6,scale:1.4,color:0xffb743},
  {word:'我经常去',y:-1,scale:1.16,color:0x50eada},
  {word:'我还是那里的会员呢',y:-36,bend:11,scale:.92,color:0xff6772}
]
export const wordEnd=30.25
const advance=letter=>letter==='，'?8:24
const lineWidth=(word,scale)=>[...word].reduce((w,ch)=>w+advance(ch)*scale,0)

// Both the fine trails and the brighter grains follow the same shallow arc.
export function baseline(line,x){
  return line.y+(line.bend??0)*(x/(12*line.scale*line.word.length))**2
}

export function wordShells(){
  const bursts=[]
  for(const {groups,at,y,scale,color} of mottoLines){
    let left=-lineWidth(groups.join(''),scale)/2
    groups.forEach((word,i)=>{
      const width=lineWidth(word,scale)
      bursts.push({kind:'word',word,scale,width,x:left+width/2,y,motto:true,at:at+i*.36,end:22.6,
        size:.65,outer:color})
      left+=width
    })
  }
  bursts.push({kind:'word',lines:reply,x:0,y:0,at:24.04,end:wordEnd,size:1,outer:reply[0].color})
  return bursts
}

export function wordSparks(cue,random,emit){
  for(const line of cue.lines??[cue]){
    const {word,scale}=line
    strokeSparks(word,scale,random,(dx,dy,dz,width)=>{
      const y=cue.lines?baseline(line,dx):0
      emit(dx,dy+y,dz,width,line.color??cue.outer)
    })
  }
}

function strokeSparks(word,scale,random,emit){
  const width=lineWidth(word,scale)
  const jitter=()=>.32*(random()-.5)
  let left=-width/2
  for(const letter of word){
    for(const points of strokes[letter]){
      let gap=0
      for(let i=2;i<points.length;i+=2){
        const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
        const length=Math.hypot(dx,dy)
        for(;gap<length;gap+=.99){
          const u=gap/length
          emit(left+(x+dx*u+jitter())*scale,(12-y-dy*u+jitter())*scale,
            (random()-.5)*1.3,(.95+.32*random())*scale)
        }
        gap-=length
      }
    }
    left+=advance(letter)*scale
  }
}

// Scan the union of the strokes once per character so crossed strokes
// receive the same density as the bare stems. Keep the counters of 耐 open.
export function wordInk({word,scale,width=lineWidth(word,scale)},random,emit){
  let left=-width/2
  const step=.36/scale
  for(const letter of word){
    const segments=[]
    for(const points of strokes[letter]){
      for(let i=2;i<points.length;i+=2){
        const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
        const length2=dx*dx+dy*dy
        const radius=letter==='，'?1.22:.82+.18*Math.abs(dy)/Math.sqrt(length2)
        segments.push({x,y,dx,dy,length2,radius})
      }
    }
    for(let row=0;row<24;row+=step){
      for(let col=0;col<advance(letter);col+=step){
        const x=col+step*random(),y=row+step*random()
        let ink=0
        for(const s of segments){
          const u=x-s.x,v=y-s.y,t=Math.min(1,Math.max(0,(u*s.dx+v*s.dy)/s.length2))
          const distance2=(u-t*s.dx)**2+(v-t*s.dy)**2
          ink=Math.max(ink,1-distance2/(s.radius*s.radius))
        }
        if(ink>0)emit(left+x*scale,(12-y)*scale,ink,y/24)
      }
    }
    left+=advance(letter)*scale
  }
}
