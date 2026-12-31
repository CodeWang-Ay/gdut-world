import {coach as coachName,roster} from './basketballTeam.js'
import {skirtDecal,trophy} from './fsaeHonours.js'

const g='#ffae11',white='#fcfcfa',black='#111216',red='#f30722'
const coal='#12151d',hot='#ee0b2d'

// Draw both sides in the chassis coordinate system. Only lettering is reversed
// on the right, so that each player occupies the matching patch of bodywork.
export function drawJerseyEdition(c,panels,area,design,wingVisible){
  let flip=false
  function rect(cl,x,y,w,h){c.fillStyle=cl;c.fillRect(x,y,w,h)}
  function txt(s,x,y,size,col=white,width=0,face='800',font='"PingFang SC",Arial,sans-serif'){
    c.save();c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.translate(x,y);c.font=face+' '+size+'px '+font
    c.scale(width?width/c.measureText(s).width:1,1);c.fillText(s,0,0);c.restore()
  }
  function race(s,x,y,sz,wd,col=white){txt(s,x,y,sz,col,wd,'italic 900','"Arial Black",Arial,sans-serif')}
  function path(d,col,width){c.fillStyle=c.strokeStyle=col;c.lineWidth=width||1;if(width)c.stroke(new Path2D(d));else c.fill(new Path2D(d))}

  function lion(x,y,size,turn=0){
    c.save();c.translate(x,y);c.rotate(turn);c.scale(size/364,size/364);c.translate(-251,-552)
    c.lineJoin='round';c.lineCap='round'
    const b='M246 474 C163 466 102 529 111 616 C117 684 157 721 229 725 C292 727 347 683 352 602 C356 534 314 487 246 474Z'
    path(b,red);path(b,black,11)
    c.save();c.clip(new Path2D(b))
    path('M158 491 Q110 567 134 634 Q163 697 264 729 M92 549 Q118 579 151 548 C182 511 196 503 255 512 M96 612 Q133 564 203 583 M120 663 C114 562 204 683 249 650',black,6)
    c.restore()
    const head='M174 577 Q184 551 214 542 Q214 525 238 497 Q227 423 277 407 Q315 403 326 382 Q336 396 316 421 Q379 418 407 391 L393 432 L439 413 Q435 452 400 477 L448 464 L413 506 L450 492 L410 550 L457 553 L404 596 Q422 633 451 626 Q423 660 378 655 L395 673 Q349 688 315 673 Q261 726 232 658 Q274 673 263 633 Q256 609 233 607 Q214 603 213 628 Q203 625 194 610 Q172 605 174 577Z'
    path(head,black,14);path(head,red)
    path('M183 574 Q195 553 222 546 Q225 519 254 496 Q246 468 271 444 Q251 496 279 479 C297 466 324 493 329 469 L335 505 L318 522 Q321 534 358 524 Q350 552 331 552 L354 560 Q366 585 386 594 Q357 581 327 584 Q355 593 368 614 Q354 626 320 615 Q324 639 341 650 Q320 653 303 646 L316 662 Q254 711 243 666 Q282 668 266 628 C255 593 209 585 207 616 Q199 604 192 603 Q180 600 185 588 L191 579 L184 582Z',g)
    path('M279 448 Q301 428 314 430 Q323 414 392 417 L364 440 Q324 436 315 452 L297 462 L312 438Z M337 500 Q344 474 405 435 C393 464 355 476 337 500Z M347 563 Q375 520 414 508 L406 540 Q366 543 347 563Z',g)
    path('M213 565L236 549L233 536L265 547Z M277 449Q290 434 315 429Q302 438 277 449',black);path('M254 577L273 581L288 602Z',red)
    c.restore()
  }
  function jersey(w,h,s=1,contrast=1){
    rect(white,-6,-6,w+12,h+12);c.save()
    c.scale(s,s);c.rotate(-.12);c.globalAlpha=contrast
    for(let j=-2;j<h/s/105+4;j++)for(let i=-3;i<w/s/96+2;i++){
      c.save();c.translate(96*i+(j%2)*48,j*112)
      path('M-10 -10 L24 28 L21 -9 L70 58 L51 49 L90 122 L49 78 L54 119 L14 68 L26 74 L5 37 L9 64 L-25 10 L-9 25Z','#c2c6c7');c.restore()
    }c.restore()
  }
  function num(s,x,y,w,h,cl=black){
    const forms={'9':'M0 12L11 0H48L60 11V89L49 100H4V82H40V61H11L0 50ZM20 18V42H40V18Z','8':'M0 10L11 0H49L60 10V42L52 50L60 58V90L49 100H11L0 90V58L8 50L0 42ZM20 18V41H40V18ZM20 59V82H40V59Z'}
    c.save();c.translate(x-w/2,y-h/2);c.scale(w/196,h/100)
    for(let k=0;k<s.length;k++){const p=new Path2D(forms[s[k]]);c.strokeStyle=white;c.lineWidth=6;c.stroke(p);c.fillStyle=cl;c.fill(p,'evenodd');c.translate(68,0)}
    c.restore()
  }
  function medalStar(x,y,r){
    const points=new Path2D()
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5-Math.PI/2,rad=r*(j%2?.458:1)
      points.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)
    }
    points.closePath()
    c.save();c.strokeStyle='#361806';c.lineWidth=r*.135;c.lineJoin='round';c.stroke(points)
    const yellow=c.createLinearGradient(x-r*.25,y-r,x+r*.3,y+r)
    yellow.addColorStop(0,'#ffecd0');yellow.addColorStop(.45,'#ffd65b');yellow.addColorStop(.50,'#f0a20b');yellow.addColorStop(1,'#ffdd64')
    c.fillStyle=yellow;c.fill(points);c.restore()
  }
  function at(x,y,turn,draw,reversed=flip){c.save();c.translate(x,y);if(reversed)c.scale(-1,1);c.rotate(turn*(reversed?-1:1));draw();c.restore()}
  function panel(rect,draw){
    area(rect,(w,h)=>{
      if(design!=='jersey'||rect===panels.hood)jersey(w,h,1,design==='ribbon'?.37:.53)
      draw(w,h)
    })
  }
  function mark(x,y,w,h,turn=0,co=black){at(x,y,turn,()=>num('989',0,0,w,h,co))}
  function school(x,y,w,h,col=black,r=0){at(x,y,r,()=>txt('广东工业大学',0,0,h,col,w,'bold','STKaiti,KaiTi,"Kaiti SC",serif'))}
  function type(t,x,y,w,h,col=black,r=0){at(x,y,r,()=>race(t,0,0,h,w,col))}
  function circle(x,y,r,col,width=0){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=c.fillStyle=col;c.lineWidth=width||1
    if(width)c.stroke();else c.fill()
  }
  function arrow(d,x,y,a,col=hot){c.save();c.setLineDash([17,12]);path(d,col,4);c.setLineDash([]);at(x,y,a,()=>path('M-19 -10L0 0L-19 10',col,5),false);c.restore()}
  function cross(x,y,d,col=hot){c.save();c.translate(x,y);c.rotate(.18);path('M-'+d+' -'+d+'L'+d+' '+d+'M'+d+' -'+d+'L-'+d+' '+d,col,5);c.restore()}
  function badge(k,x,y,W,H,rot=0,invert=false,side=Number(flip)){
    const [number,name]=roster[k*2+side],n=String(number)
    at(x,y,rot,()=>{
      c.scale(W/300,H/110)
      const cl=invert?white:black
      if(design==='jersey'){
        txt(n,-91,0,122,cl,n.length===1?56:92,'900','"Arial Black",Arial')
        path('M-24 -37L-34 34',hot,7)
        txt(name,63,1,51,cl,159,'800')
      }else if(design==='ribbon'){
        path('M-164 55L-126 -55H161L119 55Z',invert?coal:hot)
        path('M-130 -55H-18L-58 55H-170Z',invert?hot:coal)
        race(n,-93,2,84,n.length===1?42:71,white)
        txt(name,49,-1,48,white,149,'bold')
      }else{
        circle(-88,0,52,cl,5)
        txt(n,-88,1,75,cl,n.length===1?36:68,'900','"Arial Black",Arial')
        txt(name,63,0,54,cl,159,'800')
      }
    })
  }
  function coach(x,y,w,h,inv=false,r=0){
    at(x,y,r,()=>{
      c.scale(w/380,h/74)
      const col=inv?white:black
      if(design==='jersey'){rect(hot,-189,-29,11,56);txt('教练',-114,0,44,col,99,'800');txt(coachName,69,0,65,col,205,'bold','STKaiti,KaiTi,serif')}
      if(design==='ribbon'){path('M-191 36L-167 -36H190L165 36Z',coal);path('M-190 36L-166 -36H-48L-70 36Z',hot);txt('教练',-119,-1,38,white,84);txt(coachName,52,-1,50,white,158)}
      if(design==='playbook'){txt('教练',-119,0,46,col,98);txt(coachName,62,-1,61,col,193,'bold','STKaiti,KaiTi,serif');path('M-182 36 Q-44 29 184 34',hot,5)}
    })
  }
  for(let i=0;i<2;i++){
    flip=!!i
    if(wingVisible)panel(panels.front[i],(u,v)=>{
      if(design==='jersey'){
        jersey(u,v,.65,.46)
        path('M-4 166L403 109V196H-4Z',black);path('M-4 160L397 127L-5 177Z',hot)
        badge(0,151,77,194,98,-.036)
      }else if(design==='ribbon'){
        path('M-5 104L397 25V135L-5 183Z',red);path('M-5 155L397 74V93L-5 196Z',black)
        badge(0,156,89,231,108,-.136)
      }else{
        rect(coal,-5,-5,u+10,v+10);circle(-5,193,106,'#656c77',3);arrow('M211 150Q282 139 337 30',337,30,-1.05);badge(0,149,77,219,103,0,true)
      }
    })
    panel(panels.hull[i],(u,v)=>{
      if(design==='jersey'){
        jersey(u,v,.92,.61)
        path('M-10 -4H678L-7 75Z',red)
        path('M-10 312 L316 329L853 263L1437 266L2050 91V393H-10Z',black)
        path('M-7 300L319 319 L894 228 L1618 206L1457 235L890 258L320 332L-7 317Z',red)
        path('M790 -3L891 32L1016 -4H1069L891 49L736 -5Z',black)
        path('M813 -4L893 34L999 -5Z',hot)
        lion(390,166,286,-.1);badge(1,168,175,186,129,.04);badge(2,668,114,213,96,-.05)
        school(1323,95,405,75);coach(966,107,265,68)
      }else if(design==='ribbon'){
        path('M-5 211C385 112 527 346 967 186L2040 70V391H-5Z',coal)
        path('M-5 183C415 71 528 310 928 161Q1369 39 2045 9V94C1379 125 1044 183 849 231C548 322 349 114 -5 276Z',red)
        path('M-5 202C414 64 538 341 915 183Q1484 38 2060 30',white,9)
        path('M-5 280Q173 139 596 312L-5 328Z',hot)
        badge(1,198,157,245,110,-.072);lion(430,147,217);badge(2,663,121,204,98,-.07,true)
        coach(964,111,279,68,false,-.048);path('M1092 35L1585 1L1567 107L1092 136Z',white);school(1323,82,393,71,black,-.045)
      }else{
        path('M-4 254Q341 348 618 225Q1330 115 2050 296V390H-5Z',coal)
        arrow('M59 71Q170 111 357 79',357,79,-.35)
        arrow('M530 55Q724 19 810 64',810,64,.40)
        cross(238,260,14);cross(779,214,16)
        badge(1,163,172,208,118);lion(390,166,269);badge(2,654,120,212,94)
        school(1330,88,408,76);coach(965,105,267,67,false)
      }
    })
    panel(panels.pod[i],(u,v)=>{
      if(design==='jersey'){
        jersey(u,v,.75,.45)
        path('M-4 2L870 -3L-5 61Z',black);path('M-7 64L858 1L-5 79Z',red)
        path('M-5 241L1010 186V311H-5Z',black);path('M-5 241L1008 169V184L-5 250Z',red)
        badge(3,182,158,273,95);badge(4,560,136,305,100)
        type('2023.06.18    /    87–83',381,243,267,27,white,-.04)
      }else if(design==='ribbon'){
        path('M-5 170L1009 12V305H-5Z',coal)
        path('M-5 117L1010 -19V104L-5 207Z',hot)
        path('M-5 229L1010 117V137L-5 236Z',white)
        path('M-5 255L1009 154V220Z',red)
        badge(3,183,159,278,94,-.083,true);badge(4,550,109,293,108,-.083)
        type('87–83',637,203,122,28,white,-.10)
      }else{
        rect(coal,-5,-5,1015,311)
        circle(325,163,133,'#555c69',3);rect('#555c69',322,-6,3,320)
        arrow('M130 90 Q315 -34 406 147 Q481 227 697 173',697,173,-.36)
        arrow('M117 203Q249 261 360 202',360,202,-.42,white)
        cross(355,142,17);cross(709,66,14,white)
        badge(3,177,148,285,106,0,true);badge(4,562,130,288,106,0,true)
        type('87–83',504,219,128,32,white)
      }
    })
    panel(panels.fin[i],(u,v)=>{
      if(design==='jersey'){
        jersey(u,v,1.2,.75);path('M-5 -4H611V38L39 66H-5Z',coal)
        path('M-5 64L610 37V52L-5 81Z',hot)
        type('G D U T',304,27,166,37,white,-.035)
        lion(364,269,259,-.085);medalStar(369,106,35);mark(130,192,192,111)
        badge(5,189,456,302,108,-.02)
      }else if(design==='ribbon'){
        path('M-5 146L611 -5V245L-5 572Z',hot)
        path('M-5 350L611 84V584H-5Z',coal)
        path('M-4 322L611 53V68L-5 336Z',white)
        path('M-5 550L617 215V256L-5 572Z',red)
        mark(173,116,250,118,-.14)
        lion(390,208,249,-.09);medalStar(392,48,36);badge(5,222,425,325,115,-.20)
      }else{
        path('M-4 -5 H604V450Q310 423 -4 563Z',coal)
        circle(533,455,302,'#4e5460',5);circle(533,455,171,'#4e5460',5)
        arrow('M54 338Q48 200 170 178',170,178,-.15)
        cross(519,61,21);cross(115,277,18,white)
        lion(359,214,257);medalStar(362,49,38);badge(5,204,401,311,106,-.09,true)
      }
    })
    panel(panels.vane[i],(u,v)=>{
      rect(coal,-5,-5,400,380)
      if(design==='jersey'){path('M-5 239L399 -8V73L-4 267Z',red);type('GDUT',257,228,166,57,white)}
      if(design==='ribbon'){path('M-5 220L397 -5V132L-6 272Z',hot);path('M-5 280L397 134V150Z',white);type('989',256,221,151,79,white,-.15)}
      if(design==='playbook'){path('M-5 321L399 251V376H-5Z',hot);type('989',263,189,156,94,white,-.10)}
      skirtDecal(c,flip)
    })
  }
  flip=false
  panel(panels.hood,()=>{
    c.translate(488,161);c.rotate(Math.PI/2)
    if(design==='ribbon'){path('M-137 -505L-53 520H-155Z M149 -484L85 516H167Z',hot);rect(coal,-11,-498,22,990)}
    else {path('M-167 -485L-107 496H-166Z M166 -475L107 483H166Z',design==='playbook'?black:red)}
    mark(0,-201,229,149);lion(-6,91,240)
    if(wingVisible)type('GDUT',0,288,168,58,black)
    else{
      // The endplates are absent. Relocate both inscriptions to the nose.
      for(let side=0;side<2;side++)badge(0,0,285+side*66,224,43,0,false,side)
    }
  })
  area(panels.wing,()=>{
    rect(coal,-5,-5,1066,332)
    path('M-4 -5H196L118 24H-4Z M1061 -4H860L937 24H1061Z',hot)
    path('M-4 169H1061V325H-4Z',hot)
    rect('#ffd479',-4,166,1066,4)
    race('GDUT',252,87,134,330)
    txt('教练  '+coachName,805,90,101,white,350,'bold','STKaiti,KaiTi,serif')
    trophy(c)
    race('2023.06.18      /      87–83',528,213,83,410,white)
  })
}
