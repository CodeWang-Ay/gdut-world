import {easePath,way} from './mesh.mjs'

// Branches meet the rendered bend. Smoothing the OSM way can move it
// several metres from a control point, especially at a right-angle turn.
function project(path,x,z){
  let best=Infinity,result
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    const u=a+t*dx,v=b+t*dz,d=(x-u)**2+(z-v)**2
    if(d<best){
      best=d
      result={point:[u,v],angle:Math.atan2(dz,dx)}
    }
  }
  return result
}
const join=(path,x,z)=>project(path,x,z).point

export function roadPlan(){
  const roads=[]
  function road(points,width,walk=1.4,tree=true,mark=false){
    const p=easePath(points,.156,2)
    roads.push({p,width,walk,tree,mark,crossings:[]})
    return p
  }
  function cross(p,...points){
    const road=roads.find(r=>r.p===p)
    for(const pt of points)road.crossings.push(project(p,...pt))
  }

  const avenue=road([[427.86,13.82],[195,-33]],10.42,1.1)
  const ringRoad=way(303328738)
  // Keep the bend between the waterfront restaurant and the campus boundary.
  ringRoad.splice(4,2,[-148.6,83],[-148.6,71.8],[-135,71.52],
    [-15,71.4],[-3,71.5],[12,70.35],[19,70.55],[46,56.5])
  const ring=road(ringRoad,7.2,1.2,true,true)
  const north=road([[129.1,-58.4],...way(496339458).slice(1,-1),[121.3,-355.4]],7.4,1.52,true,true)
  const admin=road([join(north,102,-238),...way(80936).slice(1)],6.85,1.3,true,true)
  const library=road([join(north,37.5,-14),way(64732)[0],join(ring,58.76,40.4)],6.6)
  cross(avenue,[207,-30],[317.5,-8.37])
  cross(ring,[143,-9],[-149,154],[-121,255])
  cross(north,[115,-51],[45,-17],[-86,-93],[101,-247])
  cross(library,[56,34])
  cross(admin,[149,-93],[164,-194])

  // The west shore connects the dining hall, the two dorm districts and the lake.
  const shore=road(way(64727),5.85)
  const qiaoNorth=join(shore,-287.43,74.63)
  const qin=road([qiaoNorth,join(ring,-148.58,72.49)],6.4,1.36,true,true)
  road([join(shore,-211.56,3.08),join(qin,-161,73)],4.8,.9)
  const courts=road([join(north,-93.97,-100.14),shore[0]],7.06)
  cross(shore,[-193,-91])
  cross(qin,[-155,72])
  cross(courts,[-109,-100])

  // 岚园: the road past the dining hall forks at C, then loops around the
  // dorms. Xijiang Street runs between B and C, the diagonal between A and B.
  const dining=road([...way(64739).slice(0,-1),[-264,-238]],6.56)
  const lan=road([dining.at(-1),[-289,-265],[-313,-267],[-330,-265],
    [-393,-199],[-398,-190],[-404,-146],[-405,-133],
    ...way(80942).slice(0,-1),join(shore,-227.72,18.32)],5.34,.9)
  const xijiang=road([join(lan,-402.5,-158),[-370,-159],[-337,-162],join(dining,-296,-164)],5.7,1.15)
  cross(dining,[-213,-108])
  cross(xijiang,[-355,-161])
  road([join(dining,-276,-132),[-288,-125],[-304,-118],[-317,-108],
    [-331,-94],[-339,-81],join(lan,-341,-68)],4.6,.8)
  road([dining.at(-1),[-254,-230],[-211,-188],[-201.5,-176],
    [-202.5,-141],join(dining,-206,-105)],4.5,.72)

  // 乔园: carry the north-south street past G to the west side of the courts.
  // The southwest exit and the clinic loop branch off opposite sides of G.
  const southRoad=way(303328737)
  southRoad.splice(5,0,[-218,361]) // outside the teachers' apartments
  const south=road([qiaoNorth,[-284.8,108],...southRoad.slice(1)],5.66,1.18)
  const southFields=road([join(ring,...southRoad[0]),join(south,...southRoad[1])],5.2,1)
  cross(south,[-286,219],[-285,119])
  cross(southFields,[-156,163])
  const clinic=road([shore.at(-1),[-377,107],[-382,113],[-383,124],[-385,188],
    [-383,218],[-378,227],[-367,231],[-352.2,230.56],join(south,-285.41,226.49)],5.1,1)
  road([join(clinic,-380,119.8),[-410,119],[-429,123],[-431.2,130],[-434,176],
    [-431,184],[-420,186],join(clinic,-384.5,185)],4.4,.78,false)
  // Leave room to turn in either direction before the diagonal to the boundary.
  road([join(clinic,-352.2,230.56),[-352,241],[-361,249],way(80943).at(-1),[-389.3,303.5]],5.2)
  road([join(south,-284.5,147),[-307,147]],4.2,.88,false)

  // 二期运动区: loop between the pitches and the indoor gym, with a
  // diagonal return to the south gate on the north side of the apartments.
  const hall=road([join(ring,-128.86,240.93),way(80935)[1],[-233.62,292.9]],4.9,1.3)
  road([hall[0],[-147,244],[-160,244],[-235,242.8],[-246.5,243],
    [-246.5,286],[-243,292.65],hall.at(-1)],3.8,1,false)
  const flats=road([join(south,-248,342.6),[-200,326],[-160,311.5],
    join(ring,-103,279.5)],5.1,1.12,false)
  road([join(hall,-204,293.3),[-200,303],join(flats,-193,324)],5.1,1.18,false)

  // Follow the outer wall from the north gate around the laboratory wings.
  const east=road([join(north,117.7,-333.5),[129,-333.5],[135,-338],[137,-347],
    [141,-350.2],[213,-341.7],[237,-338],[246,-334.35],[249,-327],
    [223,-176],[219,-155],[215.5,-123],[210,-94],[206,-65],[202,-58],[197,-56]],4.5,.6,false)
  road([join(east,212.52,-141),[203,-154],[149,-165],[133,-160]],4.77,.8,false)
  road([join(admin,166,-185.5),[130,-189],[115,-190],[111,-187],[101,-152],
    [95,-139],[83,-124],[74,-105],[60,-93],[44,-77],[21,-65],[-4,-60],
    [-24,-56],join(north,-43,-45)],4.5,.6,false)
  road([join(admin,163,-209),[172,-211],[178,-265],[158,-273],join(north,109,-280)],5.9,.9,false)

  // Cycle lanes at the dorm courtyard and outside the court fence.
  road([join(shore,-210,0),[-213,-47],[-233,-49]],3.2,.41,false)
  road([join(north,-94,-99),[-123,-102],[-123,-155],[-103,-165],join(north,-95,-157)],3.36,.67,false)
  // Use the open half of the outer gate and the gap at the end of the rail.
  road([join(avenue,314.6,-9),[319,-31],[329,-31],[338,-16],[419,-4]],4.5,.64,false)
  road([join(avenue,201,-32),[203,-47],[232,-41]],4.75,.65,false)
  return roads
}
