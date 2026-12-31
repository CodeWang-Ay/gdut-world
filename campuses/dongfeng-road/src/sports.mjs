export function sports(api) {
  const { group, frame, box, rod, beam, poly, path, disc, ring, tri, quad, block } = api;
  const PI = Math.PI, white = '#fff9e4', silver = '#cad4d5', steel = '#47636b';
  const cream = '#f2f1e8', red = '#ca614c', mesh = '#35615f', gray = '#d3cfbf';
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
    const w=wide?7.32:5, h=wide?2.44:2, y=.35, top=y+h;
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
    const stripes=wide?16:14, step=(d+4)/stripes, y=.36, lw=wide?.27:.23;
    for(let i=0;i<stripes;i++)floor(0,(i-(stripes-1)/2)*step,w+3,step,.31,i%2?'#64a84e':'#77b858');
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
  function track() {
    // 84.39 m straights, r=36.50 m at the inside curb of lane one.
    block(0,0,97,180);
    poly(stadiumOval(47.25),.18,'#d1c5ac');
    poly(stadiumOval(46.73),.221,'#d45641');
    poly(stadiumOval(36.38),.266,'#6da752');
    // Extend the straight lanes beside the stand to the sprint start.
    floor(-41.6,0,9.95,132,.222,'#d45641');
    for(let i=0;i<=8;i++) {
      const r=36.5+1.22*i, c=i===0||i===8?'#fff7de':'#f9cfac';
      const width=i===0||i===8?.23:.13;
      for(const s of ends) {
        arc(0,s*42.195,r,s>0?0:PI,s>0?PI:2*PI,width,.314,c,56);
        floor(s*r,0,width,s<0?132:84.39,.314,c);
      }
    }
    for(const z of [-63,-42.195,36.8,42.195,57.2,63])floor(-41.38,z,9.76,.2,.36,white);
    for(let i=1;i<8;i++) {
      const r=36.5+i*1.22+.61, a=2*PI*1.22*i/r;
      frame(r*Math.cos(a),42.195+r*Math.sin(a),a,()=>floor(0,0,1.22,.24,.36,white));
    }
    football(65,100,true);
    for(const s of ends) {
      lights(43,s*51,16,s>0?PI*.77:PI*.23,true);
      lights(-46,s*51,16,s>0?-PI*.77:-PI*.23,true);
    }
    for(let i=-1;i<=1;i++) {
      const h=i?10:11;
      rod(-46+i*2,h/2,70+i,.095,h,silver,8,.06);
      rod(-46+i*2,.34,70+i,.28,.63,gray,8);
    }
  }
  function basketball(w=15,d=28) {
    const y=.378, t=.137, half=d/2;
    floor(0,0,w,d,.232,'#339385');
    border(w,d,0,y,t);
    floor(0,0,w,t,y,white);
    disc(0,0,1.8,.29,'#be5644',20);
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
    floor(0,0,10.97,23.77,.239,'#437d9e');
    border(10.97,23.77,0,.323,.16);
    border(8.23,12.8,0,.323,.14);
    for(const s of ends)floor(4.115*s,0,.14,23.77,.323,white);
    floor(0,0,.14,12.8,.323,white);
    net(12.8,1.25,.32,'#405d5e');
  }
  group('运动场 · 田径与足球');
  frame(122.37,-44.24,-.043,()=>{
    track();
    box(0,1.01,-90.3,46,1.96,.3,'#f2f2e6');
    labelWall();
    function labelWall(){
      for(const [i,k] of [...'GDUT'].entries())api.label((i-1.5)*5,1.14,-90.12,2.52,1.58,k,'#f2f2e6','#c55040');
    }
    for(const s of ends)fence(47.5*s,0,80,PI/2,2.32);
  });
  group('运动场 · 篮球场');
  frame(47.6,1.2,-.118,()=>{
    block(0,0,41,52);
    floor(0,0,41,52,.18,'#c77257');
    for(const z of [-17,0,17])frame(0,z,PI/2,()=>basketball());
    for(const s of ends){
      fence(20.2*s,0,48,PI/2,3.42);
      lights(-19.7*s,17,8,PI/2*s);
    }
  });
  group('运动场 · 网球场');
  frame(-77.6,102.67,-.113,()=>{
    block(0,0,35.2,33);
    floor(0,0,35.2,33,.19,'#438f7a');
    for(const s of ends){
      frame(8.63*s,0,0,tennis);
      fence(17.38*s,0,32.9,PI/2,3.45);
      fence(0,16.46*s,35,0,3.45);
      lights(16.7*s,9*s,8,PI/2*s);
    }
  });
  group('运动场 · 排球场');
  frame(43,-49,-.113,()=>{
    block(0,0,39,27);floor(0,0,39,27,.204,'#51958b');
    for(let i=-1;i<=1;i++)frame(i*12.3,0,0,volleyball);
    for(const s of ends)fence(0,s*13.43,38,0,2.5);
  });
}
