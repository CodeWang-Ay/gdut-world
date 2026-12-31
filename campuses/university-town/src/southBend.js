import {driveAxis} from './techPlan.js'
import {shoreline,toCampus,backPath,entrance} from './zhixingPlan.js'
import {CatmullRomCurve3,Vector3} from 'three'

// North-up survey. Sample each interval separately so the navigation
// anchors stay exactly on the centreline, including the footpath junction.
function trace(points,names={}){
  const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)))
  const result=[]
  for(let i=0;i<points.length-1;i++){
    const count=names[i+1]==='lakeEnd'?1:Math.ceil(curve.points[i].distanceTo(curve.points[i+1])/6)
    for(let j=0;j<count;j++){
      if(j===0&&names[i])result.push([names[i],points[i]])
      else{
        const {x,z}=curve.getPoint((i+j/count)/(points.length-1))
        result.push(['shore'+result.length,[x,z]])
      }
    }
  }
  result.push([names[points.length-1],points.at(-1)])
  return result
}
const road=trace([
  [838,888],[838,928],[839,966],[851,995],[875,1021],[872,1056],
  [863,1104],[866,1129],[886,1153],[919,1169],[952,1169],
  [988,1157],[1029,1142],[1063,1143],[1095,1148],[1121,1144],
  [1159,1129],[1199,1121],[1230,1114.8],[driveAxis,1115]
],{0:'southTrack',3:'field',4:'bridge',8:'grove',12:'lake',15:'shoreTurn',19:'lakeEnd'})
export const bendNodes=Object.fromEntries(road)
export const bendRoute=Object.keys(bendNodes).join(' ')
const smooth=points=>trace(points).map(([,p])=>p)
// The western inlet ends inside the bend. Keep its south bank on
// the water side of the pavement until the short crossing at the east.
export const southShore=smooth([
  [1238,1099],[1225,1107],[1223,1121],[1227,1152],[1226,1164],
  [1192,1171],[1184,1161],[1174,1134],[1169,1119],[1134,1131],[1099,1138],
  [1056,1131],[1024,1132],[986,1147],[951,1159],[921,1159],
  [894,1145],[876,1125],[875,1102],[885,1066],[892,1060],
  [896,1095],[903,1120],[924,1139],[949,1140],[980,1129],
  [1011,1111],[1040,1109],[1065,1100],[1054,1064],[1046,1043],
  [1060,1035],[1071,1064]
]).concat(shoreline.map(({u,v})=>toCampus([u,v])))
// Continue the same waterline around the point opposite the fountain.
export const headlandShore=[[1097,998],[1107,977],[1140,1012],[1152,993],[1111,910]]
export const forestWalk=smooth([bendNodes.bridge,[904,1028],[930,1046],
  [964,1055],[994,1053],[1029,1031],[1055,1024],[1071,1030],
  [1080,1052]]).concat(
    backPath.getSpacedPoints(9).reverse().slice(1).map(p=>toCampus([p.x,p.z])),
    [[1095,1075.13]],entrance.getSpacedPoints(4).map(p=>toCampus([p.x,p.z])),[[1106,1079]])
