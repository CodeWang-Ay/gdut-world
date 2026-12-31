import {boxKit} from './materials.js'

// Rear and side elevations from the 01:32 and 01:37 flyover frames.
// Along each elevation, u follows its length and v is the outward offset
// from the face of the existing curtain wall.
export function addSides(group,glass) {
  const {box,line,done}=boxKit(group)
  const gray='#c8c3b9', white='#ebe9e1', dark='#1c2933', sill='#5e676b'
  const orange='#ef9649', blue='#79b2df', green='#55ad6c', red='#e94d57'
  const pair=[-1,1]

  function elevation(side){
    const back=side===0
    const point=(u,y,v)=>back?[u,y,-64.36-v]:[side*(45+v),y,u]
    function b(color,u,y,v,w,h,d){
      box(color,...point(u,y,v),back?w:d,h,back?d:w)
    }
    function rail(u,y,v,w,color=white) {
      for (let i=0;i<3;i++) b(color,u,y+.33+i*.36,v,w,.058,.06)
      const n=Math.ceil(w/2.1)
      for (let i=0;i<=n;i++) b(color,u+w*(i/n-.5),y+.53,v,.06,1.07,.06)
    }
    function balcony(u,y,color,w=9.5,d=2.1) {
      // Dark reveals and thin mullions sit against the continuous glazing.
      b(dark,u,y+1.82,.047,w-.16,3.64,.11)
      b(glass,u,y+1.54,.123,w-.75,3.02,.066)
      for(let j=-1;j<=1;j++) b(sill,u+j*w*.24,y+1.52,.18,.08,3.03,.08)
      b(dark,u,y-.9,d*.45,w-.35,.46,d*.92)
      b(color,u,y-.39,d/2,w,.78,d)
      b(gray,u,y+.018,d/2,w,.046,d)
      b(color,u,y-.4,d,w,.92,.19)
      rail(u,y+.05,d,w,sill)
      for(const s of pair) {
        for(let i=0;i<3;i++) b(sill,u+s*w/2,y+.38+i*.36,d/2,.056,.058,d)
      }
    }
    function steps(u,w,carpet=false) {
      const landing=back?3.72:.42
      const run=6.25, gap=1.5, depth=2*run+gap, n=18
      const tread=run/n
      for(let f=0;f<2;f++) {
        for(let i=0;i<n;i++) {
          const v=landing+(i+.5)*tread+f*(run+gap), y=6-f*3-i/6
          const thickness=Math.min(y,.78)
          b(gray,u,y-thickness/2,v,w,thickness,tread+.001)
          if(carpet) b(red,u,y-.065,v,w-.45,.165,tread+.009)
          else b(white,u,y+.01,v+tread*.45,w,.024,.052)
        }
      }
      b(gray,u,2.63,landing+depth/2,w,.74,gap)
      if(carpet) b(red,u,3.012,landing+depth/2,w-.45,.024,gap)
      for(const k of [-1,0,1]){
        const x=u+k*(w/2-.1)
        for(const [v0,v1,y0,y1] of [[0,run,6,3],[run,run+gap,3,3],[run+gap,depth,3,0]]){
          const p=(a,h)=>point(x,y0+(y1-y0)*a+h,landing+v0+(v1-v0)*a)
          for(const h of k===0?[1]:[.28,.62,1]) line(white,p(0,h),p(1,h),.055)
          for(let j=0;j<=(y0===y1?1:4);j++){
            const t=j/(y0===y1?1:4)
            line(white,p(t,0),p(t,1),.046)
          }
          if(k!==0) line(white,p(0,0),p(1,0),.16)
        }
      }
      for(const k of pair) b(gray,u+k*(w/2-.55),1.13,landing+depth/2,.52,2.26,.56)
    }
    // Only the upper storeys have glazing. The lower arcade opens
    // directly onto all four sides of the plaza.
    if(back){
      b(glass,0,10.8,-.022,75,9.6,.094)
      for(const u of [-35,-25,-15,-5,5,15,25,35]) b(gray,u,7.8,.46,1.28,15.6,1.28)
      b(gray,0,15.4,.217,90,.4,1.08)
      b(gray,0,5.62,1.55,90,.76,4.34)
      for(const [u,w] of [[-34.5,20],[-4.36,19.2],[26,18]]) rail(u,6,3.64,w)
      // Three stair flights, with the red carpet on the narrower main bay.
      for(const u of [-19.6,10.8,39.4]) {
        const carpet=u===10.8
        const w=carpet?9.2:8.7
        b(dark,u,8.54,.22,w+.4,5.1,.38)
        b(sill,u,8.23,.443,w-.15,4.46,.1)
        for(let k=-2;k<=2;k++) b(dark,u+k*1.68,8.03,.514,1.6,4.06,.072)
        b(carpet?orange:white,u,10.81,1.24,w+.6,.62,2.48)
        steps(u,w,carpet)
      }
      // Glazed volumes suspended below the continuous upper curtain wall.
      for(const [u,w] of [[-39.4,11.2],[-20,11],[0,13],[20.8,10.4],[39.8,10.4]]) {
        b(glass,u,13.14,-1.46,w,4.94,3.6)
      }
      for(const args of [
        [39.6,30.4,green,10.4],[30.2,22.5,blue],[21.1,32.5,orange,10.8],
        [20.7,12.7,white],[11.7,28.1,white],[0,17.4,white,13,2.64],
        [0,22.25,orange,11.8],[-10.8,21.5,green],[-20.2,17.4,blue],
        [-20.2,27.7,orange],[-39.7,17.5,green,10],[-39.7,24,orange,9.6]
      ]) balcony(...args)
    }else{
      b(gray,-32,5.615,-3.54,64,.77,7.92)
      for(const [u,w] of [[-61.6,4.6],[-43,14.4],[-12.3,24.6]]) rail(u,6,.31,w)
      for(const u of [-55,-30.2]){
        b(dark,u,8.13,-6.61,8.5,4.3,.62)
        b(sill,u,10.52,-4.5,9,.45,5.5)
        steps(u,8.9)
      }
      b(glass,-53,13.11,-2.23,22,5.02,4.44)
      for(const args of [
        [-59.6,17.5,green,8.8],[-59.6,24,orange,8.8],[-54.9,11.61,orange,9],
        [-51,31.2,blue],[-42.6,22.3,white],[-33.1,17.5,green],
        [-24.1,27.6,orange,10.5],[-17.8,18.3,orange,8.6],
        [-14.6,22.6,white],[-5.7,17.1,blue],[-4.7,28.1,green]
      ]) balcony(...args)
    }
    // Striped paving is separate from the foreground's wet plaza mesh.
    const depth=back?55:29, d0=back?0:-9
    const width=back?112:64.36, mid=back?0:-32.18
    b(gray,mid,-.08,d0+depth/2,width,.16,depth)
    for(let j=0;j<Math.floor(depth/1.65);j++) {
      b('#a6a6a2',mid,.004,d0+(j+.5)*1.65,width,.008,.51)
    }
  }
  elevation(0)
  for(const side of pair) elevation(side)
  // This slab is the soffit above the open ground-floor arcade.
  box(gray,0,5.61,-32,75,.74,64)
  for(const s of pair){
    box(gray,s*42.01,5.62,-64.18,5.98,.76,.36)
    // Edge beams continue to the corner support behind each side flight.
    box(white,s*44.3,5.77,-65.22,.93,.58,3.16)
    box(white,s*44.3,2.79,-66.39,.86,5.58,.86)
  }
  // Paired terraces turn the southwest corner in the oblique flyover.
  for(const [y,color] of [[17.5,green],[24,orange]]) {
    box(color,-45.91,y-.39,-65.33,2.38,.76,2.22)
    box(gray,-45.91,y+.015,-65.33,2.38,.044,2.22)
    for (let j=0;j<3;j++) {
      box(sill,-47.1,y+.38+j*.36,-65.22,.058,.058,2.48)
      box(sill,-45.85,y+.38+j*.36,-66.46,2.56,.058,.058)
    }
    box(sill,-47.1,y+.55,-66.46,.081,1.1,.081)
  }
  box(gray,-45.32,20.36,-64.61,.36,5.64,.36)
  done()
}
