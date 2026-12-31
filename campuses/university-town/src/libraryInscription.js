import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint} from './materials.js'

// Trace the three pieces of brush lettering on one grid so their uneven
// spacing, overhangs and separate dots survive at every viewing angle.
// The balcony runs from x=73 to 682 and its lower edge is at y=290.
const span=609,axis=378,base=290
function contour(path,points){
  const [[x,y],...steps]=points
  path.moveTo(x-axis,base-y)
  for(const [a,b,c,d,e,f] of steps){
    if(c===undefined)path.lineTo(a-axis,base-b)
    else if(e===undefined)path.quadraticCurveTo(a-axis,base-b,c-axis,base-d)
    else path.bezierCurveTo(a-axis,base-b,c-axis,base-d,e-axis,base-f)
  }
  path.closePath()
  return path
}
function stroke(edge,...openings){
  const path=contour(new T.Shape(),edge)
  path.holes=openings.map(points=>contour(new T.Path(),points))
  return path
}

function tu(){
  return [
    // Open enclosure. The lower end of the left stroke turns outwards.
    stroke([[194.5,206],[196.5,206,198,219],[201,244,199,269,203.5,288.5],
      [200,289,193,282,192.7,263],[194.4,226],[193.7,213,194.5,206]]),
    stroke([[228.8,187.7],[240,181,261,169.5,275,165.6],[284,163.2,292,163.2],
      [294,163.2,299,170.9],[293,186.5,289,203,289.8,218],
      [290,235,294,258,289.7,272],[287,281,281,286.7,275,288],
      [269,288,263,282.7,260.8,279.2],[272,282.3,277,281.7,278.1,273],
      [280.3,255,278,239,279.3,223],[281,200,285,178,286.7,167.5],
      [286.5,164.8,280,165.2,276,166.5],[253,179.7,239,186,233,188],[229.2,188.4]]),
    stroke([[230.2,197],[234,198,238.7,208.7],[239,212.9,233.2,216.5],
      [231,216.8,232.3,208],[232.3,203.9,230.2,197]]),
    stroke([[242,195.5],[248.5,191.5,256.6,184.2],[261,182.3,263,185],
      [262.6,186.3,253,196],[252,198.6,255,202.7],
      [251,205,246.6,209.6,247.4,214.5],[253.7,211],[253.8,214.7,246,223.4],
      [241.6,234.1],[259.6,223.5,270,219.6],[275.4,224.6],
      [265.8,237,262.5,249.6,257,260.7],[256,266.5,253.6,266],
      [248.3,264.8,246,262.6],[246.5,259.8],[235.4,261.5,232.1,255,237.5,243.8],
      [232.8,242.2],[235.6,239],[232.9,234.4],[224.6,237.4,213.2,242.3],
      [210.2,241.4,212.5,237.8,217.4,234.8],[220.3,235.7,229,230.3,235.4,224.3],
      [241.6,218.6,241.4,210.7,243.5,202.4],[248.4,199.3,250.5,195.4],[247.5,194.2]],
      [[240.1,237.8],[249.6,230,259.6,225,264.6,226.3],
       [261.2,235.7,254.1,250.2,251.4,253.3],[244.6,257.3,239,253.8,242.9,246.9],
       [245.2,243,245,241.2],[240.1,237.8]]),
    stroke([[214.2,255.1],[217.4,256.8,222.6,271],[219.8,273.5,216.1,268.5,214.2,255.1]]),
    stroke([[227.4,258.6],[225,251.9,229.2,247.3],[232.3,248.1,231.4,255.1]]),
    stroke([[230.9,280.4],[240.5,277.7,251.3,270.2,257.4,269],
      [258.4,273.1,247.8,277.5,230.9,280.4]])
  ]
}

function shu(){
  return [
    // Long swept stroke on the left, followed by the folded lower loop.
    stroke([[395.1,166.2],[400,166.5,402.7,170.5,403,174.1],[411.8,172.2,415,173.4],
      [418.1,178.6],[414.5,183,399,192.8,396,199.7],[406.4,196,418,189.5,423.1,189.2],
      [427.7,189,429.5,191.2],[415.2,193.6,408.5,198.7,399.4,204.8],
      [394.2,204.1],[396.3,216],[406,210,410.6,213.8],[401.4,219.8,395.3,225.8,393.9,229.6],
      [399.3,227.7,406.8,222,410.7,226.6],[410.5,228.3,401.1,230,394,235.2],
      [393.2,238,393.9,241.8,396,243.1],[406,238.5,428,229.1,436.4,227.9],
      [440.4,227.2,441.2,230.2],[438,233.4,422,238.9,415.4,244.7],
      [409.7,244.4,386.1,266.5,384.1,270.8],[396.4,265.4,402.2,258.8,408,254.3],
      [417.5,248.8,425.7,251.6,427.8,255.5],[426.2,268,416.8,278.6,404.3,285.1],
      [399.7,287.3,394.3,287.3,392.4,285.2],[391.9,275.6],[389.2,273.6,384.1,279.1,381.4,279.8],
      [377.8,279,375.9,275.7],[380,268.9,397.8,253.3,408.4,244.4],
      [405.8,243.4,398.9,249.5,392.8,252.4],[383.8,257.8,378.5,262.6,370.4,261.3],
      [366.2,260.5,365.6,257.7],[366.3,256.7,382.2,251.4,388.9,246.4],
      [388.1,241.5,383.3,237.6,387.4,224.6],[380.3,226.4],
      [384.5,222.6,390,217.6,388,210.1],[383,211.6,372,225.2,365.8,229.3],
      [362.4,232.7,357.6,239.2,353.7,241.2],[349.4,242,345.1,239,344.1,235.8],
      [347.5,232.7,355.1,233.3,359.6,226],[362.2,221.5,379.8,206.6,387.6,197.6],
      [389.7,184.3,391.5,172,395.1,166.2]],
      [[399.2,186.7],[399.8,181.8,405.9,174.4,412.8,175.7],[399.2,186.7]],
      [[374.1,216.9],[378.3,211.6,384.4,204.5,388.9,202.1],
       [387.5,208.8,378.5,214.9,374.1,216.9]],
      [[399.1,267.7],[404.4,261.4,414.9,254,422.5,254.9],[420,261.3,416.2,268.8,413.5,273],
       [406.3,268.9,403.2,267.9,399.1,267.7]],
      [[397.2,274.1],[401.1,274.3,406.6,278.6,406.7,280.3],
       [404,281.8,397.3,281,396.4,279.1],[397.2,274.1]])
  ]
}

function guan(){
  return [
    stroke([[495.3,190.6],[499.4,190.6,503.5,193.3,504.4,195.8],[501.2,208.7],
      [512.9,206],[514.7,197,516.3,195],[519.3,195.7,522.5,206.9,520.7,209.7],
      [519.7,212.4,517.6,212.8,514.5,211.6],[508,212.4,496.1,216.9],
      [492.6,221.2,489.3,234.5,482.1,240.5],[478.2,242,476.8,237.3,479.2,230.9],
      [489,217.1,496.2,201.3,497.7,194.5],[495.3,190.6]]),
    stroke([[495.1,225],[500.6,224.4,506.3,226.5,506.7,230.1],[511.5,229.4,515,232.3],
      [512.4,241.4,509.1,247.4,506.9,252.1],[500,259.4,497.5,261.1],
      [494.5,260.2,497.5,256.6,500.3,252.1],[496.5,244.1,490.5,244.5],
      [490.6,241.5,496.8,238,499.6,233.9],[493.2,232.6,491.7,228.6,495.1,225]],
      [[500.1,242.2],[499.6,239.2,504.6,235,507.4,235.5],[505,244.3,502.7,244.7,500.1,242.2]]),
    stroke([[486.7,255.3],[492.6,255,490.8,267.1,490.6,274.4],[494.2,275.2,497.8,269.2,500.1,270.5],
      [501.6,275.9,493.7,284.7,487.7,287.1],[484.7,285.6,483.7,280.6,484.5,277],
      [481.9,272,484.2,260.5,486.7,255.3]]),
    stroke([[505.7,262.1],[510.3,261,513.1,271.5,512.5,276.8],
      [505.7,278.4,501,266.7,505.7,262.1]]),
    stroke([[543.9,168.2],[551,167.7,557.3,172.1,560.3,176.7],[570.8,174.7],
      [564.1,180.1,556.4,186.8,546.9,189.2],[527.7,195.3],[529.4,191.5,545.1,180,548.8,175.3],
      [549.4,171.8,542.8,171.8]]),
    stroke([[581.3,170.8],[587.8,169.7,589,176.8,584,182.2],
      [579.2,186.4,568.2,192.1,565.9,192],[563.4,190.7,561.7,190.8,556.5,195.1],
      [553.2,196.5,551.4,195.2,553.1,192.5],[560.2,191.1,577.8,180.3,582.5,174.8],
      [583.8,172.3,581.3,170.8]]),
    stroke([[550.5,197.7],[547.1,204,534.9,215.1,535.3,223.7],
      [539.8,226.3,546.2,214,553.7,219.7],[557,222.4,551.5,231.9,556.9,238.1],
      [558.5,241.3,552.5,239,548.6,243],[545.5,245.7,544.1,248.2,544.1,250.1],
      [547.7,250.2,552.7,242,560.5,249.6],[563.5,255.3,557,255.7,555,261.2],
      [562.4,263.6,566.7,270.1,558.9,269.8],[556.9,273.7,552.1,271.2,550,272.1],
      [543.3,271,539.6,265.1,542.4,257.8],[537.6,253.2,540.3,251.1,542.2,248.4],
      [545,242.3,546.9,229,535.2,232.3],[537.7,248.1,533.5,271.4,535.5,285],
      [532.9,283.8,531.4,284.3,530.1,287.4],[525.6,284.5,523.2,277.1,524.9,268.7],
      [527.2,251.7,527.7,230.3,530.2,222.7],[533.8,211.8,545.9,198.4,550.5,197.7]])
  ]
}

// Bake a pale face, a bright upper bevel and a deeper bronze return into
// the vertices. The standalone GLB keeps the same highlights without a sky map.
function cast(shapes){
  const geometry=new T.ExtrudeGeometry(shapes,{
    depth:4.35,curveSegments:5,bevelThickness:.94,bevelSize:1.03,bevelOffset:-.61,bevelSegments:1
  })
  const {position:p,normal:n}=geometry.attributes
  const colors=new Float32Array(p.count*3)
  const pale=new T.Color(0xffebc5),warm=new T.Color(0xf0bd64)
  const dark=new T.Color(0x713403),rim=new T.Color(0xffdf98),c=new T.Color()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(n.getZ(i)>.98){
      const gleam=.5+.5*Math.sin(y*.119+x*.019)
      c.copy(pale).lerp(warm,.11+.38*gleam+.23*(1-y/128))
    }else{
      const light=.21+.58*n.getY(i)-.24*n.getX(i)+.062*z
      c.copy(dark).lerp(rim,T.MathUtils.clamp(light,0,1))
    }
    c.toArray(colors,3*i)
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  geometry.clearGroups()
  return geometry
}

function brackets(){
  const rods=[]
  function bar(x,y,z,w,h,d){
    rods.push(new T.BoxGeometry(w,h,d).translate(x-axis,base-y,z))
  }
  for(const [l,r] of [[194,294],[365,427],[484,584]]){
    const m=(l+r)/2
    for(const x of [l,r]){
      bar(x,232,-1.7,1.25,107,1.9)
      for(const y of [205,274])bar(x,y,-4.7,1.28,1.55,5.2)
    }
    for(const y of [179,285])bar(m,y,-1.7,r-l+1.25,1.3,1.9)
  }
  // Pins through the fascia support the detached dots and short dry strokes.
  for(const [x,y] of [[217.5,264],[229,252],[251,273],[392,249],[487,270],[507,270],[552,263]])
    bar(x,y,-3.6,1.45,1.45,6.1)
  return mergeGeometries(rods)
}

// Only the bottom of the lettering is backed by a solid fascia. Project a
// soft shadow there without filling the open space between the railing bars.
function fasciaShadow(shapes){
  const map=paint(1248,120,c=>{
    c.scale(3,-3)
    c.translate(198,-40)
    c.shadowColor='#000';c.shadowBlur=14;c.shadowOffsetX=3;c.shadowOffsetY=12
    c.fillStyle='#000'
    for(const shape of shapes){
      c.beginPath()
      for(const path of [shape,...shape.holes]){
        const [start,...rest]=path.getPoints(5)
        c.moveTo(start.x,start.y)
        for(const p of rest)c.lineTo(p.x,p.y)
        c.closePath()
      }
      c.fill('evenodd')
    }
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const shade=new T.Mesh(new T.PlaneGeometry(416,40),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.33}))
  shade.name='圖書館 · 字脚投影'
  shade.position.set(10,20,-5.89)
  return shade
}

// +Z is the facade normal before the campus model turns toward the east.
export function libraryInscription(parent,width,bottom,front,night){
  const sign=new T.Group()
  sign.name='圖書館 · 正门题字'
  const scale=width/span
  sign.position.set(0,bottom,front+scale*6)
  sign.scale.setScalar(scale)
  const shapes=[...tu(),...shu(),...guan()]
  const gold=new T.MeshBasicMaterial({vertexColors:true})
  if(night){
    if(typeof document!=='undefined')sign.add(fasciaShadow(shapes))
    gold.onBeforeCompile=shader=>{
      shader.uniforms.libraryNight=night
      // The slightly uneven brass reflects a narrow strip of the horizon.
      // Its position varies with the viewer, including from the stairs below.
      const varyings='varying vec3 vSignEye; varying vec3 vSignPoint;\n'
      shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vSignEye=-mvPosition.xyz;
        vSignPoint=position;
      `)
      shader.fragmentShader=varyings+'uniform float libraryNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 eye=normalize(vSignEye);
        float x=vSignPoint.x;
        float h=vSignPoint.y+eye.y*42.+eye.x*11.+2.6*sin(.31*x)+5.*sin(.07*x);
        float band=(1.-smoothstep(0.,3.5,abs(h-48.)))*(.57+.4*sin(x*.12));
        float shine=0.5+0.5*sin(.092*h+.12*x);
        diffuseColor.rgb*=mix(vec3(.89,.84,.73),vec3(1.07,1.14,1.23),shine);
        diffuseColor.rgb*=1.-band*vec3(.18,.44,.7);
        // Warm light reflected from the hall below the lettering.
        diffuseColor.rgb+=libraryNight*vec3(.81,.46,.14)*(.66+.34*shine);
      `)
    }
  }
  const letters=new T.Mesh(cast(shapes),gold)
  letters.name='圖書館 · 立体金字'
  const support=new T.Mesh(brackets(),new T.MeshBasicMaterial({color:0xb2c2c3}))
  support.name='圖書館 · 金属背架'
  sign.add(letters,support)
  parent.add(sign)
  return sign
}
