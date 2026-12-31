// Gate-local coordinates. +X is to the east, +Z faces Dongfeng East Road.
const pink='#dabfbd',trim='#efd4cb',dark='#332f2d',steel='#b6b6ac',bright='#e0ded2'

function guardhouse({frame,block,box,rod,beam,quad}){
  frame(-6.36,-7.49,0,()=>{
    block(0,0,4.05,5.64)
    // The corner under the eaves is recessed between the door and the service window.
    box(0,1.625,-.45,4.05,3.02,4.74,pink)
    box(-1.655,1.625,2.37,.74,3.02,.9,pink)
    box(1.79,1.625,2.37,.47,3.02,.9,pink)
    box(0,.236,-.443,4.12,.25,4.81,'#827a73')
    box(0,.178,2.39,4.13,.147,1.04,'#b5a69a')
    box(.135,3.025,2.82,2.85,.166,.14,dark)
    box(.135,3.058,2.4,2.85,.136,.81,'#b19389')
    rod(.18,2.988,2.51,.175,.064,'#f9efd9',16)
    // Flat roof with a projecting pink ceramic parapet, in two courses.
    box(0,3.163,0,4.69,.145,6.08,trim)
    box(0,3.46,0,4.69,.49,6.08,'#bca29f')
    box(0,3.708,0,4.72,.055,6.11,trim)
    box(0,3.744,0,4.43,.035,5.82,'#928783')
    for(const [x,z,a,w] of [[0,3.04,0,4.69],[2.345,0,-Math.PI/2,6.08]]){
      frame(x,z,a,()=>{
        const n=Math.round(w/.066),step=w/n
        for(let i=0;i<n;i++){
          const u=-w/2+i*step
          for(const y of [3.224,3.465]){
            const v=u+step-.005
            quad([u,y,.007],[v,y,.007],[v,y+.232,.007],[u,y+.232,.007],i%4?pink:'#d9c0bd')
          }
        }
      })
    }
    // Narrow dark frames and transom lights, with separate door and counter.
    function glazing(x,z,a,w,bottom,n){
      frame(x,z,a,()=>{
        const h=2.923-bottom
        box(0,bottom+h/2,.026,w,h,.08,dark)
        for(let i=0;i<n;i++){
          const u=(i+.5-n/2)*w/n
          box(u,(bottom+2.42)/2,.079,w/n-.07,2.31-bottom,.037,i%2?'#495250':'#384447')
          box(u,2.673,.079,w/n-.07,.34,.033,'#667471')
        }
        if(bottom<.5){
          box(.272,1.31,.123,.033,.421,.049,steel)
          box(0,.381,.087,w-.14,.135,.045,'#64635e')
        }else box(0,bottom,.105,w+.11,.069,.28,'#917974')
      })
    }
    glazing(-.586,1.92,0,1.325,.96,2)
    glazing(.955,1.92,0,.882,.254,1)
    for(const z of [.833,-1.067])glazing(2.025,z,-Math.PI/2,1.376,1,2)
    // Only the colours, borders and layout of the two small notices are legible.
    for(const [y,h,c] of [[2.48,.786,'#205077'],[1.792,.47,'#293c76']]){
      box(1.794,y,2.834,.402,h,.036,bright)
      box(1.794,y,2.857,.361,h-.042,.018,c)
      for(const j of [-1,0,1])box(1.794,y+j*.099,2.871,j===1?.201:.284,.028,.01,'#d6dedb')
    }
    // White housings fastened to the two corners of the fascia.
    for(const side of [-1,1]){
      const z=side*2.856
      box(2.38,3.508,z,.081,.159,.112,trim)
      beam([2.39,3.5,z],[2.55,3.459,z],.032,bright)
      beam([2.49,3.49,z],[2.67,3.42,z+.12*side],.066,'#f4eee5',8)
      beam([2.67,3.42,z+.12*side],[2.69,3.412,z+.132*side],.048,dark,8)
    }
  })
}

function foldingGate({block,box,beam}){
  // Stainless inverted U frames rolling on two parallel tracks. Nested
  // scissor links share pivot points but sit in different depth planes.
  const first=-4.21,pitch=.257,count=12,tip=first+count*pitch+.171
  block((first+tip)/2,-.126,tip-first+.35,.62)
  for(const z of [-.337,.085])box(.10,.121,z,8.7,.012,.034,'#625d55')
  for(let i=0;i<=count;i++){
    const x=first+i*pitch
    for(const side of [-1,1]){
      const z=-.126+side*.211
      box(x,.962,z,.044,1.364,.049,steel)
      box(x+.013,.962,z+side*.027,.012,1.36,.008,bright)
      box(x,1.64,z,.057,.066,.066,bright)
      box(x,.316,z,.074,.117,.083,'#8c908a')
      beam([x,.208,z-.032],[x,.208,z+.032],.09,dark,9)
      beam([x,.208,z-.038],[x,.208,z+.038],.046,steel,8)
      if(i===count)continue
      for(const d of [-1,1]){
        const a=x+pitch*(1-d)/2,Z=z-side*(d===1?.073:.124)
        for(const y of [.324,.789]){
          beam([a,y,Z],[a+pitch*d,y+.635,Z],.025,d===1?bright:'#919590',5)
        }
      }
    }
    for(let j=0;j<4;j++){
      const p=t=>[x,1.626+.055*Math.sin(t*Math.PI/4),-.337+t*.1055]
      beam(p(j),p(j+1),.024,bright)
    }
    for(const y of [.317,.924,1.437])beam([x,y,-.368],[x,y,.116],.027,steel)
  }
  box(tip,.958,-.126,.352,1.426,.552,steel)
  box(tip,1.545,-.126,.327,.214,.568,'#354955')
  for(const s of [-1,1]){
    const u=tip+s*.151
    box(u,.962,-.126,.048,1.421,.603,bright)
    beam([u,.211,-.411],[u,.211,.159],.096,dark,10)
    const z=-.126+s*.29
    box(tip,1.184,z,.27,.225,.028,'#302c2d')
    for(let j=-2;j<=2;j++)box(tip+j*.038,1.19,z+s*.018,.022,.057,.014,'#f15939')
  }
}

function portableRail({frame,box,beam,label}){
  // Black and amber concertina barrier parked against the west pier.
  frame(-4.425,.813,-.07,()=>{
    for(let i=0;i<=4;i++){
      const x=(i-2)*.366
      for(const y of [.258,1.155]){
        box(x,y,0,.369,.057,.066,'#38332d')
        box(x-.084,y,.036,.119,.053,.013,'#f5b340')
      }
      if(i===4)continue
      for(const d of [-1,1]){
        const at=t=>[x+.183*(1+d*(2*t-1)),.263+.883*t,d*.027]
        beam(at(0),at(1),.022,'#393630')
        beam(at(.4),at(.63),.024,'#f8a529')
      }
      beam([x+.183,.705,-.061],[x+.183,.705,.061],.04,bright)
    }
    for(const x of [-.826,.826]){
      box(x,.703,0,.063,.963,.081,dark)
      for(const z of [-.135,.135])beam([x,.202,z-.047],[x,.202,z+.047],.082,dark,10)
    }
  })
  // Keep a single movable rail at the east curb, clear of the walk route.
  frame(3.43,1.28,-1.09,()=>{
    for(const s of [-1,1]){
      const x=s*.898
      beam([x,.15,0],[x,1.115,0],.025,steel)
      beam([x,.155,-.285],[x,.155,.285],.031,steel)
      for(const z of [-.262,.262])box(x,.141,z,.116,.047,.095,dark)
    }
    for(const y of [.29,1.108])beam([-.898,y,0],[.898,y,0],.025,steel)
    for(let i=-6;i<=6;i++)box(i*.128,.699,0,.015,.813,.022,'#8a8980')
    box(0,.69,.041,.427,.398,.026,'#785245')
  })
  // The blue folding board reproduces only the visible heading.
  frame(2.74,2.83,-.195,()=>{
    for(const s of [-1,1]){
      const x=s*.313
      beam([x,.128,0],[x,1.095,0],.023,steel)
      beam([x,1.049,0],[x,.128,-.456],.023,steel)
      box(x,.132,-.224,.065,.034,.549,dark)
    }
    box(0,.698,.029,.646,.847,.034,'#1489ad')
    label(0,.994,.051,.427,.152,'警 示','#1489ad','#fff1d0')
    for(let i=0;i<3;i++)box(-.036,.827-.077*i,.054,i===2?.359:.477,.024,.013,'#b4d6db')
    for(const x of [-.137,.137]){
      beam([x,.468,.051],[x,.468,.064],.112,'#b43932',20)
      beam([x,.468,.064],[x,.468,.072],.09,'#eee9da',20)
      beam([x-.071,.539,.079],[x+.071,.397,.079],.011,'#b43932')
    }
  })
}

export function gateSecurity(api){
  guardhouse(api)
  foldingGate(api)
  portableRail(api)
}
