// At street level, the name is on the low stone tablet to the left of
// the rounded guardroom. The arch further along the avenue is a separate site.
import {name,small,fence,bush} from './gate-detail.mjs'
const metal='#bdbcb5',tile='#dfcaa8',mortar='#bba98f',alloy='#a9a8a2'

function nameGarden(api){
  const {box,rod,block,beam,quad}=api
  block(-12.72,.32,8.71,4.09)
  box(-12.66,.212,.4,8.7,.298,3.41,'#bdae93')
  box(-12.66,.359,.4,8.5,.065,3.19,'#5d712f')
  // Rails on the sports-ground side. The poles rise behind the tablet.
  for(let i=0;i<=31;i++)box(-17+i*.26,1.484,-1.017,.045,2.76,.044,'#537d89')
  for(const y of [.42,2.697])box(-12.91,y,-1.017,8.24,.085,.086,'#72909e')
  for(let j=-2;j<=2;j++){
    const x=-12.72+j*1.846,h=j===0?12.32:11.61
    rod(x,h/2,-.455,.082,h,'#d6d3c9',16,.043)
    rod(x,h,-.455,.113,.088,'#b6b29f',14,.074)
    rod(x,h+.077,-.455,.073,.082,'#e1daba',14,.036)
    rod(x,.585,-.455,.141,.38,'#807e76')
    beam([x+.046,1.48,-.455],[x+.046,h,-.455],.006,'#e6dfce',5)
  }
  // A partly furled red flag is visible on the penultimate pole in December 2022.
  const cloth=(u,v)=>[-10.874-u*(.492+.084*Math.sin(9*u+4*v)),
    6.38-.75*v-u*(.54+.082*Math.cos(6*u)), -.408+.091*Math.sin(10*u+4*v)*u]
  for(let i=0;i<21;i++)for(let j=0;j<10;j++)
    quad(cloth(i/21,j/10),cloth((i+1)/21,j/10),cloth((i+1)/21,(j+1)/10),cloth(i/21,(j+1)/10),'#cc3535')
  // Polished black facing, two courses and five panels.
  box(-12.72,1.32,.632,6.81,2.173,.645,'#202122')
  box(-12.72,2.44,.64,6.85,.068,.699,'#434140')
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)
    box(-12.72+(i-2)*1.362,.787+1.08*j,.968,1.351,1.066,.049,(i+j)%2?'#343334':'#393739')
  name(api,-12.72,1.831,.997,.806,true)
  small(api,-12.72,1.038,1.011,'番禺校区',.504,'#f6cf75')
  for(let i=0;i<24;i++)bush(api,-16.59+i*.343,.477+.027*Math.sin(i),1.711,.299,.284)
  for(const x of [-16.676,-8.821])for(let j=0;j<6;j++)
    bush(api,x,.576,.03+j*.3,.366,.374)
}

// Cream square ceramic tiles with recessed bed joints.
function wall(api,x,z,angle,w,h,d){
  const {box,frame,block}=api
  frame(x,z,angle,()=>{
    block(0,0,w,d)
    box(0,h/2,0,w,h,d,tile)
    box(0,h+.037,0,w+.063,.074,d+.061,'#f0dbbc')
    const n=Math.round(w/.159)
    for(let i=1;i<n;i++)box(-w/2+i*w/n,h/2,d/2+.003,.008,h,.008,mortar)
    for(let y=.25;y<h;y+=.156)box(0,y,d/2+.006,w,.008,.009,mortar)
  })
}

function booth(api){
  const {box,rod,block,frame,beam,label}=api
  const x=-6.441,z=-.708
  wall(api,-7.501,-1.87,0,2.924,3.731,4.749)
  block(x,z,3.98,4)
  rod(x,1.348,z,1.98,2.62,'#5f665f',64)
  rod(x,.652,z,1.988,1.19,'#898b86',64)
  rod(x,1.164,z,2.094,.142,'#c3c4bc',64)
  rod(x,2.894,z,1.98,.668,'#495555',64)
  rod(x,3.632,z,2.035,1.275,'#706f6a',64)
  rod(x,4.29,z,2.074,.06,'#dad5c7',64)
  for(let j=0;j<24;j++){
    const a=Math.PI*j/12
    frame(x+1.981*Math.sin(a),z+1.981*Math.cos(a),-a,()=>{
      for(let k=0;k<2;k++)box(0,3.229+.685*k,.067,.532,k?.728:.611,.031,
        ['#c8c6bc','#b7b5ad','#bdbcb4'][j%3])
      box(0,.707,.01,.516,.83,.033,alloy)
      if(j>14&&j<22){
        box(0,1.911,.018,.52,1.51,.073,alloy)
        return
      }
      box(0,1.926,.022,.485,1.375,.061,j%3?'#284049':'#405353')
      box(-.255,1.936,.058,.034,1.418,.087,'#bcbeb5')
      box(0,2.482,.062,.506,.037,.065,'#c6c7ba')
      box(0,2.688,.237,.637,.042,.631,'#476763')
      box(-.255,2.759,.256,.062,.094,.646,'#c4c5ba')
      if(j===0||j===1)for(let i=-3;i<=3;i++)box(i*.065,2.193,.077,.019,.551+.108*Math.sin(i*5),.023,'#d4cec1')
    })
  }
  // Service counter on the lane side and a freestanding notice board.
  box(-4.346,1.16,-.7,.61,.092,1.691,'#d5d1ba')
  frame(-7.928,1.96,-.287,()=>{
    box(0,.87,0,.672,1.005,.057,'#25527b')
    label(0,1.236,.034,.597,.167,'入校须知','#25527b','#f0ebe0')
    for(let k=0;k<6;k++)box(-.029,.999-k*.089,.031,k%3?.482:.385,.015,.012,'#dce3cd')
    for(const s of [-1,1]){
      beam([s*.326,.145,.045],[s*.326,1.408,-.085],.024,metal)
      beam([s*.326,1.35,-.087],[s*.326,.119,-.533],.025,metal)
      box(s*.326,.164,-.252,.088,.07,.714,metal)
    }
  })
}

function eastPier(api){
  const {box,block,label,rod,beam}=api
  wall(api,8.87,-1.44,0,6.36,3.627,3.294)
  wall(api,4.841,-2.116,0,.652,3.602,2.656)
  box(5.324,2.501,-1.302,1.44,2.113,.428,'#665b48')
  box(5.324,2.501,-1.065,1.462,1.74,.102,tile)
  box(5.476,3.276,-.778,.774,.524,1.159,tile)
  box(6.203,1.944,.216,.383,3.047,.064,'#645b50')
  for(let j=0;j<4;j++){
    const x=6.993+j*.944
    box(x,1.831,.247,.54,.551,.06,'#f5e1c7')
    box(x,1.831,.292,.393,.417,.072,'#9e8f75')
    box(x,1.831,.337,.294,.303,.026,'#b9ac91')
  }
  block(8.839,.869,5.961,1.16)
  box(8.839,.345,.904,6.08,.446,1.113,'#beac91')
  for(let i=0;i<16;i++)bush(api,6.007+i*.375,.726,.859,.429,.428)
  // Speed sign on the pedestrian side of the entrance.
  rod(4.115,1.35,-1.64,.045,2.52,metal)
  beam([4.115,2.50,-1.69],[4.115,2.50,-1.58],.343,'#b42d25',24)
  beam([4.115,2.50,-1.57],[4.115,2.50,-1.535],.285,'#faf3e5',24)
  label(4.115,2.5,-1.523,.4,.343,'15','#faf3e5','#252728')
}

export function gate(api){
  const {box,rod,prism}=api
  api.group('市广路正门 · 题名石与旗杆')
  nameGarden(api)
  api.group('市广路正门 · 弧形门卫与东墙')
  booth(api)
  eastPier(api)
  api.group('市广路正门 · 前场和伸缩门')
  prism([[-17,0],[-5,0],[-5.091,2.68],[-5.713,3.66],[-7.123,4.496],[-17,4.496]],.089,.21,'#a57561')
  for(let x=-16.88;x< -7.16;x+=.46)box(x,.214,3.163,.011,.007,2.615,'#8c5946')
  for(let z=1.985;z<4.495;z+=.245)box(-12.037,.218,z,9.92,.006,.011,'#8b5c4c')
  fence(api,1.206,4.472,-.733)
  for(const z of [-.944,-.524])box(0,.124,z,9.018,.012,.042,'#585953')
  for(const [x,z] of [[-5.132,1.446],[-5.214,2.632],[-5.934,3.619],[-7.122,4.21]]){
    rod(x,.625,z,.118,.84,'#c1bdb2',14)
    for(const y of [.863,.946])rod(x,y,z,.119,.017,'#777771',14)
  }
}
