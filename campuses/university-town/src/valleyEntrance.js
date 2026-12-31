import * as T from 'three'
import {paint,grain,randomSource,stone} from './materials.js'
import {palms} from './palms.js'
import {valleyRoofHeight} from './valleyPlan.js'

const axis=1127,centre=635.6,radius=4.35
export const valleyStone={x:axis,y:1.2,z:centre}
// Mirror the waypoints so a walker on either side can resume on that side.
export const valleyStop=[axis,642.1]
export const valleyStoneBack={area:'campus',x:axis,z:628.55,ground:0,yaw:Math.PI,pitch:-.16,label:'工大创谷 · 题名石背面'}
export function valleyWalk(side=1){
  return [[axis,451],[axis,629.4],[axis+side*3.8,631],[axis+side*5.6,634.3],
    [axis+side*5.6,637.5],[axis+side*3.9,640.3],valleyStop]
}

// The front elevation is drawn in the coordinates of the straight-on photo.
// Keep the calligraphic outline independent of installed Chinese fonts.
const inscription=[
  'M559 624 Q566 627 590 622 Q595 620 601 628 Q604 635 593 632 L582 633 Q586 636 583 642 L581 660 Q594 660 604 657 Q611 656 618 665 Q620 670 613 669 Q576 663 546 674 Q538 674 537 666 L572 661 L573 634 Q562 638 559 634Z',
  'M680 607 Q687 603 693 612 L687 636 L707 630 Q714 628 720 635 Q722 640 712 639 L685 645 L682 652 Q704 677 726 681 Q713 689 702 684 Q696 682 679 660 Q668 681 633 683 Q660 674 671 651 L652 658 Q645 658 645 649 Q656 650 675 642Z',
  'M766 610 Q777 611 770 622 Q786 626 790 638 Q790 646 782 640 L767 626 Q756 641 735 654 Q757 631 766 610Z M756 644 L764 643 L777 636 Q787 637 784 645 L781 656 Q778 665 769 652 L775 652 L777 644 L765 649 L766 669 Q772 678 782 667 L783 660 Q797 679 779 681 Q754 682 756 662Z M791 625 Q802 624 798 635 L796 657 Q788 659 791 625Z M805 606 Q816 603 815 615 L814 673 Q813 692 792 669 L804 671Z',
  'M861 616 Q868 616 870 625 L838 639 Q851 629 861 616Z M880 617 Q900 621 900 633 Q899 639 891 633Z M867 632 Q877 630 877 638 Q894 650 921 658 Q914 664 901 661 L873 643 Q852 665 830 668 Q857 649 867 632Z M854 661 L864 661 L881 656 Q892 656 890 663 L885 673 L889 680 L865 682 L861 685 Q857 682 854 661Z M865 666 L866 676 L878 674 L880 663Z'
]
function sandstone(c,w,h){
  const rnd=randomSource(670)
  const base=c.createLinearGradient(0,0,90,h)
  base.addColorStop(0,'#e5b56c');base.addColorStop(.48,'#ca9041')
  base.addColorStop(.86,'#b77732');base.addColorStop(1,'#885026')
  c.fillStyle=base;c.fillRect(0,0,w,h)
  for(let i=0;i<3600;i++){
    const x=rnd()*w,y=rnd()*h,len=4+rnd()**4*210
    c.beginPath();c.moveTo(x,y)
    let v=y
    for(let j=1;j<=10;j++){
      v+=(rnd()-.57)*Math.sqrt(len)*.65
      c.lineTo(x+j*len/10,v)
    }
    c.strokeStyle=i%3?'#ffdd9729':'#63300e2d'
    c.lineWidth=.5+rnd()**4*9;c.stroke()
  }
  grain(c,w,h,rnd,31)
  c.scale(2,2);c.translate(-456,-526)
  for(const d of inscription){
    const glyph=new Path2D(d)
    c.save();c.translate(0,1.4);c.strokeStyle='#ffce8d';c.lineWidth=1.5;c.stroke(glyph);c.restore()
    c.strokeStyle='#812322';c.lineWidth=1.3;c.stroke(glyph)
    c.fillStyle='#c51d32';c.fill(glyph,'evenodd')
  }
}
function marker(group){
  const rim=[[497,778],[492,735],[474,709],[468,685],[467,657],[475,624],[487,606],
    [508,588],[547,571],[585,564],[633,559],[736,552],[775,546],[840,541],
    [891,547],[929,562],[950,581],[967,610],[980,639],[1003,669],[1016,705],
    [1018,730],[1013,754],[986,770],[938,777]]
  const shape=new T.Shape(rim.map(([x,y])=>new T.Vector2((x-742)/120,(778-y)/120)))
  const g=new T.ExtrudeGeometry(shape,{depth:1.04,bevelThickness:.17,bevelSize:.067,bevelSegments:3})
  const {position,uv,normal}=g.attributes
  // Matching points just inside the stone in the north-facing photograph.
  // World +X is left in this view. Keep the original brushwork and fissure
  // together on the reverse cap, clear of the grass and trees at its edges.
  const reverse=[[689,272],[691,251],[701,237],[706,220],[708,200],[701,180],
    [693,165],[680,150],[654,136],[626,133],[590,132],[520,127],[493,124],
    [449,122],[420,132],[394,148],[378,159],[361,177],[346,198],[333,216],
    [325,231],[325,249],[329,261],[349,265],[384,271]]
  const rear=[],other=[],tint=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const face=normal.getZ(i)>.99
    uv.setXY(i,(x*120+286)/576,face?(y*120+12)/264:.76+z*.16)
    const onBack=normal.getZ(i)<-.01
    if(onBack){
      // Carry the photograph around the bevel using its nearest rim
      // sample. Fold inwards at the edge to avoid sampling the background.
      let j=0,best=Infinity
      for(const [k,[u,v]] of rim.entries()){
        const dist=(x*120+742-u)**2+(778-y*120-v)**2
        if(dist<best){j=k;best=dist}
      }
      const [u,v]=reverse[j]
      const t=(z+.17)*.42
      uv.setXY(i,(u+(518-u)*t)/923,1-(v+(205-v)*t)/437)
    }
    if(onBack)rear.push(i)
    else other.push(i)
    const shade=onBack?.76-.24*normal.getZ(i):.75+.23*normal.getZ(i)+.21*normal.getY(i)+.056*Math.sin(x*13+y*8)
    tint.push(shade,shade,shade)
    position.setZ(i,z+.043*Math.sin(3*x+y*4)+.055*Math.cos(x*5-y*2))
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  g.setIndex([...other,...rear])
  g.clearGroups()
  g.addGroup(0,other.length,0)
  g.addGroup(other.length,rear.length,1)
  g.computeVertexNormals()
  const map=typeof document==='undefined'?null:paint(1152,528,sandstone)
  const front=new T.MeshBasicMaterial({map,color:map?0xffffff:0xc48842,vertexColors:true})
  const back=new T.MeshBasicMaterial({color:0x987249,vertexColors:true})
  back.name='工大创谷 · 题名石背面'
  if(typeof document!=='undefined'){
    const url=new URL('./valley-stone-back.png',import.meta.url)
    new T.TextureLoader().load(url.href,texture=>{
      texture.colorSpace=T.SRGBColorSpace
      texture.anisotropy=8
      back.map=texture;back.color.set(0xffffff);back.needsUpdate=true
    })
  }
  const mesh=new T.Mesh(g,[front,back])
  mesh.name='工大创谷 · 题名石'
  mesh.position.set(axis,.15,centre-.87);mesh.castShadow=true;group.add(mesh)
  return mesh
}

function island(k){
  const {box,ell,shadow}=k
  const rock=marker(k.group)
  // The two floodlights share an additive stone pass and lawn light map.
  // This avoids adding dynamic spotlights to every campus material.
  const lights=new T.Group()
  lights.name='工大创谷 · 题名石夜灯';lights.visible=false
  lights.userData.skipFlightCollision=true
  k.group.add(lights)
  const lit=new T.Mesh(rock.geometry,[new T.MeshBasicMaterial({
    map:rock.material[0].map,vertexColors:true,color:0xffdbab,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending,opacity:.53
  }),new T.MeshBasicMaterial({visible:false})])
  lit.position.copy(rock.position);lights.add(lit)
  const lightMap=typeof document==='undefined'?null:paint(384,384,c=>{
    for(const s of [-1,1]){
      c.save();c.translate(192+s*133,282);c.rotate(-s*.62)
      const g=c.createRadialGradient(0,0,0,0,0,164)
      g.addColorStop(0,'#ffe3a399');g.addColorStop(.53,'#ffbf7555');g.addColorStop(1,'#ffc99400')
      c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(-105,-172);c.lineTo(105,-172);c.fill()
      c.restore()
    }
  })
  const pools=new T.Mesh(new T.PlaneGeometry(2*radius,2*radius).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:lightMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  pools.position.set(axis,.133,centre);lights.add(pools)
  const grass=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
    const rnd=randomSource(702)
    c.fillStyle='#739343';c.fillRect(0,0,w,h)
    for(let i=0;i<4000;i++){
      c.beginPath();c.arc(rnd()*w,rnd()*h,2+rnd()*13,0,Math.PI*2)
      c.fillStyle=i%2?'#c9c96217':'#31552015';c.fill()
    }
    grain(c,w,h,rnd,56)
  })
  const lawn=new T.Mesh(new T.CircleGeometry(radius,96).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map:grass,color:grass?0xffffff:0x759442}))
  lawn.name='工大创谷 · 正门花坛';lawn.position.set(axis,.119,centre)
  lawn.receiveShadow=true;k.group.add(lawn)
  k.column(0x856246,axis,.08,centre,8.67,.07,8.67)
  for(let i=0;i<182;i++){
    const a=i*2*Math.PI/182
    // Tilt the header bricks along the tangent, leaving one tooth exposed.
    const q=new T.Quaternion().setFromEuler(new T.Euler(0,a,.78,'YXZ'))
    box(i%3?0x89513a:0xa6684d,axis+radius*Math.sin(a),.102,centre+radius*Math.cos(a),.15,.132,.093,q)
  }
  const rnd=randomSource(152)
  shadow(axis,.126,centre,7.4,3.44)
  for(let i=0;i<63;i++){
    const x=axis+(i-31)*.088,z=centre+.51+rnd()*.24-.25*((i-31)/31)**4
    const h=.16+rnd()*.12
    ell(i%2?0x386632:0x568137,x,.15+h*.4,z,.36,h,.4)
    for(let j=0;j<3;j++){
      ell(j===1?0x709446:0x3f752c,x+.11*Math.sin(i+j),.23+h*.36,z+j*.08,.22,.071,.105,i+j,.34)
    }
    if(rnd()<.75)ell(i%3?0xe38486:0xffbcac,x,.17+h*.79,z+.08,.082,.063,.087)
  }
  ell(0xc7a47f,axis-2.79,.218,centre+1.12,1.04,.58,.66,.27)
  ell(0xa17b5d,axis-1.84,.177,centre+1.51,.92,.38,.56,-.25)
  // Lower stone and a band of leafy ground cover along the north face.
  ell(0x806444,axis-2.49,.23,centre-.65,.77,.48,.73,.21)
  shadow(axis,.128,centre-1.04,6.6,1.55)
  for(let i=-30;i<=30;i++){
    const x=axis+i*.092,z=centre-1.22+.36*(i/30)**4+rnd()*.11
    const h=.15+rnd()*.15
    ell(i%2?0x385326:0x4c682a,x,.118+h*.46,z,.36,h,.43)
    for(let j=0;j<7;j++){
      const a=rnd()*Math.PI*2
      ell([0x89a044,0x577526,0x698638,0xa1ad52][j%4],x+.12*Math.sin(a),
        .119+h*(.6+rnd()*.34),z+.17*Math.cos(a),.066,.041,.137,a,.55+rnd()*.7)
    }
  }
  for(const s of [-1,1]){
    const x=axis+s*3.01,z=centre+2.05
    box(0x252b29,x,.204,z,.255,.17,.12,s*.65)
    box(0x30342e,x,.295,z,.33,.21,.11,s*.65,.64)
    box(0xe7dabe,x-s*.03,.335,z-.043,.28,.144,.018,s*.65,.64)
    shadow(x,.129,z,.79,.58)
  }
}

function lettering(k,title,x,y,z,width,height,draw){
  const map=typeof document==='undefined'?null:paint(1536,192,draw)
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  mesh.name='工大创谷 · '+title
  mesh.position.set(x,y,z);k.group.add(mesh)
}
function motto(c){
  c.fillStyle='#f15b22';c.shadowColor='#67321e';c.shadowOffsetY=5;c.shadowOffsetX=2;c.shadowBlur=2
  for(const s of [-1,1]){
    c.save();c.translate(s<0?16:1520,10);c.scale(s<0?1:-1,1)
    c.fill(new Path2D('M0 12 C56 71 201 -23 244 97 Q253 136 282 149 C182 163 268 42 85 68 Q21 75 0 12Z M36 76 C109 102 163 43 214 114 C155 81 98 149 36 76Z M99 122 Q159 95 210 124 Q163 143 99 122Z'))
    c.restore()
  }
  c.textBaseline='middle';c.textAlign='center'
  c.font='italic bold 157px STKaiti,"Kaiti SC",KaiTi,serif'
  c.fillText('梦',365,100)
  c.font='italic bold 123px STKaiti,"Kaiti SC",KaiTi,serif';c.fillText('想',495,104)
  c.font='italic 900 94px "PingFang SC","Microsoft YaHei",sans-serif'
  for(const [i,ch] of [...'启航的地方'].entries())c.fillText(ch,652+i*132,101)
  c.fillRect(447,164,775,6)
}
const teal=0x467870,rail=0x31555a,cream=0xe9dbbf
function balustrade(k,x,y,z,width){
  const posts=Math.ceil(width/2.3)
  for(let i=0;i<=posts;i++)k.box(rail,x+width*(i/posts-.5),y+.51,z,.055,1.02,.055)
  for(let j=0;j<4;j++)k.box(rail,x,y+.19+.27*j,z,width,.062,.07)
}
function stairs(k,s){
  const x=axis+s*6.58
  const {box,line,solid}=k
  // Two broad flights up to the academy terrace, with a half landing.
  for(let i=0;i<20;i++){
    const z=627.625-i*.3-(i>=10?1.2:0),h=.17*(i+1)
    box(0xc4bbaa,x,h/2,z,2.3,h,.3)
    box(0xe6dbbf,x,h-.024,z+.128,2.29,.048,.044)
  }
  box(0xb6ab99,x,.85,624.175,2.3,1.7,1.2)
  solid(x,624.175,2.69,7.24)
  for(const side of [-1,1]){
    const u=x+side*1.204
    for(const [a,b,y,h] of [[627.775,624.775,.08,1.7],[624.775,623.575,1.7,1.7],[623.575,620.575,1.7,3.4]]){
      const angle=Math.atan2(h-y,a-b)
      box(teal,u,(y+h)/2-.14,(a+b)/2,.17,.7,Math.hypot(a-b,h-y),0,angle)
      for(const r of [.28,.53,.78,1.03])line(rail,[u,y+r,a],[u,h+r,b],.034)
      for(const f of [0,.5,1])box(rail,u,y+(h-y)*f+.52,a+(b-a)*f,.073,1.06,.073)
    }
  }
  box(0xbeb7a3,axis+s*5.82,3.24,618.6,4.38,.32,4)
  balustrade(k,axis+s*4.52,3.4,620.53,1.75)
  box(0x3b6b65,axis+s*4.52,3.15,620.57,1.75,.44,.12)
}
function portico(k){
  const {box,out,column,solid}=k
  const roof=valleyRoofHeight
  // Clear double-height opening and three skylights above the front bridge.
  for(const s of [-1,1]){
    for(const offset of [3.8,9.06,13.85]){
      const x=axis+s*offset
      for(const z of [617,622,627.62]){
        column(cream,x,roof/2,z,.74,roof,.74)
        for(let y=.16;y<roof;y+=4)column(0xd5c6ac,x,y,z,.756,.034,.756)
        solid(x,z,.76,.76)
      }
      out(cream,x,roof-.24,622,offset===3.8?4.4:2.28,.48,16)
      for(const d of [-1,1])box(0x968b75,x+d*(offset===3.8?2:.99),roof-.55,622,.23,.4,15)
    }
    for(let y=4;y<roof;y+=4){
      const x=axis+s*13.86
      out(cream,x,y-.19,622,2.28,.38,15.8)
      box(teal,axis+s*12.76,y-.23,622,.19,.51,15.8)
      for(let i=0;i<4;i++)box(rail,axis+s*12.8,y+.19+i*.27,622,.08,.062,15.8)
      for(let i=0;i<=6;i++)box(rail,axis+s*12.8,y+.5,614.2+i*2.6,.065,1,.065)
    }
    stairs(k,s)
  }
  for(const z of [614.9,629.1]){
    out(cream,axis,roof-.31,z,30,.6,1.8)
    box(teal,axis,roof-.38,z+(z>622?.86:-.86),30,.68,.14)
    balustrade(k,axis,roof,z,30)
  }
  // A second open gallery frames the sky above the orange lettering.
  out(cream,axis,12.15,615.55,26,.46,2.92)
  box(teal,axis,12.1,617.04,26,.52,.135)
  balustrade(k,axis,12.4,617,26)
  out(0xddd2bc,axis,5.79,622.1,25.58,.4,12.4)
  for(const z of [615.89,628.34]){
    box(teal,axis,5.64,z,25.6,.76,.19)
    balustrade(k,axis,6.01,z,25.6)
  }
  for(let i=0;i<8;i++){
    const z=616.12+i*1.49
    box(0xb3a48c,axis,5.46,z,25.51,.28,.24)
    for(let n=-6;n<=6;n++)box(0xfff9df,axis+n*1.89,5.56,z+.78,.067,.05,.83)
  }
  for(const dx of [-9.06,-3.8,3.8,9.06])box(0xc5b69c,axis+dx,5.35,622.08,.49,.55,12.32)
  lettering(k,'梦想启航的地方',axis,5.79,628.47,9.65,1.23,motto)

  // Keep the pedestrian axis open under the landing.
  out(0xaba597,axis,3.235,618.6,7.31,.33,4)
  box(0x79756c,axis,3.93,620.63,7.3,1.37,.16)
  box(0xd3d0c0,axis,3.25,620.73,7.3,.075,.08)
  lettering(k,'创新创业学院',axis,3.96,620.74,4.72,.89,c=>{
    c.strokeStyle='#d9d7d0';c.lineWidth=6
    for(const r of [87,76,53]){c.beginPath();c.arc(101,96,r,0,2*Math.PI);c.stroke()}
    c.fillStyle='#dedbd4';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 65px STKaiti,KaiTi,serif';c.fillText('工',101,99)
    c.font='900 149px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillStyle='#ff762e';c.shadowColor='#492313';c.shadowOffsetY=6
    for(const [i,ch] of [...'创新创业学院'].entries())c.fillText(ch,320+i*210,96)
  })
  // Rear tablets are partially obscured in the reference.
  const titles=['国家级众创空间','全国高校实践育人创新创业基地','全国创新创业典型经验高校','全国深化创新创业教育改革示范高校','全国创业孵化示范基地','全国大学生创业示范园']
  for(const [i,dx] of [-9.06,-3.8,-3.8,3.8,3.8,9.06].entries()){
    const x=axis+dx,z=(i===2||i===3?622:627.62)+.392
    box(0x94794e,x,2.32,z,.31,1.81,.044)
    const text=titles[i]
    const map=typeof document==='undefined'?null:paint(96,576,(c,w,h)=>{
      c.fillStyle='#ac9363';c.fillRect(0,0,w,h)
      c.fillStyle='#302718';c.font='bold '+Math.min(48,535/text.length)+'px serif'
      c.textAlign='center';c.textBaseline='middle'
      for(const [j,ch] of [...text].entries())c.fillText(ch,48,20+(j+.5)*536/text.length)
    })
    const plaque=new T.Mesh(new T.PlaneGeometry(.29,1.79),new T.MeshBasicMaterial({map}))
    plaque.position.set(x,2.32,z+.024);k.group.add(plaque)
  }
}
export function valleyEntrance(k){
  const tiles=typeof document==='undefined'?null:stone('#dbd7c9',16,.12)
  tiles?.repeat.set(7,5)
  const floor=new T.Mesh(new T.PlaneGeometry(31.36,22.4).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:tiles}))
  floor.name='工大创谷 · 正门方砖广场';floor.position.set(axis,.057,631.3)
  floor.receiveShadow=true;k.group.add(floor)
  portico(k);island(k)
  const sides=[[1116.8,634.5,.79],[1118.45,633.2,.58],[1137.2,634.5,.77]]
  palms(k.group,'工大创谷 · 正门棕榈',sides)
  for(const [x,z] of sides){
    k.cyl(0x827259,x,.127,z,1.86,.14,1.86)
    k.cyl(0x647b3c,x,.209,z,1.69,.04,1.69)
    k.solid(x,z,1.7,1.7)
  }
  return (x,z,r)=>Math.hypot(x-axis,z-centre)<radius+r
}
