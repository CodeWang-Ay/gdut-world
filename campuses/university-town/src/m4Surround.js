import * as T from 'three'
import {patch} from './vehicleParts.js'
import {spline,bead,pad,black,coal,leather,orange,steel,silver} from './m4Trim.js'

function seats(soft){
  for(const s of [-1,1]){
    const x=s*.38
    soft.box(black,x,.325,-.033,.48,.215,.737,.065)
    soft.box(orange,x,.433,-.044,.345,.151,.627,.034)
    soft.box(coal,x,.474,-.05,.126,.078,.559,.015)
    // Separate extensible thigh rest in front of the perforated cushion.
    pad(soft,orange,[[-.451,x,.49,.12,.003],[-.444,x,.497,.139,.03],
      [-.419,x,.494,.146,.047],[-.39,x,.493,.15,.049],[-.34,x,.49,.151,.044],
      [-.315,x,.49,.149,.034],[-.31,x,.485,.141,.023],[-.307,x,.469,.136,.002]])
    for(const side of [-1,1]){
      const a=x+side*.176
      pad(soft,orange,[[-.421,a,.43,.014,.008],[-.408,a,.444,.034,.061],
        [-.352,a,.46,.052,.093],[-.258,a,.462,.059,.115],
        [-.08,a,.461,.058,.12],[.152,a,.47,.062,.12],[.28,a,.52,.034,.072]])
      const seam=[[-.402,.501],[-.355,.549],[-.274,.573],[-.119,.579],[.09,.583]]
      for(const dx of [.012,.018])bead(soft,0xa6421b,seam.map(([z,y])=>[a+side*dx,y,z]),.0008)
    }
  }
}

function shell({soft,metal},studio){
  soft.box(black,0,.155,-.24,1.74,.084,2.11)
  soft.box(black,0,.426,-1.16,1.72,.52,.198,.05)
  if(!studio){
    soft.box(coal,0,1.431,.14,1.439,.082,.982,.039)
    soft.box(coal,0,1.403,-.30,1.4,.088,.157,.04)
  }
  for(const s of [-1,1]){
    soft.box(0x151519,s*.413,.206,-.661,.509,.022,.806,.009)
    soft.box(coal,s*.413,.218,-.676,.45,.006,.695,.002)
    for(const dx of [-.11,.11]){
      const x=s*.413+dx
      soft.line(black,[x,.22,-.684],[x,.224,-.684],.022,.022,24)
    }
    // The A-pillar rolls into the windscreen seal and the door cap.
    soft.line(black,[s*.838,.836,-1.164],[s*.674,1.411,-.251],.077,.055,24)
    soft.line(leather,[s*.828,.848,-1.106],[s*.656,1.414,-.225],.065,.056,24)
    soft.line(coal,[s*.858,.845,-1.071],[s*.678,1.425,-.188],.031,.031,16)
    soft.line(black,[s*.843,.86,-.812],[s*.964,.91,-.67],.035,.027)
    soft.box(black,s*.958,.935,-.67,.202,.115,.1,.036)
    soft.box(coal,s*.962,.955,-.687,.213,.084,.104,.035)
    if(studio)metal.box(steel,s*.949,.935,-.618,.15,.079,.009,.004)
  }
  for(const [x,w,h,y] of [[-.49,.095,.11,.456],[-.257,.07,.167,.423]]){
    soft.line(black,[x,.574,-1.04],[x,y,-.955],.016)
    soft.box(0x56565b,x,y,-.931,w,h,.029,.008,[-.29,0,0])
    for(let i=-1;i<=1;i++)soft.box(black,x+i*w*.243,y,-.914,.009,h*.84,.005,.002,[-.29,0,0])
  }
  if(!studio){
    soft.box(black,.002,1.365,-.563,.277,.083,.039,.017)
    soft.line(coal,[.008,1.381,-.577],[.008,1.431,-.582],.014)
    soft.line(coal,[.008,1.431,-.582],[.008,1.431,-.368],.014)
  }
}

// The triangular tweeters follow the rake of the A-pillars. A staggered
// grille and a rolled metal rim share the same rounded outline.
function tweeter({soft,metal},loc){
  const edge=spline([[-.849,.925,0],[-.804,.962,0],[-.68,1.019,0],
    [-.672,.989,0],[-.685,.914,0],[-.72,.906,0],[-.817,.906,0]],true)
  function face(batch,x,color,k){
    const points=edge.getPoints(40).map(({x:z,y})=>new T.Vector2((z+.748)*k-.748,(y-.943)*k+.943))
    batch.add(new T.ShapeGeometry(new T.Shape(points)),color,...loc(x,0,0),[0,-Math.PI/2,0])
    return points.slice(0,-1).map(({x:z,y})=>loc(x,y,z))
  }
  const surround=face(soft,.755,coal,1.26)
  bead(soft,coal,surround,.009,true)
  const dots=face(soft,.746,0x68686a,1)
  bead(soft,black,dots,.003,true)
  for(let i=0;i<31;i++){
    const y=.91+i*.0035,ends=[]
    for(let j=0;j<dots.length;j++){
      const a=dots[j],b=dots[(j+1)%dots.length]
      if((a[1]>y)!==(b[1]>y))ends.push(T.MathUtils.lerp(a[2],b[2],(y-a[1])/(b[1]-a[1])))
    }
    if(ends.length===2)patch(soft,coal,1,1,(u,v)=>loc(.745,y+v*.0016,T.MathUtils.lerp(...ends,u)))
  }
  metal.box(steel,...loc(.741,.917,-.808),.003,.012,.049,.001,[.2,0,0])
  metal.box(silver,...loc(.739,.917,-.808),.001,.002,.035,0,[.2,0,0])
}

function doors(kit){
  const {soft,metal,gloss}=kit
  for(const s of [-1,1]){
    const loc=(x,y,z)=>[s*x,y,z]
    const pull=(kit,col,rows)=>pad(kit,col,rows.map(([z,x,...rest])=>[z,s*x,...rest]))
    const line=(kit,color,pts,d)=>bead(kit,color,pts.map(p=>loc(...p)),d)
    soft.box(black,...loc(.849,.534,-.182),.125,.68,1.97,.038)
    soft.box(coal,...loc(.802,.602,-.152),.055,.49,1.636,.025)
    soft.box(leather,...loc(.816,.84,-.165),.113,.132,1.503,.034)
    soft.box(black,...loc(.843,.906,-.165),.04,.017,1.503,.008)
    for(const x of [.783,.79]){
      for(let i=0;i<108;i++){
        const z=-.755+i*.01
        patch(soft,0x929295,1,1,(u,v)=>loc(x+v*.001,.9065,z+.006*u))
      }
    }
    tweeter(kit,loc)
    // The orange band wraps into the dashboard at the front corner.
    pull(soft,orange,[[-.917,.808,.752,.027,.028],[-.8,.768,.744,.038,.038],
      [-.683,.756,.733,.038,.042],[-.42,.746,.702,.034,.043],
      [-.205,.752,.685,.037,.044],[.297,.767,.712,.043,.055],[.61,.815,.745,.024,.043]])
    const insert=[[-.829,.775,.821,.009,.045],[-.718,.765,.827,.026,.054],
      [-.585,.763,.811,.027,.056],[-.42,.763,.784,.022,.049],[-.382,.785,.747,.007,.023]]
    pull(soft,coal,insert)
    // Brushed upper edge, recessed release and lock switches.
    line(metal,silver,[[.754,.875,-.807],[.735,.879,-.7],[.726,.867,-.582],
      [.719,.846,-.502],[.719,.798,-.436],[.728,.749,-.392],[.743,.714,-.368]],.0065)
    line(metal,steel,[[.754,.78,-.813],[.714,.773,-.654],[.706,.757,-.546],
      [.707,.738,-.445],[.732,.72,-.372]],.0036)
    gloss.box(black,...loc(.735,.814,-.652),.026,.072,.192,.012,[.126,0,0])
    soft.box(black,...loc(.718,.821,-.681),.016,.051,.097,.008,[.1,0,0])
    line(metal,silver,[[.729,.79,-.721],[.713,.802,-.701],[.707,.836,-.684],
      [.704,.84,-.631],[.709,.832,-.619],[.716,.782,-.608]],.007)
    for(let i=0;i<2;i++){
      const y=.786+.032*i
      soft.box(coal,...loc(.718,y,-.574),.01,.029,.044,.004,[.14,0,0])
      metal.box(0xf79879,...loc(.712,y,-.575),.001,.005,.008)
      metal.ring(0xff9e83,...loc(.712,y+.004,-.575),.003,.00065)
    }
    // Door pocket, padded armrest and the raised forward grip.
    pull(soft,black,[[-.816,.79,.362,.028,.018],[-.704,.733,.318,.067,.048],
      [-.465,.746,.279,.063,.059],[-.163,.729,.272,.064,.071],[.23,.739,.299,.058,.068],
      [.55,.795,.384,.035,.034]])
    pull(soft,orange,[[-.705,.755,.562,.02,.014],[-.611,.72,.557,.056,.035],
      [-.422,.704,.53,.072,.045],[-.273,.697,.511,.07,.06],[.212,.721,.544,.068,.066],
      [.51,.777,.588,.059,.059]])
    pull(soft,orange,[[-.79,.751,.731,.018,.013],[-.73,.715,.72,.026,.027],
      [-.654,.682,.684,.026,.028],[-.558,.65,.623,.024,.036],[-.438,.646,.555,.023,.051],
      [-.302,.656,.518,.028,.053],[-.13,.68,.509,.032,.042],[.02,.706,.507,.051,.041]])
    line(soft,0x923918,[[.708,.74,-.73],[.677,.709,-.654],[.646,.657,-.558],
      [.636,.601,-.438],[.646,.564,-.302],[.656,.535,-.13]],.001)
    const angle=[.14,0,0]
    soft.box(black,...loc(.712,.581,-.512),.073,.026,.223,.012,angle)
    if(s<0){
      soft.line(coal,loc(.715,.595,-.583),loc(.715,.613,-.583),.019,.019,24)
      metal.line(steel,loc(.715,.613,-.583),loc(.715,.615,-.583),.016,.016,24)
      soft.line(coal,loc(.715,.615,-.583),loc(.715,.617,-.583),.014,.014,24)
      for(const side of [-1,1])metal.box(0xea794f,...loc(.715+.009*side,.618,-.583),.004,.001,.002)
      // Three memory switches recessed just under the orange door strip.
      soft.box(black,...loc(.754,.633,-.357),.026,.039,.135,.011,angle)
      for(let i=-1;i<=1;i++){
        const z=-.357+i*.042,y=.633-i*.006
        soft.box(leather,...loc(.74,y,z),.009,.033,.04,.004,angle)
        metal.box(0xf29478,...loc(.735,y,z),.002,.003,.008)
      }
    }
    for(const x of (s<0?[.697,.728]:[.714]))for(const z of (s<0?[-.532,-.486]:[-.523])){
      const y=.597-.14*(z+.512)
      soft.box(leather,...loc(x,y,z),.028,.011,.036,.003,angle)
      metal.box(steel,...loc(x,y+.005,z+.011),.026,.003,.011,.001,angle)
      metal.box(0xee8863,...loc(x,y+.006,z),.009,.001,.002,0,angle)
    }
  }
}

export function m4Surround(kit,studio){
  shell(kit,studio)
  seats(kit.cushions??kit.soft)
  doors(kit)
}
