import {EAST_DECK} from './eastPaths.js'
import {upperLabel} from './complexFloors.js'
import {nearCollege,northRoomAt,thirdFloorRoomAt} from './campusHallAutomation.js'
import {northWing} from './complexPlan.js'
import {floorIndex} from './complexLift.js'
import {sixthRoomAt} from './sixthRooms.js'
import {buildWestDorms} from './westDorms.js'
import {westDormHint,westFenceBlocked} from './westDormPlan.js'
import {westDiningAt,westDiningHeight,westDiningExit,westDiningRoute} from './westDiningPlan.js'
import {westDiningLevel,westDiningHint} from './westDiningStarts.js'
import {buildSplitDorms} from './splitDorms.js'
import {splitAt,splitLinkAt,splitSpots,splitDoorSpot} from './splitDormPlan.js'
import {westCourtName} from './gymWest.js'
import {gymBridge,onGymBridge,parkHeight} from './gymPark.js'
import {standApproach} from './cultureStand.js'
import {underTrackRoof} from './trackShelter.js'
import {driveAxis,techGround,techLawn,techStart} from './techPlan.js'
import {alignDriveVehicle,atDrivePier,driveRoute} from './administrationDrive.js'
import {trainingHeight,trainingExit} from './trainingHall.js'
import {bikeSurface} from './bikeSurface.js'
import {terraceHeight,terraceBikeAccess} from './libraryTerrace.js'
import {fenceObstacle} from './campusFence.js'
import {buildGroveCourts} from './groveCourts.js'
import {teachingShift} from './teachingShift.js'
import {onLecturePlaza} from './lecturePlaza.js'
import {academicBuildingAt} from './academicPlan.js'
import {westSiteAt,westPairParts} from './westDirectory.js'
import {parkName,parkOutline,onParkBridge} from './parkPlan.js'
import {buildParkScenery} from './parkScenery.js'
import {teachingSiteAt} from './teachingDirectory.js'
import {atStairFoot,upstairsAt,diningLocation,doorAt,galleryHeight as diningGalleryHeight,diningExit as secondDiningExit} from './secondDiningPlan.js'
import {groundWings} from './teachingRoads.js'
import {stadium,nantingGate,gateObstacle,groveBasket,groveVolley,cricketCoaches,cricketShed,cricketPalms} from './westRoads.js'
import {engineeringHeight,onEngineeringBridge,bridgeLocation,bridgeExit} from './engineeringBridge.js'
import {collegeEntrances,entranceLabel} from './collegeEntrances.js'
import {spineExit,spineHeight,spineLocation,onSpine,spineX,spineY,atLabFourGallery} from './academicSpine.js'
import {labExit,labHeight,onLabBridge} from './labBridge.js'
import {crossingHeight,slopeCaption} from './eastGrade.js'
import {onRing,ringHeight} from './ringDeck.js'
import {travelOffset} from './ringRoads.js'
import {secondLanding,onThirdGallery,nearThirdGallery,onWaterGallery,waterGalleryHeight,lakeLevels,administrationEnd,complexEnd} from './thirdGallery.js'
import {stepCuts,stepEast,stepHead,stepFoot} from './southPlazaGrid.js'
import {apronHeight,onApron,onTerrace,waterCourt} from './lakeCourts.js'
import {buildEastMarket,marketEntrance,marketCounter} from './eastMarket.js'
import {buildEastBridges,bridgePost,residenceRoute,onLink,residenceHeight,residenceName,atResidence,nearDormGate} from './eastBridges.js'
import {campusGates,nearCampusGate,atGatePassage,campusGateObstacle} from './campusGates.js'
import {buildCampusGates} from './eastGates.js'
import {alignNortheastVehicle,northeastDistance,northeastRoute} from './northeastAccess.js'
import {eastName,marketSite,clinic,clinicWings,clinicCars} from './eastDirectory.js'
import * as T from 'three'
import {buildLandscape,campusTrees} from './campusLandscape.js'
import {campusExterior} from './campusExterior.js'
import {streets} from "./campusStreets.js"
import {blocks,specials,tennisRows,terraceTennis,paintedCourt,inPond,inside,boundary,hits,junctions,nearestLane,routeTo,lakesidePath,onVillageStreet,atNantingPassage,onCampusRoad,onRingRoad,onRingMedian,techRoadAt} from './campusPlan.js'
import {buildHoops} from './hoops.js'
import {sixth,balconyStart,frontBalconyStart,onSixthBalcony,cornerStart,onCornerDeck} from './complexSixth.js'
import {buildCampusHalls} from './campusHalls.js'
import {poolDrive} from './poolDrive.js'
import {drivingMode,roadPose} from './drivingMode.js'
import {buildRides,vehicleFits} from './rides.js'
import {streetParking} from './streetParking.js'
import {buildParkingBays,inParkingBay} from './parkingBays.js'
import {emblemSpots} from './emblemSpots.js'
import {goldEmblems} from './goldEmblems.js'
import {emblemHunt} from './emblemHunt.js'
import {buildRowing} from './rowing.js'
import {westDockAt,westDockExit,westHeight,buildWestDocks} from './westLake.js'
import {libraryDock,libraryDockExit,libraryDockHeight,buildLibraryDock} from './libraryDock.js'
import {buildCampusLife} from './campusLife.js'
import {studentSurface} from './studentFooting.js'
import {skyDome} from './plaza.js'
import {buildPavilion,nearPavilion,pavilionSurface} from './zhixingPavilion.js'
import {buildFlowerBridge,flowerHeight,flowerBarrier} from './flowerBridge.js'
import {trackAccessName} from './trackAccess.js'
import {buildGymDeck} from './gymDeck.js'
import {buildCultureDistrict,inCulture,routeHeight} from './cultureDistrict.js'
import {buildAdministration} from './administration.js'
import {buildAdministrationInterior} from './administrationInterior.js'
import {buildSouthSteps} from './southSteps.js'
import {buildSouthLake} from './southLake.js'
import {buildSouthAnnex} from './southAnnex.js'
import {buildSouthPost,postRoute,shelterX} from './southPost.js'
import {buildInletBridges,inletHeight} from './inletBridges.js'
import {buildSouthCourt,atAdminDoor,onFootbridge,onLookout} from './southCourt.js'
import {buildPinkGrove} from './pinkGrove.js'
import {onBlossomDeck} from './blossomDeck.js'
import {groveGround,groveStart,groveBackdrop,inPinkGrove} from './pinkGrovePlan.js'
import {buildWorldCrossing} from './worldCrossing.js'
import {atCrossing,crossingName,challengeKerb} from './crossingPlan.js'
import {onStreetTurn} from './streetJunctions.js'
import {onGateTurn} from './gateJunctions.js'
import {onEastMouth} from './eastMouth.js'
import {buildEastCrossing} from './eastCrossing.js'
import {schoolZone} from './valleyPlan.js'
import {onCrossingBridge} from './crossingBridge.js'
import {valleyBridgeExit} from './valleyBridge.js'
import {valleyStop} from './valleyEntrance.js'
import {buildInnovationValley} from './innovationValley.js'
import {teachingAccess} from './twinTeaching.js'
import {buildEastArcade} from './eastArcade.js'
import {buildEngineeringQuad} from './engineeringQuad.js'
import {buildLibraryGrounds,plazaHeight} from './libraryGrounds.js'
import {atLakeSteps,onGrovePath,gardenBridge,shoreSteps} from './libraryGardenPlan.js'
import {buildEast} from './east.js'
import {STOREY,within,inPassage} from './eastPaths.js'
import {buildEastNorth} from './eastNorth.js'
import {northAt,nearNorthLink,northSpots} from './northDormPlan.js'
import {buildCampusDorm,dormX,frontageZ,localDormZ} from './campusDorm.js'
import {adminPlazaWalk,buildingLinks,continuation,parkLinks} from './campusLinks.js'
import {buildCampusLibrary} from './campusLibrary.js'
import {buildSportsHill} from './sportsHill.js'
import {buildSportsFence} from './sportsFence.js'
import {buildSouthFields} from './southFields.js'
import {westApproach,atSport,inHill,hillHeight,sportsName} from './sportsPlan.js'
import {sportsPaths,sportsWalks,sharedCourtPath} from './sportsWalk.js'
import {buildCampusPlaces} from './campusPlaces.js'

const byLibrary=(x,z)=>Math.abs(x-1115)<47&&Math.abs(z-726.2)<54
const groundBlocks=blocks.flatMap(b=>b===clinic?clinicWings:b[4]==='research'?techGround(b):westPairParts(b)??groundWings(b))
// Both east balconies overhang the west pavement. At street level only
// the recessed plinths and piers occupy the approach to 创新大道.
function lakeFootprint([x,z,w,d,name]){
  const west=x-w/2,east=driveAxis-5
  return [(west+east)/2,z,east-west,d,name]
}
const hard=[...groundBlocks.filter(b=>!['auditorium','culture','shop'].includes(b[4])),lakeFootprint(specials[7]),specials[8],
  ...cricketCoaches,cricketShed,...cricketPalms.map(([x,z])=>[x,z,.59,.59])]
const distance=(x,z,o)=>Math.hypot(x-o.x,z-o.z)
const roadClear=(x,z,r,lane)=>lane.d<=lane.s.width/2+(lane.s.perimeter?0:2)-r
// The diagonal service road skirts the recessed corner behind the kitchen.
// Exclude that corner from both the vehicle footprint and indoor controls.
const behindKitchen=(x,z,r=0)=>x>1107+r&&z<115-r
const northOffices=[1207+(northWing.west+northWing.east)/2,997+(northWing.groundFront-northWing.groundDepth)/2,
  northWing.east-northWing.west,northWing.groundFront+northWing.groundDepth]
const closedToVehicles=[specials[0],lakeFootprint(specials[1]),northOffices,...specials.slice(2,6),groveBasket,groveVolley]
// Ground-level courts and the library undercroft have pedestrian openings.
const closedToCars=[specials[6],...tennisRows,terraceTennis,paintedCourt,specials[16]]
const isCar=kind=>kind==='car'||kind==='offroad'
// null is a railing, undefined is normal terrain, a number is a walkable deck.
function pierHeight(x,z,r=0){
  if(x<220&&z>315&&z<426)return westHeight(x,z,r)
  if(x>1105&&x<1125&&z>808&&z<826)return libraryDockHeight(x,z,r)
}
export function outdoor(x,z,r=.25,kind=null,ground=0,staticParking=true){
  const pier=pierHeight(x,z,r)
  if(pier!==undefined)return !kind&&pier!==null
  if(ground<.24&&(atDrivePier(x,z,r)||westFenceBlocked(x,z,r)))return false
  if(pavilionSurface(x,z,r)===null||kind&&nearPavilion(x,z,3+r))return false
  if(kind&&inPinkGrove(x,z))return false
  if(bridgePost(x,z,r)||waterCourt(x,z,r))return false
  const ring=onRingRoad(x,z,r,kind==='car')
  if(ring&&onRingMedian(x,z,r))return false
  if(!ring&&!inside(x,z,boundary)&&!atGatePassage(x,z,r)&&!atNantingPassage(x,z,r)&&
      !onVillageStreet(x,z,r)&&!onGateTurn(x,z,r))return false
  if(flowerBarrier(x,z,r)||Math.hypot(x-stadium.x,z-stadium.z)<stadium.radius+r)return false
  if(gateObstacle(x,z,r)||campusGateObstacle(x,z,r)||fenceObstacle(x,z,r))return false
  const bridge=onParkBridge(x,z,r)
  if(bridge!==undefined)return bridge&&!isCar(kind)
  if(flowerHeight(x,z))return !isCar(kind)||roadClear(x,z,r,nearestLane(x,z))
  const inlet=inletHeight(x,z,r)
  if(inlet!==undefined)return !kind&&inlet!==null
  if(!kind&&(onApron(x,z,r)||onTerrace(x,z,r)||atAdminDoor(x,z,r)||onFootbridge(x,z,r)||onLookout(x,z,r)))return true
  if(hard.some(a=>hits(x,z,a,r))||staticParking&&clinicCars.some(a=>hits(x,z,a,r)))return false
  if(kind&&westDiningHeight(x,z,0,r,staticParking)!==undefined)return false
  if(kind&&closedToVehicles.some(a=>hits(x,z,a,r)&&(a[4]!=='一饭'||!behindKitchen(x,z,r))))return false
  if(kind&&(atSport('north',x,z,r)||hillHeight(x,z)>.04))return false
  if(kind&&z>gymBridge.head&&parkHeight(x,z)>0)return false
  if(isCar(kind)){
    // Preserve all existing lanes, including bridges across water. Away
    // from them the car's tyre and bumper probes must stay on dry ground.
    const road=ring||onCampusRoad(x,z,r)||onStreetTurn(x,z,r)||onEastMouth(x,z,r)||challengeKerb(x,z)?.distance>=r
    if(road||kind==='car')return road
    if(closedToCars.some(a=>hits(x,z,a,r)))return false
    return !inPond(x,z)&&!inPond(x-r,z)&&!inPond(x+r,z)&&!inPond(x,z-r)&&!inPond(x,z+r)
  }
  if(!ring&&inPond(x,z)&&!hits(x,z,specials[1])&&!roadClear(x,z,r,nearestLane(x,z)))return false
  return true
}

export function buildCampus(scene,noise,camera=new T.PerspectiveCamera()){
  const sky=skyDome(scene,noise)
  const terrain=buildLandscape(scene)
  const park=buildParkScenery(scene),parkRoute=parkLinks()
  campusExterior(scene)
  const east=buildEast(scene,camera,sky.material.uniforms.night),dorm=buildCampusDorm(scene,east)
  const prepareWest=buildWestDorms(scene,east.rooms)
  const prepareSplit=buildSplitDorms(scene,east.rooms)
  const prepareNorth=buildEastNorth(scene,east.rooms)
  const prepareParking=buildEastBridges(scene,east.eastStair,east.rooms)
  const market=buildEastMarket(scene)
  dorm.spots.push(...[marketEntrance,marketCounter].map(spot=>({...spot,routeKey:'market'})),...northSpots,...splitSpots,splitDoorSpot)
  const origin={x:dormX,z:frontageZ}
  east.frontage.position.set(origin.x,0,origin.z)
  const onFrontage=(x,z)=>x>1038&&x<1151&&z>=104&&z<217
  const atDining=(x,z)=>x>1074&&z>=104&&z<157&&!behindKitchen(x,z)&&
    (x<1135||x<1136.8&&z>137.4&&z<151.55)
  const onStreet=(x,z)=>x>1053&&x<1152&&z>=157&&z<173.62
  const crossing=buildEastCrossing(scene),core=buildInnovationValley(scene)
  const arcade=buildEastArcade(scene),engineering=buildEngineeringQuad(scene)
  const {labInteriors}=engineering
  const valley=teachingAccess(core,arcade.twins)
  const paving=bikeSurface(plazaHeight)
  const library=buildCampusLibrary(scene,noise,sky.material.uniforms.night,paving),grounds=buildLibraryGrounds(scene)
  const culture=buildCultureDistrict(scene),gym=buildGymDeck(scene)
  const groveBlocked=buildGroveCourts(scene)
  const hill=buildSportsHill(scene),fence=buildSportsFence(scene),fields=buildSouthFields(scene)
  buildAdministration(scene)
  const administration=buildAdministrationInterior(scene)
  buildFlowerBridge(scene)
  buildInletBridges(scene)
  const gardenBlocked=buildPavilion(scene)
  const post=buildSouthPost(scene)
  const gate=buildSouthCourt(scene,buildSouthSteps(scene))
  buildWestDocks(scene)
  buildLibraryDock(scene)
  const rowing=buildRowing(scene,sky.material.uniforms.night)
  const annex=buildSouthAnnex(scene),lake=buildSouthLake(scene,sky.material.uniforms.night,noise,camera,rowing.fleet)
  for(const {x,z,w,d,y} of east.street.paving)paving.add(x+origin.x,z+origin.z,w,d,y)
  const details=streets(scene,paving),northeastPost=buildCampusGates(scene,campusGates,paving)
  const crossroads=buildWorldCrossing(scene,paving)
  const blossoms=buildPinkGrove(scene,sky.material.uniforms,camera)
  const trees=campusTrees(scene,[...crossroads.trees,...valley.courtyardTrees,...grounds.trees,...annex.gardenTrees,...culture.trees,...groveBackdrop])
  const hoops=buildHoops(scene),halls=buildCampusHalls(scene)
  const emblems=emblemHunt(goldEmblems(scene,emblemSpots))
  const rides=buildRides(scene,paving.lift,rowing,sky.material.uniforms.night,emblems)
  const life=buildCampusLife(scene,studentSurface(paving))
  const {spots,places,spotByKey,departure,course,lapStart}=buildCampusPlaces(halls.spots,hoops.spots)
  const routeGroup=new T.Group()
  scene.add(routeGroup)
  const arrows=new T.InstancedMesh(new T.BoxGeometry(1,.024,1),
    new T.MeshBasicMaterial({color:'#ffcb51',transparent:true,opacity:.91,depthWrite:false}),96)
  arrows.frustumCulled=false;routeGroup.add(arrows);arrows.count=0
  let goal=null,path=[],progress=0,last=null,notice='',turn=0
  const marker=new T.Object3D()
  function guide(spot){
    // A quick jump faces the building. On foot, continue all the way
    // through the plaza or up to the grandstand's top concourse.
    if(spot?.trail)goal=spot
    else if(spot?.gateRegion)goal={...spot,name:spot.label,x:junctions[spot.key][0],z:junctions[spot.key][1]}
    else if(spot?.key==='art')goal={...spot,x:junctions.art[0],z:junctions.art[1]}
    else if(spot?.key==='art2')goal={...spot,x:910,z:546,ground:3.92}
    else if(spot?.key==='stand')goal={...spot,x:691.55,z:532,ground:7.2}
    else if(spot?.key==='dorm')goal={...spot,...dorm.spots[2],name:'东八一楼走廊'}
    else if(spot?.key==='lib')goal={...spot,...library.spots[0],name:'图书馆中庭'}
    else goal=spot
    path=spot?.lap?(spot.nextPath?spot.nextPath(spot):course.slice(1)):[]
    last=null;arrows.count=0;notice=''
  }
  // Continue from the nearest segment of a footpath, including when the
  // player approaches the same steps from the upper terrace.
  const hillTrails=sportsPaths(junctions,spotByKey.get('a')),routeOnHill=sportsWalks(hillTrails,junctions)
  const [x,z]=westApproach[0]
  const westTrails={}
  for(const key of ['a','southTrack']){
    westTrails[key]=[junctions.afield,westApproach[0],...routeOnHill({x,z},key)]
  }
  const links=buildingLinks(dorm,library,routeOnHill)
  const upSteps=adminPlazaWalk(spotByKey.get('south'),spotByKey.get('admin'))
  const downSteps=upSteps.toReversed()
  const approaches={
    ...hillTrails,
    valley:[junctions.valley,valleyStop],
    dorm:[junctions.dorm,...dorm.route({x:1155,z:207,ground:0},true)],
    market:[junctions.market,[marketEntrance.x,marketEntrance.z]],
    canteen:[junctions.canteen,[1106,158]],
    under:[junctions.under,[1000,409]],
    auto:[junctions.auto,[1243,997]],
    admin:[junctions.admin,[driveAxis,upSteps[0][1]],...upSteps.slice(1)],
    south:[junctions.south,upSteps[0]],
    art2:[junctions.art2,[1000,546],[910,546]],
    gym:[junctions.gym,[629,549]],
    stand:[junctions.stand,[780,532],...standApproach],
    bridge:[...lakesidePath,[1132,1079],[1132,1074.42]]
  }
  function navigation(p,message){
    if(!goal)return
    const direct=goal.key==='eastEntry'?northeastDistance(p):distance(p.x,p.z,goal)
    // Check arrival on every step, including the last metre of a walking
    // route. Pathfinding itself can wait until the player moves farther.
    if(!goal.lap&&!rides.kind&&direct<.8&&Math.abs((p.ground??0)-goal.ground)<1){
      message('已到达'+(goal.via||goal.name))
      guide(null)
      return
    }
    if(last&&last.ride===rides.kind&&Math.hypot(p.x-last.x,p.z-last.z)<(rides.kind?1.5:.36))return
    last={x:p.x,z:p.z,ride:rides.kind}
    if(goal.nextPath){
      path=goal.nextPath(p)
      if(!path.length)return guide(null)
      if(goal.free)path=northeastRoute(p,postRoute(p,driveRoute(p,path)))
      return drawRoute(p)
    }
    if(goal.lap){
      while(path.length&&Math.hypot(p.x-path[0][0],p.z-path[0][1])<10){
        goal.onGate?.(p)
        path.shift()
      }
      if(!path.length){
        guide(null)
        message('已回到南门，环校一圈完成')
        return
      }
      return drawRoute(p)
    }
    // At the destination, keep following the entrance path instead of routing
    // the player back out of the dorm or down the stairs just climbed.
    if(goal.trail&&!rides.kind){
      // The east stair approach shares its map coordinates with the gallery.
      // A walker on the sloped street is on level zero of the route.
      const walker=goal.key==='qCross'&&p.ground&&p.ground===crossingHeight(p.x,p.z)?{...p,ground:0}:p
      const remaining=westDiningRoute(p,goal)||continuation(walker,goal.trail,true)
      if(remaining){
        path=remaining
        return drawRoute(walker,true,true)
      }
    }
    // The nearest garden path from a corner of the landing can be on the
    // other side of the rail. First take the narrow ramp to the promenade.
    if(!rides.kind&&goal.key!==libraryDock.id){
      const ashore=libraryDockExit(p)
      if(ashore){
        path=ashore
        drawRoute(p,true,true)
        notice='沿栈道上岸'
        return
      }
    }
    const viaWest=westTrails[goal.key]&&(p.x<834&&p.z>606||p.x<865&&p.z>757)
    const raised=onRing(p.x,p.z,p.ground)
    const parkLeg=parkRoute(p,goal,walk,raised?'car':rides.kind)
    const destination=goal.dockRoad||parkLeg?.key||(viaWest?'afield':hillTrails[goal.key]?'canopy':goal.key)
    const end=junctions[destination],d=Math.hypot(p.x-end[0],p.z-end[1])
    const court=goal.key==='b'?specials[2]:goal.key==='c'?specials[3]:null
    const onDeck=p.ground>4&&p.z>1048&&p.z<stepHead
    const descending=goal.key==='south'&&(onDeck||p.z>=stepHead&&p.z<stepFoot+20&&p.x>stepCuts[0]&&p.x<stepCuts[1])
    const ascending=goal.key==='admin'&&p.z>=stepFoot&&p.x>upSteps[1][0]
    const lib=!rides.kind&&goal.key==='lib'?links.toLibrary(p,walk):null
    const entering=goal.key==='dorm'&&dorm.inside(p.x,p.z,p.ground)
    const valley=goal.key==='valley'&&!rides.kind&&p.x>786&&p.x<1240&&
      (p.z<462||Math.abs(p.x-1127)<11&&p.z<=valleyStop[1])
    const trail=goal.trail||parkLeg?.trail||lib?.trail||(viaWest?westTrails[goal.key]:valley?links.valley(p):approaches[goal.key])
    const under=goal.key==='admin'&&p.ground<.06&&p.z<1133
    const crossCourt=!rides.kind&&sharedCourtPath(p,goal.key,walk)
    const shortcut=!rides.kind&&(lib||hillTrails[goal.key])&&links.shortcut(p,goal.key,walk)
    const sports=!rides.kind&&!crossCourt&&!shortcut&&routeOnHill(p,goal.key,walk)
    const dormLink=!rides.kind&&residenceRoute(p,goal.key==='dorm')
    const viaBridge=dormLink&&goal.key==='dorm'&&dormLink.at(-1)[2]===EAST_DECK
    if(viaBridge){
      const [x,z,ground]=dormLink.at(-1)
      dormLink.push(...(dorm.route({x,z,ground},true)??[]))
    }
    const local=parkLeg?.local||(viaBridge?dormLink:crossCourt||shortcut||lib?.local||(entering?dorm.route(p,true):sports&&p.x>=810&&hillTrails[goal.key]?sports:null))
    const diningExit=!rides.kind&&atDining(p.x,p.z)&&east.canteen.path(p.x-1106,p.z-149.85,p.ground)
      ?.map(([x,z,y])=>[x+1106,z+149.85,y])
    const leavingMarket=!rides.kind&&market.path(p)
    const leavingBridge=!rides.kind&&!local&&(labInteriors.exit(p)||bridgeExit(p)||spineExit(p)||labExit(p)||valleyBridgeExit(p)||trainingExit(p)||secondDiningExit(p)||westDiningExit(p))
    const leavingDock=!rides.kind&&!local&&westDockExit(p)
    const exit=parkLeg?.exit||leavingBridge||leavingDock||!rides.kind&&!local&&(dormLink||diningExit||leavingMarket||sports||links.leave(p,goal,walk))
    const outsideDorm=goal.key==='dorm'&&(p.x<1145.8||Math.abs(p.z-207)>2.2)
    const rest=!goal.trail&&!raised&&!exit&&!rides.kind&&trail&&!under&&!outsideDorm&&continuation(p,descending?downSteps:ascending?upSteps:trail)
    const near=!raised&&(goal.ringRoad?direct<travelOffset+1:goal.gateRegion?d<3:rides.kind?d<17:!!local||!!rest||(!trail&&!exit&&(d<17||(court?hits(p.x,p.z,court,3):direct<52))))
    const key=lib?.key||(valley?'art':destination)
    if(local)path=local
    else{
      const [x,z]=exit?.length?exit.at(-1):[p.x,p.z]
      if(near)path=[]
      else{
        const road=routeTo(x,z,key,raised?p.ground:0,!!rides.kind)
        // Snapping to the centreline at every turn can point backwards
        // after the player has rounded a corner by less than a metre.
        while(road.length>1&&Math.hypot(road[0][0]-x,road[0][1]-z)<1.15)road.shift()
        path=[...(exit||[]),...road]
      }
      if(trail&&!rides.kind)path.push(...(rest||trail.slice(1)),...(lib?.inside||[]))
    }
    // On foot use the open gate, then the lane between rows of hoops.
    // A straight line to a player can cross the fence or a second player.
    if(!rides.kind&&court&&!crossCourt){
      const [x,z,w,h]=court
      if(goal.key==='b'){
        const sideZ=junctions.b[1]
        if(!near||p.x>x+w/2+1)path.push([x+w/2,sideZ])
        if(!near||p.x>x+2)path.push([x,sideZ])
      }else{
        if(!near||p.z>z+h/2+1)path.push([x,z+h/2])
        if(!near||p.z>z+2)path.push([x,z])
      }
    }
    if((crossCourt||!trail&&!local)&&!rides.kind)path.push([goal.x,goal.z])
    path=northeastRoute(p,postRoute(p,driveRoute(p,path)))
    const close=near||leavingBridge||leavingDock||dormLink||diningExit||leavingMarket||!rides.kind&&(dorm.inside(p.x,p.z,p.ground)||byLibrary(p.x,p.z))
    drawRoute(p,close,near,leavingBridge,onDeck,dormLink)
  }
  function drawRoute(p,close,near,leavingBridge,onDeck,dormLink){
    const points=[[p.x,p.z,p.ground],...path]
    let n=0,m=0,dir=null
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j]
      const L=Math.hypot(u-x,v-z)
      if(L<.05)continue
      const a=Math.atan2(u-x,v-z)
      // The west dining stairs turn across a short half-landing. Keep an
      // arrow on the turn before pointing back down the opposite flight.
      const hall=close&&westDiningAt(x,z)
      if(dir===null&&(L>(hall ? .45 : 2.4)||j===points.length-1))dir=a+Math.PI
      const ramp=onGymBridge(...points[j-1])||onRing(...points[j-1])||onRing(...points[j])
      const spacing=hall?Math.min(L,2.4):close?2.4:6
      const underpass=goal.key==='qCross'&&!points[j-1][2]&&points[j][2]===0
      if(!near||!rides.kind)for(let t=spacing/2;t<L-.46&&n<94;t+=spacing){
        const px=x+(u-x)*t/L,pz=z+(v-z)*t/L
        // On a race loop a later leg may run right past the current turn.
        if(goal.nextPath?m+t>145:Math.hypot(px-p.x,pz-p.z)>145)break
        const upper=onDeck||goal.key==='admin'&&j>=points.length-3
        const y=(goal.trail&&points[j][2]!=null||leavingBridge&&j<=leavingBridge.length||ramp||byLibrary(px,pz)&&Math.max(points[j-1][2]??0,points[j][2]??0)>4.9)?
          (points[j-1][2]??0)*(1-t/L)+(points[j][2]??0)*t/L:
          pierHeight(px,pz)||groveGround(px,pz)||inletHeight(px,pz)||pavilionSurface(px,pz)||crossingHeight(px,pz)||flowerHeight(px,pz)||
          (!rides.kind&&!upper&&apronHeight(px,pz))||(!rides.kind&&gate.inZone(px,pz)?gate.arrowY(px,pz,upper?4.6:0):
          !rides.kind&&inCulture(px,pz)?routeHeight(px,pz):
          !rides.kind&&byLibrary(px,pz)?(library.height(px,pz,points[j][2]??4.9)??0):
          !rides.kind&&(pz<220||dormLink&&pz<340)?(points[j-1][2]??0)*(1-t/L)+(points[j][2]??0)*t/L:grounds.height(px,pz)||hillHeight(px,pz))
        for(const side of [-1,1]){
          const mx=px+side*.32*Math.cos(a),mz=pz-side*.32*Math.sin(a),yaw=a-side*.91
          let base=y,rise=0
          if(underpass){
            // Each arm of the arrow crosses the bank at a different angle.
            const dx=.495*Math.sin(yaw),dz=.495*Math.cos(yaw)
            const back=crossingHeight(mx-dx,mz-dz),front=crossingHeight(mx+dx,mz+dz)
            base=Math.max((back+front)/2,crossingHeight(mx,mz))
            rise=front-back
          }
          marker.position.set(mx,base+.145,mz)
          marker.rotation.set(-Math.atan2(rise,.99),yaw,0,'YXZ')
          marker.scale.set(.19,1,Math.hypot(.99,rise));marker.updateMatrix()
          arrows.setMatrixAt(n++,marker.matrix)
        }
      }
      m+=L
    }
    arrows.count=n;arrows.instanceMatrix.needsUpdate=true
    turn=dir??p.yaw;progress=Math.round(m)
    notice=near&&rides.kind?'已到路边，按 E 下车':progress+' 米'
  }
  // Connect the marked parking courts to their adjacent roads. Keep the
  // normal building, water and tree checks, even inside a parking aisle.
  const inLot=(x,z)=>x>=1262&&x<=1340&&z>=929&&z<=1094||
    x>=1021&&x<=1048&&z>=60&&z<=84||x>=797&&x<=820&&z>=234&&z<=303||
    x>=946&&x<=1000&&(z>=448&&z<=477||z>=550&&z<=605)
  let parking
  const allowed=(kind=null)=>(x,z,r=.235,previous=0)=>{
    if(kind){
      if(!driving.racing&&parking?.blocked(x,z,r,previous))return false
      if(isCar(kind)){
        const drive=poolDrive(x,z,previous,r,false)
        if(drive!==undefined)return drive!==null
      }
      const deck=ringHeight(x,z,previous,r)
      if(deck!==undefined)return deck!==null
      // East dorms have open bicycle aisles at ground level. Use the
      // walking geometry there so the racks, fences and stairs stay solid.
      if(kind==='bike'&&parking&&!driving.racing&&previous===0&&x>1060&&z<350&&
          (dorm.inside(x,z)||atResidence(x,z)))return walkHeight(x,z,0,r)===0
      if(market.inside(x,z)||market.height(x,z,0,r)===null)return false
      const access=kind==='bike'?terraceBikeAccess(x,z,r):undefined
      if(!(access??(grounds.height(x,z)<=.06)))return false
    }
    const mode=kind==='car'&&!driving.racing&&(inLot(x,z)||inParkingBay(x,z))?'offroad':kind
    if(post.blocked(x,z,r)||northeastPost.blocked(x,z,r)||!outdoor(x,z,r,mode,previous,false)||annex.blocked(x,z,r,previous))return false
    if(fence.blocked(x,z,r)||hill.blocked(x,z,r)||fields.blocked(x,z,r))return false
    if(blossoms.blocked(x,z,r)||crossroads.blocked(x,z,r))return false
    if(grounds.blocked(x,z,r)||crossing.blocked(x,z,r)||valley.blocked(x,z,r)||arcade.blocked(x,z,r)||engineering.blocked(x,z,r))return false
    if(onFrontage(x,z)){
      // The open passage under East 8's bridge shares the dorm footprint.
      if(kind&&(atDining(x,z)||!inPassage(localDormZ(z))&&dorm.height(x,z,0,r)!==undefined))return false
      if(within(x-origin.x,z-origin.z,east.street.colliders,r))return false
    }
    if(kind&&byLibrary(x,z)&&library.height(x,z,0,r)!==0)return false
    if(kind&&gym.height(x,z,0,r)!==undefined)return false
    if(kind&&inCulture(x,z)){
      const y=culture.height(x,z,0,r)
      if(y===null||y>.06)return false
    }
    if(kind&&gate.inZone(x,z)){
      const y=gate.height(x,z,0,r)
      if(y===null||y>.05)return false
    }
    if(gardenBlocked(x,z,r)||groveBlocked(x,z,r)||trees.blocked(x,z,r)||park.blocked(x,z,r))return false
    return !halls.blocked(x,z,r,previous)&&!hoops.blocked(x,z,r)
  }
  const free=allowed(),roadCar=allowed('car'),offroadCar=allowed('offroad'),bike=allowed('bike')
  function alignVehicle(point){
    alignDriveVehicle(point)
    post.alignVehicle(point)
    alignNortheastVehicle(point)
  }
  const driving=drivingMode(rides,roadCar,offroadCar,alignVehicle)
  buildParkingBays(scene,paving)
  parking=streetParking(scene,rides,(kind,...args)=>(kind==='bike'?bike:roadCar)(...args),paving.lift)
  function walkHeight(x,z,ground=0,r=.235){
    if(parking.blocked(x,z,r,ground))return null
    const pier=pierHeight(x,z,r)
    if(pier!==undefined)return pier
    const admin=administration.height(x,z,ground,r)
    if(admin!==undefined)return admin
    const college=halls.complexHeight(x,z,ground,r)
    if(college!==undefined)return college
    const deck=ringHeight(x,z,ground,r)
    if(deck!==undefined)return deck
    const school=valley.height(x,z,ground,r)
    if(school!==undefined)return school===0&&arcade.blocked(x,z,r)?null:school
    const gallery=diningGalleryHeight(x,z,ground,r)
    if(gallery!==undefined)return gallery
    const westDining=westDiningHeight(x,z,ground,r,false)
    if(westDining!==undefined)return westDining
    const stair=trainingHeight(x,z,ground,r)
    if(stair!==undefined)return stair
    const roomFloor=labInteriors.height(x,z,ground,r)
    if(roomFloor!==undefined)return roomFloor
    const skywalk=engineeringHeight(x,z,ground,r,engineering.computerLift)
    if(skywalk!==undefined)return skywalk
    const spine=spineHeight(x,z,ground,r)
    if(spine!==undefined)return spine
    const lab=labHeight(x,z,ground,r)
    if(lab!==undefined)return lab
    const residence=residenceHeight(x,z,ground,r,east.rooms)
    if(residence!==undefined)return residence
    // The upper walk crosses the lake and the ground-floor hall colliders.
    const waterLink=waterGalleryHeight(x,z,ground,r)
    if(waterLink!==undefined)return waterLink
    if(secondLanding(x,z,ground)||nearThirdGallery(x,z,ground))return gate.height(x,z,ground,r)
    const level=gym.height(x,z,ground,r)
    if(level!==undefined)return level
    if(!free(x,z,r,ground))return null
    // The curved waterfront straddles the hall and south court zones.
    const landing=apronHeight(x,z,r)
    if(landing!==undefined)return landing
    const bridge=inletHeight(x,z)||groveGround(x,z)||crossingHeight(x,z)||flowerHeight(x,z)
    if(bridge)return bridge
    const shop=market.height(x,z,ground,r)
    if(shop!==undefined)return shop
    if(onFrontage(x,z)){
      const floor=dorm.height(x,z,ground,r)
      if(floor!==undefined)return floor
      if(atDining(x,z))return east.groundAt(x-origin.x,z-origin.z,ground)
    }
    if(inHill(x,z))return pavilionSurface(x,z)||hillHeight(x,z)
    const garden=pavilionSurface(x,z)||grounds.height(x,z)
    if(garden)return garden
    // Navigation samples the floor through a closed gate. Walking must
    // also clear the moving leaves of the selected lane.
    if(byLibrary(x,z))return library.gates.blocked(x,z,ground,r)?null:library.height(x,z,ground,r)
    if(inCulture(x,z))return culture.height(x,z,ground,r)
    if(!gate.inZone(x,z))return halls.onLevel({x,z,ground})
    return gate.height(x,z,ground,r)
  }
  const walk=(x,z,r=.235,ground=0)=>walkHeight(x,z,ground,r)!==null
  function clearArrival(p){
    // A saved parking place can coincide with a map destination or spawn.
    if(driving.racing||!parking.blocked(p.x,p.z,.25,p.ground))return
    for(let d=.55;d<6;d+=.45)for(let i=0;i<16;i++){
      const a=p.yaw+i*Math.PI/8,x=p.x+d*Math.cos(a),z=p.z-d*Math.sin(a)
      const h=walkHeight(x,z,p.ground,.28)
      if(Number.isFinite(h)&&Math.abs(h-p.ground)<.3){
        Object.assign(p,{x,z,ground:h})
        return
      }
    }
  }
  function reset(at,from){
    if(from)parking.park(from,rides.parkedPose)
    administration.reset()
    engineering.computerLift.reset(at)
    labInteriors.reset(at)
    post.reset();northeastPost.reset();rides.reset();halls.reset(at);hoops.reset();fields.reset();guide(null)
  }
  function getOff(p){
    const pose=rides.parkedPose,before={...p}
    const ok=rides.dismount(p,walk)
    if(ok){
      p.ground=walkHeight(p.x,p.z,before.ground,.28)??p.ground
      parking.park(before,pose)
    }
    last=null;return ok
  }
  function ride(type,p,pickup){
    if(rowing.active)return false
    if(type===rides.kind)return getOff(p)
    if(rides.kind&&!getOff(p))return false
    if(!pickup&&(westDiningAt(p.x,p.z)||schoolZone(p.x,p.z)&&valley.location(p)))return false
    if(!pickup&&(labInteriors.owns(p)||onGymBridge(p.x,p.z,p.ground)||upstairsAt(p.x,p.z,p.ground)||onEngineeringBridge(p.x,p.z,p.ground)||onSpine(p.x,p.z,p.ground)||onLabBridge(p.x,p.z,p.ground)||onLink(p.x,p.z,p.ground)||atResidence(p.x,p.z)))return false
    const onRamp=type==='bike'&&terraceBikeAccess(p.x,p.z,.36)&&p.ground===terraceHeight(p.x,p.z)
    const gateBike=type==='bike'&&nearDormGate(p.x,p.z)
    const entry=market.inside(p.x,p.z)?junctions.market:!gateBike&&dorm.inside(p.x,p.z,p.ground)?junctions.dorm:atDining(p.x,p.z)?junctions.canteen:
      !onRamp&&byLibrary(p.x,p.z)&&p.ground>0?junctions.lib:null
    const raised=onRamp||type==='car'&&poolDrive(p.x,p.z,p.ground)!=null||onRing(p.x,p.z,p.ground)
    const road=entry&&!pickup?nearestLane(...entry):nearestLane(p.x,p.z,p.ground)
    const point={...p,ground:raised?p.ground:0}
    const can=type==='car'?driving.canDrive:bike
    const offroad=type==='car'&&driving.offroad
    const onRoad=!!entry||!raised&&p.ground>0&&p.ground!==crossingHeight(p.x,p.z)||
      !offroad&&(!can(p.x,p.z,onRamp||gateBike ? .36 : 1,p.ground)||specials.slice(0,4).some(a=>hits(p.x,p.z,a,2)))
    const id=pickup?.id??(type==='car'?rides.garageCar:'bike')
    function mount(){
      if(pickup){
        const {x,z,yaw,ground}=pickup
        Object.assign(point,{x,z,yaw,ground})
        if(vehicleFits(id,point,can)&&(vehicleFits(id,point,can,.45)||vehicleFits(id,point,can,-.45)))
          return rides.mount(type,point,can,pickup)
        // Pull a bike out of its fixed rack before seating the rider.
        if(type==='bike'){
          const quarter=Math.PI/2,aisle=Math.round(yaw/quarter)*quarter+quarter
          const headings=[p.yaw,aisle,aisle+Math.PI,yaw+quarter,yaw-quarter,yaw+Math.PI]
          for(const d of [0,.28,-.28,.56,-.56,.85,-.85]){
            for(const a of headings){
              Object.assign(point,{x:p.x+d*Math.cos(a),z:p.z-d*Math.sin(a),ground:p.ground,yaw:a})
              if(vehicleFits(id,point,can)&&vehicleFits(id,point,can,.75))
                return rides.mount(type,point,can,pickup)
            }
          }
        }
      }else if(!onRoad){
        alignVehicle(point)
        if(rides.mount(type,point,can))return true
      }
      // An indoor rack or a tight bay may only have room on the approach.
      const base=roadPose(p,road)
      for(const d of [0,3,-3,6,-6,10,-10]){
        point.x=base.x+Math.sin(base.yaw)*d;point.z=base.z+Math.cos(base.yaw)*d
        point.yaw=base.yaw;point.ground=raised?p.ground:crossingHeight(point.x,point.z)
        alignVehicle(point)
        if(rides.mount(type,point,can,pickup))return true
      }
      return false
    }
    if(!parking.take(pickup,id,mount))return false
    Object.assign(p,point)
    halls.reset();hoops.reset();last=null
    return true
  }
  function update(p,dt,message){
    administration.update(p,dt,message)
    engineering.computerLift.update(p,dt,message)
    labInteriors.update(p,dt,message)
    if(rowing.active){
      gate.update(p,dt)
      life.update(p,dt)
      return true
    }
    const active=hoops.update(p,dt,message),running=fields.update(p,dt),jogging=culture.update(p,dt)
    halls.update(p,dt,message)
    const bridge=labInteriors.owns(p)||onEngineeringBridge(p.x,p.z,p.ground)||onLink(p.x,p.z,p.ground)||onGymBridge(p.x,p.z,p.ground)||onBlossomDeck(p.x,p.z,p.ground)||onCrossingBridge(p.x,p.z,p.ground)?p.ground:
      ringHeight(p.x,p.z,p.ground)||inletHeight(p.x,p.z)||groveGround(p.x,p.z)||crossingHeight(p.x,p.z)||flowerHeight(p.x,p.z)
    const drive=rides.kind==='car'?poolDrive(p.x,p.z,p.ground):undefined
    const dining=!rides.kind?westDiningHeight(p.x,p.z,p.ground,.235,false):undefined
    const pier=!rides.kind?pierHeight(p.x,p.z):undefined
    if(pier!=null)p.ground=pier
    else if(drive!=null)p.ground=drive
    else if(dining!=null)p.ground=dining
    else if(bridge)p.ground=bridge
    else if(!rides.kind&&inHill(p.x,p.z))p.ground=pavilionSurface(p.x,p.z)||hillHeight(p.x,p.z)
    else if(!schoolZone(p.x,p.z)&&!onEngineeringBridge(p.x,p.z,p.ground)&&!onSpine(p.x,p.z,p.ground)&&!onLabBridge(p.x,p.z,p.ground)&&(rides.kind||gym.height(p.x,p.z,p.ground,.235)===undefined&&!secondLanding(p.x,p.z,p.ground)&&!onThirdGallery(p.x,p.z,p.ground)&&!onWaterGallery(p.x,p.z,p.ground)&&!gate.inZone(p.x,p.z)&&!inCulture(p.x,p.z)&&!byLibrary(p.x,p.z)&&!onFrontage(p.x,p.z)&&!market.inside(p.x,p.z)))p.ground=pavilionSurface(p.x,p.z)||grounds.height(p.x,p.z)||halls.onLevel(p)
    const byBelts=Math.abs(p.x-1086)<32&&Math.abs(p.z-154)<22
    if(byBelts)east.canteen.advance(dt)
    const barriers=post.update(p,dt,rides.speed),northeastArms=northeastPost.update(p,dt,rides.speed)
    const wind=gate.update(p,dt),traffic=crossing.update(p,dt)
    navigation(p,message)
    const carChanged=parking.focus(p)
    return life.update(p,dt)||carChanged||byBelts||barriers||northeastArms||active||running||jogging||wind||traffic||!!p.ground
  }
  function action(p,show,message,chooseAdminFloor){
    if((!rides.kind||rowing.active)&&rowing.action(p,show,message))return
    if(rides.kind)return show('下车',()=>{if(!getOff(p))message('两侧空间不足，请挪车后再下车')})
    if(administration.action(p,show,message,chooseAdminFloor))return
    if(labInteriors.action(p,show,chooseAdminFloor))return
    if(engineering.computerLift.action(p,show,chooseAdminFloor))return
    if(fields.action(p,show,message)||market.action(p,show,message)||hoops.action(p,show,message))return
    let active=false
    halls.action(p,(title,fn)=>{active=true;show(title,fn)},message,chooseAdminFloor)
    if(!active)life.action(p,show,message)
  }
  function location(p){
    if(rowing.active)return rowing.location
    const westDock=westDockAt(p.x,p.z)
    if(westDock)return westDock.name
    if(libraryDockHeight(p.x,p.z)!=null)return libraryDock.name
    const admin=administration.location(p)
    if(admin)return admin
    if(onBlossomDeck(p.x,p.z,p.ground)||onCrossingBridge(p.x,p.z,p.ground))return valley.location(p)
    if(inPinkGrove(p.x,p.z)||Math.hypot(p.x-groveStart.x,p.z-groveStart.z)<3.4)return groveStart.label
    if(atCrossing(p.x,p.z))return crossingName
    const gateSite=nearCampusGate(p.x,p.z)
    if(gateSite)return gateSite.label
    if(onGymBridge(p.x,p.z,p.ground))return '体育馆 · 公园天桥'
    if(onRing(p.x,p.z,p.ground))return p.x<638?'大学城中环西路':'大学城中环西路 · 高架'
    if(onRingRoad(p.x,p.z)){
      const {s,d}=nearestLane(p.x,p.z)
      if(s.ring&&d<s.width/2+(s.perimeter?s.verge:2))return s.name
    }
    const driveway=techRoadAt(p.x,p.z)
    if(driveway)return driveway
    if(inside(p.x,p.z,parkOutline))return parkName
    const dining=diningLocation(p)
    if(dining)return dining
    const canteen=westDiningAt(p.x,p.z)
    if(canteen)return canteen.title+' · '+westDiningLevel(p.ground)
    if(atStairFoot(p.x,p.z))return '二饭 · 外楼梯'
    const entrance=doorAt(p.x,p.z)
    if(entrance)return entrance.spot.label
    const college=entranceLabel(p)
    if(college)return college
    const walk=labInteriors.location(p)||bridgeLocation(p.x,p.z,p.ground)
    if(walk)return walk
    if(onLecturePlaza(p.x,p.z))return '大教室 · 圆环广场'
    const spine=spineLocation(p.x,p.z,p.ground)
    if(spine)return spine
    if(onLabBridge(p.x,p.z,p.ground))return '实验楼东侧天桥'
    const eastFloor=residenceName(p.x,p.z,p.ground)
    if(eastFloor)return eastFloor
    if(Math.abs(p.x-driveAxis)<8&&Math.abs(p.z-1131.5)<13)return '南门 · 保安亭'
    if(Math.abs(p.x-shelterX)<7&&Math.abs(p.z-1194.5)<9)return '南门 · 人行雨棚'
    const roomByGallery=thirdFloorRoomAt(p)??northRoomAt(p)
    if(roomByGallery)return roomByGallery
    if(secondLanding(p.x,p.z,p.ground))return p.z<1033?'综合楼 · 二楼连廊':'行政楼 · 二楼连廊'
    if(onWaterGallery(p.x,p.z,p.ground))return '综合楼 ↔ 行政楼 · '+lakeLevels.find(l=>Math.abs(p.ground-l.y)<.1).name+'天桥'
    if(onThirdGallery(p.x,p.z,p.ground))return p.z>=administrationEnd.north?'行政楼 · 三楼阳台':p.z<=complexEnd.south?'综合楼 · 三楼阳台':'综合楼 ↔ 行政楼 · 三楼天桥'
    if(gardenBridge(p.x,p.z))return '图书馆 · 湖畔石拱桥'
    if(inletHeight(p.x,p.z))return '环湖步道 · 石拱桥'
    if(flowerHeight(p.x,p.z))return '行政楼 · 花桥'
    if(dorm.inside(p.x,p.z,p.ground)||atDining(p.x,p.z)||onStreet(p.x,p.z))return east.location(dorm.local(p))
    if(market.inside(p.x,p.z))return p.ground>4.6?'西亚兴安生活超市':p.ground>0?'商业中心 · 楼梯':'东区商业中心'
    if(Math.abs(p.x-marketEntrance.x)<marketSite[2]/2&&p.z>=marketSite[1]&&p.z<marketEntrance.z+3)return '东区商业中心'
    const slope=slopeCaption(p)
    if(slope)return slope
    const nearby=eastName(p.x,p.z)
    if(nearby)return nearby
    const lib=library.location(p)
    if(lib)return lib
    if(onGrovePath(p.x,p.z))return '图书馆 · 西南林间斜阶'
    if(atLakeSteps(p.x,p.z))return '图书馆 · 临湖台阶'
    if(p.x>=shoreSteps.west&&p.x<=1007&&p.z>=shoreSteps.north&&p.z<=shoreSteps.south)return '小足球场 · 临湖台阶'
    if(p.x>991&&p.x<1239&&p.z>657&&p.z<864){
      if(p.z>=778)return '图书馆 · 湖畔花园'
      if(p.x<1065&&p.z>738||p.x<1007)return '图书馆 · 西侧花园'
      if(p.x<1068&&p.z<693)return '图书馆 · 西北广场'
      return '图书馆广场'
    }
    if(inHill(p.x,p.z)){
      if(underTrackRoof(p.x,p.z))return '南田径场 · 红棚饮料站'
      const sport=sportsName(p.x,p.z)
      if(sport)return sport
      if(hillHeight(p.x,p.z)>.04)return '体育区 · 林荫坡道'
    }
    const access=trackAccessName(p.x,p.z,p.ground)
    if(access)return access
    if(p.x>=673&&p.x<=782&&p.z>=603&&p.z<=609){
      if(p.ground>6.95)return '北田径场 · 屋顶连廊'
      if(p.ground>0)return p.x<680?'北田径场 · 西楼梯':'北田径场 · 二楼过道'
      if(p.x>=680)return '北田径场 · 南侧底层'
    }
    if(Math.abs(p.x-nantingGate.x)<10&&Math.abs(p.z-nantingGate.z)<12.5)return '南1门（南亭门）'
    if(onVillageStreet(p.x,p.z))return '南亭村大街'
    if(p.x>480&&p.x<510&&p.z>=409&&p.z<nantingGate.z){
      const lane=nearestLane(p.x,p.z)
      if(lane.s.name==='环教西路'&&lane.d<5)return lane.s.name
    }
    if(Math.hypot(p.x-stadium.x,p.z-stadium.z)<96)return '板球场环路'
    const westCourt=westCourtName(p.x,p.z,p.ground)
    if(westCourt)return westCourt
    if(p.ground>0&&gym.height(p.x,p.z,p.ground,.235)>0)return p.z<462?'体育馆 · 跨路天桥':'体育馆 · 看台连廊'
    if(p.x>=606&&p.x<=633&&p.z>=546&&p.z<=553)return '体育馆 · 南楼梯'
    if(p.x>606&&p.x<680&&p.z>462&&p.z<546)return '体育馆 · 架空层'
    if(inCulture(p.x,p.z)){
      if(p.x>=809&&p.z>468&&p.z<594)return p.x<839&&Math.abs(p.z-531)<29?'文化活动中心 · 露天剧场':'文化活动中心'
      if(p.x<=710.5)return '北田径场 · 西看台'
      if(p.x<792)return '北田径场'
    }
    if(onTerrace(p.x,p.z))return '行政楼 · 临湖平台'
    if(nearPavilion(p.x,p.z))return '知行亭'
    if(onFootbridge(p.x,p.z,0)||onLookout(p.x,p.z,0))return '湖上栈桥'

    if(p.ground>4&&p.z>1048&&p.z<stepHead&&p.x>1241&&p.x<stepEast)return p.x<1266?'行政楼东门':'南门广场'
    // The upper rooms continue over the lower pedestrian gallery.
    const storey=floorIndex(p.ground)
    if(storey>=3&&p.x>=1246&&nearCollege(p.x,p.z,p.ground)){
      if(storey===5)return onCornerDeck(p)?cornerStart.label:sixthRoomAt(p)??(p.z<997?'综合楼 · 六楼北廊':'综合楼 · 六楼南廊')
      return upperLabel(storey,p.x-1207,p.z-997)
    }
    if(p.ground>4&&p.z>978&&p.z<=1048&&p.x>=1246)return '南门连廊'
    if(onCornerDeck(p))return cornerStart.label
    if(onSixthBalcony(p))return (p.z>997?frontBalconyStart:balconyStart).label
    if(hits(p.x,p.z,specials[1],5)&&p.ground===sixth)return sixthRoomAt(p)??'综合楼 · 六楼'
    if(hits(p.x,p.z,specials[1],5))return upperLabel(floorIndex(p.ground),p.x-1207,p.z-997)??'综合楼'
    for(const [x,z,w,d,name] of specials)if(hits(p.x,p.z,[x,z,w,d],9))return name.endsWith(' 区')?name+'篮球场':name
    if(Math.abs(p.x-1000)<14&&p.z>=352&&p.z<=411)return '广工天桥 · 桥下通道'
    const room=valley.location(p)
    if(room)return room
    if(techLawn(p.x,p.z))return techStart.label
    if(p.x>=1244&&p.x<=1275&&p.z>=404&&p.z<=424)return '科技楼 · 中庭'
    if(p.x>1192&&p.x<1218.5&&p.z>407&&p.z<438)return '科技楼 · 架空连廊'
    if(p.x>=1287&&p.x<1400+teachingShift&&p.z>370&&p.z<443)return '科技楼 · 东翼'
    const teaching=teachingSiteAt(p.x,p.z)
    if(teaching)return teaching.label
    if(p.x>1014&&p.x<1237&&p.z>=459&&p.z<=642.5)return p.z>630?'工大创谷 · 创新广场':'工大创谷'
    if(!p.ground&&p.x>988&&p.z>=445){
      const lane=nearestLane(p.x,p.z)
      if(lane.s.name&&lane.d<lane.s.width/2+2)return lane.s.name
    }
    const building=academicBuildingAt(p.x,p.z)
    if(building)return building[5]
    if(p.x>1288&&p.z>735&&p.z<1019)return '工学馆与实验楼'
    if(p.z<400)return p.x>750?'东区生活区':westSiteAt(p.x,p.z)?.spot.label??'西区生活区'
    if(p.z>1100&&p.x>1190)return '大学城南门'
    if(p.x>1220&&p.x<1290)return '创新大道'
    if(p.x>1000&&p.z<655)return '教学区'
    if(p.x>1270)return '工学馆与实验楼'
    if(p.z<443)return '大学城中环西路'
    if(p.z>805&&p.x>980)return '湖畔步道'
    return '体育区'
  }
  function status(p){
    if(rowing.active)return rowing.status(p)
    if(!rides.kind){
      const admin=administration.hint(p)
      if(admin)return admin
      const entrance=!goal&&entranceLabel(p)
      if(entrance===collegeEntrances.工三门.label||entrance===collegeEntrances.工三厅.label)
        return '正中楼梯下到一楼，右侧楼梯通往实验室'
      if(!goal&&onSpine(p.x,p.z,p.ground)){
        if(p.ground>spineY)return '从阳台'+(p.x<spineX?'南端':'北端')+'下楼，沿中央天桥向南可到大阶梯'
        if(entranceLabel(p)===collegeEntrances.工一东.label)return '面向荣誉墙，从左边的玻璃门进去，下台阶到工一实验室'
        if(entranceLabel(p)===collegeEntrances.实二.label)return Math.cos(p.yaw)<-.6?'':'向东进实验室，向西回中央天桥'
        if(entranceLabel(p)===collegeEntrances.实四.label)return ''
        if(atLabFourGallery(p.x,p.z))return '沿实四西侧连廊向北可下小梯，向南通往楼间平台和双梯'
        return p.z>974?'工一和理学院两侧都有楼梯通往三楼阳台，南侧大阶梯通往地面':'向北到实四双梯，向南到工一与理学院大阶梯'
      }
      if(!goal&&westDiningAt(p.x,p.z))return westDiningHint(p.ground)
      const westHint=!goal&&westDormHint(p)
      if(westHint)return westHint
      if(!goal&&p.ground===EAST_DECK&&splitLinkAt(p.x,p.z))return '沿连廊向北到东十，向南到东九'
      if(!goal&&splitAt(p.x,p.z)){
        if(!p.ground)return '西翼有三座楼梯，东翼有两座。面向楼梯走右侧上二楼'
        if(p.ground===EAST_DECK)return '三楼天桥连接两翼，靠近寝室门按 E 开门'
      }
      if(!goal&&p.ground===EAST_DECK&&nearNorthLink(p.x,p.z))return '向北到东十三，向南到东十二'
      if(!goal&&p.ground===0&&northAt(p.x,p.z))return '楼梯在两排走廊之间，走右侧上楼，在半层平台折返'
      if(!goal&&atResidence(p.x,p.z)&&p.x>1141&&p.ground===0)
        return p.x>1160?'三楼西侧天桥连通东一至东三，东侧天桥连通东一和东二':'面向楼梯走右侧，上到半层后折返，三楼可通往东八'
      if(!goal&&underTrackRoof(p.x,p.z))return '走近西侧售货机，左右移动选择饮料'
      const activity=hoops.hud(p)||halls.hud(p)||(!goal&&valley.hint(p))
      if(activity)return activity
    }
    if(goal&&notice){
      const rel=p.yaw-turn
      const arrow='↑↗→↘↓↙←↖'[(Math.round(rel*4/Math.PI)%8+8)%8]
      return arrow+'　'+goal.name+'　·　'+notice
    }
    return ''
  }
  // Animate the neighbourhood under the aircraft without moving the player,
  // their route or their vehicle away from the take-off point.
  function updateFlight(p,dt){
    const observer={...p,aerial:false,ground:0}
    const wind=gate.update(observer,dt),traffic=crossing.update(observer,dt)
    const running=fields.update(observer,dt),jogging=culture.update(observer,dt)
    return life.update(p.y<95?observer:p,dt)||wind||traffic||running||jogging
  }
  let filmTime
  function prepare(p){
    parking.prepare(p,driving.racing)
    // Only advance scenery during a flyover. The player, navigation, hoops
    // session and vehicle stay at their take-off position. Seeking or
    // switching shots must not fast-forward any of those simulations.
    if(p.flight){
      const dt=Math.min(.12,Math.max(0,p.filmTime-(filmTime??p.filmTime)))
      updateFlight(p,dt)
    }
    filmTime=p.flight?p.filmTime:undefined
    labInteriors.prepare(p)
    valley.prepare(p)
    prepareWest(p)
    prepareSplit(p)
    prepareNorth(p)
    prepareParking(p)
    market.prepare(p)
    halls.prepare(p)
    // Upper offices can still be close above the street detail cutoff.
    // The building checks its own bounds and floor before loading an office.
    administration.prepare(p.freeFlight&&p.aerial?{...p,aerial:false}:p)
    dorm.prepare(p)
    library.prepare(p)
    east.prepare(p)
    trees.prepare(p)
    blossoms.prepare(p)
    lake.prepare(p)
    rowing.prepare(p,lake.time)
    const flying=!!(p.freeFlight||p.flight)
    // Road paint lives on the street meshes. Keep it through neighbourhood
    // views and drone zooms, switching to the atlas at campus scale.
    const span=p.y*2*Math.tan((p.fov??66)*Math.PI/360)
    details.visible=!p.aerial||span<360
    routeGroup.visible=!p.aerial&&!flying&&!p.showcase
  }
  function avatar(p,visible,dt){
    return life.avatar(p,visible,dt,hoops.avatar(visible),hoops.move)
  }
  return {sky,east,dorm,library,valley,market,hoops,emblems,atDining,onStreet,footprints:[...groundBlocks,...specials],seated:()=>halls.seated?.(),prepare,terrain,spots,places,spotByKey,departure,walk,walkHeight,ride,rides,driving,update,updateFlight,reset,action,avatar,location,status,guide,lapStart,
    rowing,parking,clearArrival,libraryApproach:spot=>links.libraryApproach(spot,walk),
    labInteriors,complexLift:halls.complexLift,computerLift:engineering.computerLift,administration,warmFlight:lake.warmFlight,updateWater:lake.update,get goal(){return goal},get path(){return path}}
}
