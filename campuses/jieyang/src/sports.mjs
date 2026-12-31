import {at} from './plan.mjs'
export function sports(api) {
  const place=(x,z,fn)=>api.frame(...at(x,z),.058,fn)
  const { group, frame, box, rod, beam, poly, path, disc, ring, tri, quad, block } = api;
  const PI = Math.PI, white = '#fff9e4', silver = '#cad4d5', steel = '#47636b';
  const cream = '#f2f1e8', blue = '#3489ce', mesh = '#35615f', gray = '#d3cfbf';
  const ends = [-1,1];
  function floor(x,z,w,d,y,color) {
    const x0=x-w/2, x1=x+w/2, z0=z-d/2, z1=z+d/2;
    quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],color);
  }
  function border(w,d,z=0,y=.36,t=.16,color=white) {
    for(const s of ends) {
      floor(0,z+s*d/2,w+t,t,y,color);
      floor(s*w/2,z,t,d-t,y,color);
    }
  }
  function arc(x,z,r,start,end,w,y,color=white,n=24) {
    const pt=(i,dr)=> {
      const a=start+(end-start)*i/n;
      return [x+(r+dr)*Math.cos(a),y,z+(r+dr)*Math.sin(a)];
    };
    for(let i=0;i<n;i++)quad(pt(i,w/2),pt(i,-w/2),pt(i+1,-w/2),pt(i+1,w/2),color);
  }
  // Low-cost two-sided cable strips for the fine wires in netting.
  function wire(a,b,offset,color) {
    const plus=p=>p.map((v,i)=>v+offset[i]);
    quad(a,b,plus(b),plus(a),color);
  }
  function net(w,top,bottom,color,steps=4) {
    const h=top-bottom;
    for(const s of ends)rod(s*w/2,.11+top/2,0,.068,top-.18,mesh,6);
    for(let i=0;i<=steps;i++) {
      const y=bottom+h*i/steps;
      wire([-w/2,y,0],[w/2,y,0],[0,.044,0],color);
    }
    for(let i=-w/2;i<w/2;i+=.39)wire([i,bottom,0],[i,top,0],[.03,0,0],color);
    box(0,top,0,w,.075,.065,white);
  }
  function fence(x,z,len,a,h=3.4) {
    frame(x,z,a,()=>{
      const n=Math.ceil(len/3.5);
      for(let i=0;i<=n;i++)box(-len/2+i*len/n,.18+h/2,0,.083,h,.083,mesh);
      for(const y of [.32,h+.17])box(0,y,0,len,.086,.08,mesh);
      for(let i=1;i<h/.43;i++)wire([-len/2,.2+i*.43,0],[len/2,.2+i*.43,0],[0,.033,0],mesh);
      for(let i=0;i<n*6;i++)wire([-len/2+i*len/(n*6),.3,0],[-len/2+i*len/(n*6),h+.16,0],[.025,0,0],mesh);
    });
  }
  function lights(x,z,h,a=0,large=false) {
    frame(x,z,a,()=>{
      rod(0,h/2,0,large?.26:.15,h,steel,8,large?.16:.085);
      box(0,.42,0,.72,.84,.72,gray);
      const n=large?6:3;
      box(0,h,0,.68*n,.15,.15,steel);
      for(let i=0;i<n;i++)for(let j=0;j<(large?2:1);j++) {
        const ax=(i-(n-1)/2)*.68;
        box(ax,h+j*.52,0,.59,.48,.28,'#505d64');
        box(ax,h+j*.52,.155,.49,.38,.055,'#fff3bb');
      }
    });
  }
  function goal(z,wide) {
    const w=wide?7.32:5.7, h=wide?2.44:2, y=.35, top=y+h;
    for(const s of ends) {
      const x=s*w/2;
      box(x,y+h/2,z,.145,h,.145,cream);
      beam([x,top,z],[x,top,z+.55],.065,cream,5);
      beam([x,top,z+.55],[x,y,z+1.9],.061,cream,5);
      beam([x,y,z],[x,y,z+1.9],.058,cream,5);
    }
    box(0,top,z,w+.14,.15,.15,white);
    box(0,y,z+1.9,w,.10,.10,silver);
    for(let i=0;i<17;i++) {
      const x=(i/16-.5)*w;
      wire([x,top,z+.55],[x,y,z+1.9],[.045,0,0],cream);
    }
    for(let i=0;i<7;i++) {
      const f=i/7;
      wire([-w/2,top-h*f,z+.55+1.35*f],[w/2,top-h*f,z+.55+1.35*f],[0,.042,0],cream);
    }
  }
  function football(w,d,wide) {
    // Cut alternating strips of turf, with a narrow apron beyond each touchline.
    const stripes=wide?16:12, step=(d+4)/stripes, y=.36, lw=wide?.27:.23;
    for(let i=0;i<stripes;i++)floor(0,(i-(stripes-1)/2)*step,w+3,step,.31,i%2?'#529a41':'#75b246');
    border(w,d,0,y,lw);
    floor(0,0,w,lw,y,white);
    disc(0,0,.28,y,white,12);
    ring(0,0,9.15,lw,y,white,64);
    for(const s of ends)frame(0,0,s<0?PI:0,()=>{
      goal(d/2,wide);
      for(const [width,depth] of [[40.32,16.5],[18.32,5.5]]) {
        const hx=width/2;
        path([[-hx,d/2],[-hx,d/2-depth],[hx,d/2-depth],[hx,d/2]],lw,y,white);
      }
      disc(0,d/2-11,.25,y,white,12);
      arc(0,d/2-11,9.15,-2.496,-.646,lw,y);
      for(const v of ends) {
        arc(v*w/2,d/2,1,v>0?PI:1.5*PI,v>0?1.5*PI:2*PI,.17,y,white,8);
        rod(v*w/2,1.16,d/2,.055,1.72,cream,5);
        tri([v*w/2,2.02,d/2],[v*w/2,1.53,d/2],[v*(w/2+.72),1.9,d/2+.16],'#f6ad39');
      }
    });
  }
  function stadiumOval(r) {
    const p=[];
    for(const s of [1,-1])for(let i=0;i<=56;i++) {
      const a=i*PI/56;
      p.push([s*r*Math.cos(a),s*(42.195+r*Math.sin(a))]);
    }
    return p;
  }
  function basketball(w=15,d=28) {
    const y=.378, t=.137, half=d/2;
    floor(0,0,w,d,.232,'#74c9ba');
    border(w,d,0,y,t);
    floor(0,0,w,t,y,white);
    disc(0,0,1.8,.29,'#308fc9',20);
    ring(0,0,1.8,t,y,white,20);
    for(const s of ends)frame(0,0,s===1?0:PI,()=>{
      const r=Math.min(6.75,w*.452), side=Math.min(r-.18,w*.45), basket=half-1.575;
      floor(0,half-2.9,4.9,5.8,.283,blue);
      path([[-2.45,half],[-2.45,half-5.8],[2.45,half-5.8],[2.45,half]],t,y,white);
      ring(0,half-5.8,1.8,t,y,white,20);
      const a=Math.acos(side/r);
      arc(0,basket,r,PI+a,2*PI-a,t,y,white,24);
      const len=1.575+Math.sqrt(r*r-side*side);
      for(const v of ends) floor(side*v,half-len/2,t,len,y,white);
      const mast='#28658b';
      rod(0,1.91,half+.86,.142,3.46,mast,7);
      beam([0,3.58,half+.86],[0,3.75,half-1.21],.131,mast);
      beam([0,2.66,half+.86],[0,3.7,half-.74],.063,mast);
      box(0,3.86,half-1.22,1.84,1.12,.09,'#dce5db');
      box(0,3.68,half-1.29,.61,.46,.08,steel);
      box(0,3.68,half-1.34,.47,.32,.042,'#dce5db');
      ring(0,basket,.27,.085,3.31,'#ee542a',12);
    });
  }
  function volleyball() {
    floor(0,0,9,18,.23,'#72c9b4');
    border(9,18,0,.31,.13);
    for(const z of [-3,0,3])floor(0,z,9,.13,.31,white);
    net(10.3,2.65,1.69,steel);
  }
  group('东区体育场 · 环形跑道与足球场')
  place(1502,275,()=>{
    block(0,0,98,181)
    floor(0,0,97,180,.15,'#80a467')
    poly(stadiumOval(47.8),.173,'#6795b4')
    poly(stadiumOval(46.4),.19,'#297ac1')
    poly(stadiumOval(36.5),.212,'#70b055')
    floor(-41.4,0,9.8,128,.223,'#297ac1')
    for(let i=0;i<=8;i++){
      const r=36.5+i*1.22,c=i%8?'#c7cddd':white,lw=i%8?.088:.15
      for(const k of ends){
        arc(0,k*42.195,r,k>0?0:PI,k>0?PI:2*PI,lw,.289,c,56)
        floor(k*r,0,lw,k<0?128:84.39,.29,c)
      }
    }
    for(const k of ends){
      for(let i=0;i<4;i++)floor(-41.4,(59-1.55*i)*k,9.82,.117,.294,white)
      for(const t of ends)lights(t*47.4,54*k,17.5,t*PI/2,true)
    }
    football(68,105,true)
    frame(-56,0,-PI/2,()=>{
      group('体育场 · 西看台')
      block(0,0,87,13)
      for(const x of [-30,0,30]){
        box(x,1.78,-3.21,27,3.6,6.14,cream)
        for(let i=0;i<11;i++){
          box(x,.25+i*.166,5.6-i*.88,27,.45+i*.332,.89,gray)
          for(let s of ends)box(x+s*6.66,.57+i*.332,5.6-i*.88,11.4,.23,.48,i%4===0?'#d1daca':'#5ca4bd')
        }
      }
      for(let i=-5;i<=5;i++){
        box(8*i,4.5,-4,.6,9,.72,cream)
        beam([8*i,6,-4],[8*i,9.8,2.8],.21,silver,6)
      }
      box(0,9.54,-.58,87,.52,10.1,cream)
      box(0,9.53,4.49,87,.38,.05,steel)
    })
  })
  group('球场 · 西区与东区')
  for(const [u,v,n,m,xstep,zstep,kind] of [
    [319,83,5,1,20.4,32.8,basketball],[307,127,6,1,17.28,24,volleyball],
    // Keep the fences and light posts inside the east perimeter road.
    [1607,241,2,4,19.3,32,basketball],[1632,358,4,1,19,33,basketball],
    [1629,403,5,1,15.4,24,volleyball]
  ])place(u,v,()=>{
    const w=n*xstep,d=m*zstep
    block(0,0,w,d)
    floor(0,0,w,d,.175,kind===basketball?'#2479bf':'#3277bc')
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      frame((i-(n-1)/2)*xstep,(j-(m-1)/2)*zstep,0,kind)
    for(const k of ends){
      fence(0,d*k/2,w,0,2.75)
      for(let i=0;i<=n;i+=2)lights((i-n/2)*xstep,k*(d/2+.54),7,k>0?PI:0)
    }
  })
}
