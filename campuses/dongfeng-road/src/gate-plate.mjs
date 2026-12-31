// Enamel number plate at the South Garden gate. Strokes are measured in
// a 12-unit square, Y down, so the address survives a texture-free GLB export.
const strokes={
  东:[[1,3,11,3],[6,1,3,6,10,6],[7,4,7,11,5,11],[4,8,1,11],[9,8,11,11]],
  风:[[1,11,2,8,2,1.5,9.5,1.5,9.5,9,10.5,11,11,9],[4,4,8,9],[8,3.5,6,7,3.5,10]],
  路:[[1,1.5,4.5,1.5,4.5,5,1,5,1,1.5],[1,7,1,10.5,4.5,9.5],[3,5,3,10],[3,7,4.5,7],
      [7.5,1,5.5,4],[7,2,10.5,2,9,4.5,5.5,6.5],[6.5,3,8.5,5,11.5,6.5],[6.5,7.5,10.5,7.5,10.5,11,6.5,11,6.5,7.5]],
  '7':[[1.5,1.5,10.5,1.5,7,6,5,10.8]],
  '2':[[1.6,3.5,2,2.4,3.8,1.4,7.3,1.2,9.5,2,10.3,3.4,9.5,4.9,2.4,9,1.8,10.7,10.4,10.7]],
  '9':[[2,9.3,3.6,10.5,6.7,10.8,9,10,10.4,7.8,10.4,4,9.4,2.1,7,1.1,4.4,1.2,2.3,2.1,1.6,3.7,2.1,5.4,4.3,6.4,7.2,6.5,10.4,5.1]],
  号:[[2.5,1.3,9.5,1.3,9.5,4,2.5,4,2.5,1.3],[1,6,11,6],[4,6,3,8,10,8,9,10.8,6.5,10.8]],
  大:[[1,4.5,11,4.5],[6,1,5.7,5.5,4.3,8.5,1,11],[6,5,8,8.6,11,11]],
  院:[[1,11,1,1.5,4,1.5,3,4.5,4,7.5,3.5,8.5,2.5,8.5],[7,1,8,2],[5,3.5,5,2.3,11,2.3,11,3.5],
      [6.5,4.5,9.5,4.5],[5,6.5,11,6.5],[7,6.5,6.4,9.5,4.5,11],[9,6.5,9,10.7,11,10.7,11,9.5]]
}

export function gatePlate({box,quad,beam},x,y,z){
  const white='#f7f8ea',front=z+.03
  const k=.896
  box(x,y,z+.013,.81*k,.51*k,.026,'#566f82')
  box(x,y,front-.002,.806*k,.506*k,.004,'#145895')
  // A flat ribbon per stroke. Scale the two axes separately for the tall
  // condensed number row, and overlap the ends just enough to close joins.
  function line(a,b,c,d,width,point){
    const t=width/(2*Math.hypot(c-a,d-b)),u=(c-a)*t,v=(d-b)*t
    const corner=(end,side)=>point((end>0?c:a)+end*u*.51-side*v,(end>0?d:b)+end*v*.51+side*u)
    quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1),white)
  }
  function row(word,left,top,pitch,w,h,weight){
    Array.from(word).forEach((ch,i)=>{
      const point=(u,v)=>[x+k*(left+i*pitch+u*w/12),y+k*(top-v*h/12),front+.004]
      for(const path of strokes[ch])for(let k=2;k<path.length;k+=2)
        line(path[k-2],path[k-1],path[k],path[k+1],weight,point)
    })
  }
  row('东风东路',-.342,.199,.18,.118,.113,1.38)
  row('729',-.344,.019,.08,.075,.225,2.08)
  row('号大院',-.105,.019,.082,.078,.225,1.32)

  const point=(u,v)=>[x+k*u,y-k*v,front+.003]
  for(const sign of [-1,1]){
    line(-.351,sign*.235,.351,sign*.235,.011,point)
    line(sign*.385,-.201,sign*.385,.201,.011,point)
    for(const side of [-1,1]){
      const U=.385*sign,V=.235*side
      const arc=i=>[U-sign*.034*Math.cos(i*Math.PI/12),V-side*.034*Math.sin(i*Math.PI/12)]
      for(let i=0;i<6;i++)line(...arc(i),...arc(i+1),.011,point)
      beam([x+k*U,y-k*V,front],[x+k*U,y-k*V,front+.005],.007,'#9aafba',8)
    }
  }
  // A decorative grid in the printed code area, without an encoded link.
  function square(u,v,w,d,color){
    const p=(i,j)=>[x+k*(.252+u+i*w/2),y+k*(-.105+v+j*w/2),front+d]
    quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),color)
  }
  square(0,0,.17,.003,white)
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    if((Math.abs(i)+Math.abs(j)>1)&&((i+6)*17+(j+6)*7+i*j)%11<5)
      square(i*.013,j*.013,.012,.005,'#81909a')
  }
}
