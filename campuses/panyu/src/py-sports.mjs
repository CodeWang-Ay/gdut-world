export function sports(api,place) {
  const { group, frame, box, rod, beam, poly, path, disc, ring, tri, quad, block } = api;
  const PI = Math.PI, white = '#fff9e4', silver = '#cad4d5', steel = '#47636b';
  const cream = '#f2f1e8', red = '#338ac6', mesh = '#35615f', gray = '#d3cfbf';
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
      p.push([s*r*Math.cos(a),s*(24.4+r*Math.sin(a))]);
    }
    return p;
  }
  function basketball(w=15,d=28) {
    const y=.378, t=.137, half=d/2;
    floor(0,0,w,d,.232,'#227fb9');
    border(w,d,0,y,t);
    floor(0,0,w,t,y,white);
    disc(0,0,1.8,.29,'#308fc9',20);
    ring(0,0,1.8,t,y,white,20);
    for(const s of ends)frame(0,0,s===1?0:PI,()=>{
      const r=Math.min(6.75,w*.452), side=Math.min(r-.18,w*.45), basket=half-1.575;
      floor(0,half-2.9,4.9,5.8,.283,red);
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
    floor(0,0,9,18,.23,'#337b9c');
    border(9,18,0,.31,.13);
    for(const z of [-3,0,3])floor(0,z,9,.13,.31,white);
    net(10.3,2.65,1.69,steel);
  }
  function tennis() {
    floor(0,0,10.97,23.77,.239,'#519665');
    border(10.97,23.77,0,.323,.16);
    border(8.23,12.8,0,.323,.14);
    for(const s of ends)floor(4.115*s,0,.14,23.77,.323,white);
    floor(0,0,.14,12.8,.323,white);
    net(12.8,1.25,.32,'#405d5e');
  }
  group('田径场 · 六道跑道与足球场')
  place(448,670,-.036,()=>{
    block(0,0,84.7,129)
    floor(0,0,84.6,129,.154,'#3ba88d')
    poly(stadiumOval(38.2),.212,'#be3542')
    floor(-34.2,0,7.84,116,.223,'#bf3541')
    for(let i=0;i<=6;i++){
      const r=30.54+i*1.22,c=i===0||i===6?white:'#ebb8a8',lw=i%6?.098:.162
      for(const k of ends){
        arc(0,k*24.4,r,k>0?0:PI,k>0?PI:2*PI,lw,.289,c,56)
        floor(k*r,0,lw,k<0?116:48.8,.29,c)
      }
    }
    for(const k of ends){
      for(let i=0;i<3;i++)floor(-34.18,(55-1.55*i)*k,7.41,.117,.294,white)
      lights(-40.61,43*k,11.55,k*PI/2)
      lights(40.61,43*k,11.55,-k*PI/2)
    }
    football(50,68,false)
    // Low concrete tribune on the east straight, with a covered raised deck.
    frame(44.49,2,PI/2,()=>{
      block(0,0,25,9.11)
      box(0,1.24,-.98,24.41,2.482,6.78,cream)
      for(let i=0;i<4;i++)box(0,.27+i*.275,4.661-i*.618,24.43,.496+i*.538,.636,gray)
      for(const x of [-11.9,-6,0,6,11.9])for(const z of [-4,1.45])box(x,4.25,z,.33,4.16,.397,cream)
      box(0,5.593,-4.17,24.275,1.33,.328,'#edf5f4')
      box(0,6.41,-.81,25.76,.32,9.58,cream)
      api.label(0,5.596,-3.955,7.53,.91,'广东工业大学','#edf5f4','#307882')
      for(let j=-9;j<=9;j++)box(j*1.125,2.85,-1.8,.905,.61,.711,'#6896b1')
    })
  })
  group('球场 · 篮球')
  for(const [u,v,a,n] of [[426,496,-.136,3],[635,740,.096,2]]){
    place(u,v,a,()=>{
      const w=n*19.73
      block(0,0,w,32)
      floor(0,0,w,32,.183,'#60b497')
      for(let j=0;j<n;j++)frame(19.73*(j-(n-1)/2),0,0,()=>basketball())
      for(let j=0;j<=n;j++)for(const k of ends)lights((j-n/2)*19.73,8*k,6.5,PI/2)
    })
  }
  group('球场 · 排球')
  place(554,575,.052,()=>{
    block(0,0,11.5,41)
    floor(0,0,11.5,41,.18,'#56886e')
    for(const k of ends)frame(0,k*10.15,0,volleyball)
  })
  group('球场 · 羽毛球')
  place(657,665,.16,()=>{
    block(0,0,60,32)
    floor(0,0,60,32,.179,'#b8605a')
    for(let i=-3;i<=3;i++)for(const k of ends)frame(i*8.297,k*7.867,0,()=>{
      floor(0,0,6.1,13.4,.231,'#538963')
      border(6.1,13.4,0,.32,.088)
      for(const side of ends){
        floor(side*2.59,0,.07,13.4,.316,white)
        floor(0,side*1.98,6.1,.07,.317,white)
        floor(0,side*5.94,6.1,.07,.317,white)
        floor(0,side*4.34,.07,4.72,.317,white)
      }
      net(6.38,1.775,.985,steel,3)
    })
  })
  group('球场 · 网球与活动区')
  place(753,312,-.716,()=>{
    block(0,0,43.58,29)
    floor(0,0,43.58,29,.188,'#cc6057')
    for(const k of ends){
      frame(3.966+8.63*k,0,0,tennis)
      fence(21.58*k,0,28.66,PI/2,3.44)
      fence(0,14.31*k,43.33,0,3.44)
      lights(19.38*k,9.74*k,7.316,PI/2*k)
    }
    floor(-17.29,0,7.86,28,.21,'#aa687b')
    for(const z of [-8,-3,2,7]){
      box(-17.35,.515,z,.343,1.011,.303,steel)
      box(-17.35,.846,z,1.525,.068,2.74,'#34769e')
      box(-17.35,.94,z,1.57,.174,.027,white)
    }
  })
}
