// Coordinates are metres east/south of the campus model origin.
// Footprints from OpenStreetMap ways 303275685/6, 303272381/2, 1213264722,
// 1213264719, 1213264734/6, 1213264743/4, supplemented by GDUT campus photos.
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
      lights(-47,s*68,16,s>0?-PI*.77:-PI*.23,true);
    }
    for(let i=-1;i<=1;i++) {
      const h=i?10:11;
      rod(-46+i*2,h/2,70+i,.095,h,silver,8,.06);
      rod(-46+i*2,.34,70+i,.28,.63,gray,8);
    }
  }
  function grandstand() {
    // The west stand has a long white podium and a central five-peak tensile roof.
    block(-53,0,13.4,136);
    box(-53,1.7,0,10.3,3.4,132,'#eeeee4');
    box(-53,3.51,0,11.2,.24,133,'#c08374');
    for(const s of ends)for(let i=0;i<26;i++) {
      const z=5.04*(i-12.5), entry=i%5===0;
      box(-53+s*5.18,entry?1.46:2.06,z,.09,entry?2.9:1.52,entry?2.5:4.15,entry?'#53636b':'#47626a');
      for(let j=-1;j<=1;j++)box(-53+s*5.24,entry?1.46:2.06,z+j*(entry?.6:1.05),.08,entry?2.9:1.52,.083,cream);
    }
    for(let j=0;j<9;j++) {
      const x=-49.48-j*.94, h=3.88+j*.41;
      box(x,(3.6+h)/2,0,.95,h-3.6,131,'#aaaead');
      for(let i=0;i<12;i++) {
        const z=(i-5.5)*10.8;
        box(x+.13,h+.12,z,.56,.21,9.25,(i+j)%5?'#598da7':'#669db0');
        box(x-.14,h+.29,z,.12,.37,9.25,'#477796');
      }
    }
    for(let i=0;i<=33;i++)box(-58,7.70,i*4-66,.075,1.25,.075,steel);
    for(let i=0;i<3;i++)box(-58,7.36+i*.46,0,.076,.076,132,steel);
    for(const s of ends) {
      box(-53,5.08,s*20,8.65,3,3.4,cream);
      box(-48.65,4.6,s*20,.09,2.02,1.48,steel);
      box(-53,6.66,s*20,8.85,.25,3.64,gray);
    }
    for(let j=0;j<=5;j++) {
      const z=(j-2.5)*9;
      rod(-56.25,9.36,z,.19,6.1,cream,8);
      beam([-56.25,7.8,z],[-51.5,11.85,z],.104,cream);
      beam([-56.25,12.3,z],[-44.75,11.86,z],.13,cream);
      if(j===5)break;
      const center=z+4.5;
      const point=(u,v)=>[-51.8+7.25*u,11.96+3.1*(1-Math.abs(u))**2*(1-Math.abs(v))**2+.27*(u*u+v*v),center+4.5*v];
      for(let k=-4;k<4;k++)for(let l=-4;l<4;l++) {
        const a=k/4,b=l/4;
        quad(point(a,b),point(a,b+.25),point(a+.25,b+.25),point(a+.25,b),j%2?'#f3efe0':'#fff8e9');
      }
      rod(-51.8,14.65,center,.09,2.4,cream,6);
      for(const s of ends)beam([-51.8,15.58,center],[-44.55,12.46,center+4.5*s],.045,silver,4);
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
    floor(0,0,9,18,.23,'#52a694');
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
  function northCourts() {
    // OSM 303275686 describes the two basketball columns. The narrower
    // volleyball courts and tennis courts are visible on the university plan.
    block(8,0,53,162.2);
    block(42,-19,19,125);
    floor(8,0,52,161,.18,red);
    for(const s of ends)for(let j=-2;j<=2;j++)frame(8.75*s,32*j,0,()=>basketball());
    for(let j=-3;j<=3;j++)frame(25.8,j*22.8,0,volleyball);
    floor(42.55,-21.35,17.1,118.3,.18,'#508d80');
    for(let j=0;j<3;j++)frame(42.55,-60.8+j*39.45,0,tennis);
    fence(42.55,37.73,17.1,0,4);
    fence(42.55,-80.43,17.1,0,4);
    fence(51,-21.35,118.25,PI/2,4);
    fence(34,-21.35,118.25,PI/2,4);
    fence(-17.92,0,161,PI/2);
    for(const s of ends) fence(7.8,s*80.4,51.5,0);
    for(const z of [-64,0,64]) {
      lights(-17.9,z,9,-PI/2);
      lights(32,z,9,PI/2);
    }
    for(const z of [-48,-16,16,48]) {
      box(-19.13,.68,z,1.02,.25,5.3,gray);
      for(const d of ends)box(-19.13,.37,z+2*d,.72,.67,.34,gray);
    }
  }
  function diningCourts() {
    block(0,0,33,50);
    floor(0,0,32.4,49.1,.18,red);
    for(const z of [-16.38,0,16.38])frame(0,z,-PI/2,()=>basketball(14.35,26.55));
    for(const s of ends)fence(16.08*s,0,49,PI/2,3.1);
    block(36.5,12.2,39.3,25.5);
    floor(36.5,12.2,38.8,25,.18,'#bd6853');
    for(const x of [23.55,36.5,49.45])frame(x,12.2,0,volleyball);
    for(const z of [-.1,24.5])fence(36.5,z,38.9,0,2.6);
    lights(-16,8.1,8.4,-PI/2);
    lights(16,-8,8.4,PI/2);
  }
  function southFields() {
    frame(-208.51,206.93,.01855,()=>{
      block(0,0,97.6,69);
      floor(0,0,96.25,67.7,.18,'#428049');
      frame(0,0,-PI/2,()=>football(60,90,false));
      for(const s of ends) {
        fence(s*48,0,67.5,PI/2,5.35);
        fence(0,s*33.73,96,0,3.3);
        for(const t of ends)lights(46.9*s,32.8*t,12,t===1?PI:0);
      }
    });
    for(const [x,z] of [[-268.6,191.17],[-267.74,227.22],[-260.83,262.42]]) {
      frame(x,z,.0047,()=>{
        block(0,0,17.5,35.3);
        floor(0,0,17,34.8,.18,'#4b967c');
        tennis();
        for(const s of ends) {
          fence(8.43*s,0,34.75,PI/2,3.3);
          fence(0,17.36*s,16.9,0,3.3);
          lights(8.3*s,-11*s,7.7,s*PI/2);
        }
      });
    }
    box(-260.83,1.89,279.61,14.1,3.5,.25,'#689182');
    box(-260.83,1.2,279.45,14.1,.105,.055,white);
  }
  function sportsHall() {
    // Wind-and-rain hall: white rendered pillars, alternating roller shutters
    // and glazed entrances, blue standing-seam roof and arched end fascias.
    block(0,0,94,41.5);
    const w=89,d=36,plaster='#eeeede',glass='#416674',eave=9.95;
    box(0,.16,0,w+1,.32,d+1,gray);
    box(0,eave/2,0,w,eave,d,plaster);
    for(const s of ends) {
      for(let i=0;i<13;i++) {
        const x=(i-6)*6.8, door=i%5===1;
        box(x,7.13,s*18.03,6.18,2.77,.11,'#68797b');
        for(let j=0;j<8;j++)box(x,5.98+j*.328,s*18.12,6.21,.089,.11,'#a2a9a4');
        box(x,2.74,s*18.06,6.14,4.73,.13,door?glass:'#76a396');
        if(door) {
          for(let j=-2;j<=2;j++)box(x+j*1.13,2.74,s*18.16,.085,4.73,.09,steel);
          box(x,3.85,s*18.16,6.14,.1,.09,steel);
          box(x,5.02,s*19.25,6.85,.4,2.7,plaster);
          for(let j=0;j<3;j++)box(x,.088+j*.084,s*(19.4-j*.43),6.66,.172,2.35-j*.24,gray);
        } else {
          for(let j=0;j<9;j++)box(x,.61+j*.51,s*18.14,6.14,.035,.065,'#668e84');
        }
      }
      for(let j=0;j<=13;j++)box(-44.2+j*6.8,5.02,s*18.1,.47,9.95,.46,plaster);
      for(let j=-3;j<=3;j++) {
        const z=j*5, h=Math.abs(j)===3?8.9:2.43, y=9.56-h/2;
        box(s*44.56,y,z,.13,h,4.6,glass);
        for(let i=-1;i<=1;i++)box(s*44.65,y,z+1.15*i,.08,h,.072,steel);
        for(let i=1;i<h/.89;i++)box(s*44.65,9.56-i*.9,z,.07,.062,4.6,steel);
      }
      for(const z of [-3,3])box(s*44.56,1.92,z,.14,3.2,1.65,glass);
      box(s*45.89,4.36,0,3.25,.18,11.55,'#6b9c9f');
      for(const z of [-5,0,5])beam([44.6*s,5.8,z],[47.25*s,4.41,z],.065,steel);
    }
    const roof=(x,t,lift=0)=>[x,eave+5.4*Math.cos(t)+lift,18.52*Math.sin(t)];
    const strips=20;
    for(let i=0;i<strips;i++) {
      const a=PI*(i/strips-.5),b=a+PI/strips;
      quad(roof(-45,a),roof(-45,b),roof(45,b),roof(45,a),i%2?'#84b9c9':'#8bc1ce');
      for(const s of ends) {
        const x=s*45.12;
        quad(roof(x,a),roof(x,b),roof(x,b,-.66),roof(x,a,-.66),cream);
        const qa=roof(x,a,-.66),qb=roof(x,b,-.66);
        quad(qa,qb,[x,9.21,qb[2]],[x,9.21,qa[2]],'#dbdfe0');
        quad(roof(x,a),roof(x,b),roof(s*44.6,b,.028),roof(s*44.6,a,.028),cream);
      }
      for(let j=-21;j<=21;j++) {
        const x=2.04*j, skylight=j%7===0;
        quad(roof(x,a,.08),roof(x,b,.08),roof(x+(skylight?.78:.09),b,.08),roof(x+(skylight?.78:.09),a,.08),skylight?'#d4e7e6':'#659da9');
      }
    }
  }

  group('一期田径场');
  // Shift the OSM turf slightly south so the full eight lanes fit the mapped boundary.
  frame(-42.65,-284.84,.0963,()=>{track();grandstand();});
  group('一期篮球场与排球场');
  frame(30.67,-283.23,.0819,northCourts);
  group('食堂旁球场');
  frame(-182.22,-137.54,.014,diningCourts);
  group('二期足球场与网球场');
  southFields();
  group('风雨球馆');
  frame(-194.1,266.52,0,sportsHall);
}
