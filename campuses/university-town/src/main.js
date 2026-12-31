import {showcaseControls} from '../../../packages/player/showcase.js'
import {rideStepStart} from '../../../packages/events/emblemPickup.js'
import {gameToast} from '../../../packages/events/gameToast.js'
import {boardingLabel,drivingShortcut} from '../../../packages/vehicles/driving.js'
import {ringBell} from './bikeBell.js'
import {personalResults} from '../../../packages/profile/results.js'
import {gameTravel} from '../../../packages/profile/travel.js'
import {preferenceMenu} from './preferenceMenu.js'
import {connectTravel} from '../../../packages/travel/bridge.js'
import {mobile} from '../../../packages/travel/mobile.js'
import {canStand,universityTravel} from './shuttle.js'
import {raidGuest} from './raidInstance.js'
import {campusRaid} from './raid.js'
import {noonRush} from './noonRush.js'
import {ufoEvent} from './ufo.js'
import {townRoam} from './townRoam.js'
import {emblemBook} from './emblemBook.js'
import {plaza} from './ufoEvent.js'
import {bunks} from './room532.js'
import {racePanel} from './race.js'
import {raceMarker} from './raceMarker.js'
import {departureSettings,positionOf} from './departure.js'
import {plazaAxis} from './southPlazaGrid.js'
import {linkedStartLabel,balconyLanding,dormGateStarts} from './startLinks.js'
import {lectureDoor,lectureHall} from './lectureHall.js'
import {districtLink,lectureStart} from './districtLinks.js'
import {southArrival} from './campusGates.js'
import {canalStarts} from './canalBridges.js'
import {westStarts,west14FrontSpot} from './westDestinations.js'
import {westDiningAt} from './westDiningPlan.js'
import {westDiningStarts,westDiningHint,fourthStreetSpot} from './westDiningStarts.js'
import {placeDirectory} from './placeDirectory.js'
import {placePicker} from './placePicker.js'
import {landmarkPreview} from './landmarkPreview.js'
import {westAt,westLinkAt,westDeckAt,nearestWestEnd,westDormHint,overWestWell} from './westDormPlan.js'
import {isWestDorm} from './westDirectory.js'
import {splitAt,splitLinkAt,splitSpots,overSplitWell} from './splitDormPlan.js'
import {atCrossing} from './crossingPlan.js'
import {westLandingHeight} from './gymWest.js'
import {trackAccessName,trackLandingHeight} from './trackAccess.js'
import {trackKiosk,underTrackRoof} from './trackShelter.js'
import {blossomDeck} from './blossomDeck.js'
import {groveView} from './pinkGrovePlan.js'
import {onTerrace} from './lakeCourts.js'
import {administrationStart,administrationStarts} from './administrationInterior.js'
import {officeTitles} from './administrationOffices.js'
import {floorBays} from './administrationBays.js'
import {drawAdministrationMap} from './administrationMap.js'
import {crossingDeck,crossingStreet,onCrossingBridge} from './crossingBridge.js'
import {driveAxis,techStart,techLawn,techPassStart} from './techPlan.js'
import {techBridgeStart,onTechBridge} from './valleyTechBridge.js'
import {onValleyBridge,valleyBridgeStart} from './valleyBridge.js'
import {valleyStoneBack} from './valleyEntrance.js'
import {teachingSites} from './teachingDirectory.js'
import {thirdCourtStart} from './thirdCourt.js'
import {schoolZone,classStart} from './valleyPlan.js'
import {settings} from './settings.js'
import {soundOutput} from './gameSound.js'
import {engineSound} from './engineSound.js'
import {carHorn} from './carHorn.js'
import {carMusic} from './carMusic.js'
import {boardPlane,leavePlane,deploy,stepSkydive,skydiveView} from './skydive.js'
import {resolveSkydiveLanding,skydiveGround} from './skydiveLanding.js'
import {skydiveSound} from './skydiveSound.js'
import {skydiveUI} from './skydiveUI.js'
import {droneSound} from './droneSound.js'
import {finishes} from './vehicleFinish.js'
import {diningViews,upstairsAt} from './secondDiningPlan.js'
import {collegeEntrances,collegeArrival} from './collegeEntrances.js'
import {onEngineeringBridge,engineeringStart,galleryY,deckHeight} from './engineeringBridge.js'
import {computerViews,computerFloors} from './computerPlan.js'
import {inComputerHall} from './computerWalk.js'
import {labBuildings,labSpot,labStartAt} from './labPlan.js'
import {openLabAtlas} from './labAtlas.js'
import './labAtlas.css'
import {onSpine,spineX,spineStart,spineLandingHeight,southStairStart,scienceBalconyStart} from './academicSpine.js'
import {onLabBridge,labStart} from './labBridge.js'
import {sharedEastStop,eastStop,facultyHomes,isSplitDorm,isNorthDorm} from './eastDirectory.js'
import {northAt,nearNorthLink,overNorthWell} from './northDormPlan.js'
import {brickDorms} from './brickDorms.js'
import {linkSpot,westLinkSpot,residences,residenceAt,atResidence,onLink} from './eastBridges.js'
import {gymBridge,onGymBridge} from './gymPark.js'
import {teachingNodes,techRoad} from './teachingRoads.js'
import {techRoadAt} from './campusPlan.js'
import {crossingHeight} from './eastGrade.js'
import {beltDirection,beltSpeed,belts,arcade,boarding,second} from './canteenPlan.js'
import {atLakeSteps,groveFrame,grovePath,onGrovePath,lakeWalk,shoreLevel} from './libraryGardenPlan.js'
import {westGateSpot} from './sportsPlan.js'
import {secondFloor,thirdFloor,innerLink,onThirdGallery,lakeStarts,onWaterGallery} from './thirdGallery.js'
import {postStart,shelterStart} from './southPost.js'
import {bands as plazaBands,rockX} from './southPlazaGrid.js'
import {opening} from '../../../packages/opening/opening.js'
import {campusArrival} from './orbitArrival.js'
import {skyControls} from './skyControls.js'
import {isEastTerrace,isCore,inCourt,MIDDLE} from './galleries.js'
import {EAST_DECK,buildingRoomAt,dormRoomAt,STOREY,FIFTH,CANTEEN_Z,floorNumber,isEastStair,inLink,onLane,ROAD_Z,EXIT_Z} from './eastPaths.js'
import {isWestStair,isTerrace,restroomSide,WEST} from './westPaths.js'
import {launchDrone,stepDrone,droneView} from './freeFlight.js'
import {flightHud} from './flightHud.js'
import {keyCode,movementInput,movePlayer} from './movement.js'
import {moveCamera} from './hoopsMoves.js'
import {stickInput,bindHold,pinchGap} from './touchControls.js'
import {walkthrough} from './walkthrough.js'
import {viewpoint,viewpointId,atlasRegion,regionOrbit,gateOrbit,ringOrbit,schoolUI,campusRadar,schoolOrbit,southOrbit,cultureOrbit,districtAt,districtOrbit,orbitFrame,above} from './campusUI.js'
import {regions,regionById} from './campusRegions.js'
import {cultureView} from './cultureDistrict.js'
import {sixthStart} from './sixthRooms.js'
import {nearCollege} from './campusHallAutomation.js'
import {pingRoom} from './complexPlan.js'
import {lab620Start,balconyStart,frontBalconyStart,onSixthBalcony,cornerStart,onCornerDeck,sixth} from './complexSixth.js'
import {buildWorld} from './world.js'
import {roomContext,deskPose,dormRest} from './dormRest.js'
import {createRadar} from './radar.js'
import {MathUtils} from 'three'
import {thirdPersonCamera,walkPitch,inspection,changeInspection,stepInspection,inspectionCamera} from './playerCamera.js'

// Capture the uninitialised document before menus, canvases or the opening
// sequence are mutated. Never clone an active roaming session into a raid.
const raidMarkup=raidGuest?null:'<!doctype html>'+document.documentElement.outerHTML
const $=s=>document.querySelector(s)
const {message,emblem,dismiss}=gameToast($('#toast'))
const canvas=$('#game'),action=$('#act'),places=$('#places'),book=$('#book')
const roam=townRoam({
  gate:()=>jump(southArrival),openEggs:()=>panel.open('eggs'),startDive,
  vaults:()=>raid.vaults,pause:stop
})
const map=createRadar($('#radar'))
const needle=$('#needle'),heading=$('#heading')
const directions=['北','东北','东','东南','南','西南','西','西北']
let lastBearing
function updateCompass(yaw){
  // The camera looks down -Z at zero yaw. Positive yaw turns west.
  const degrees=Math.round(-yaw*180/Math.PI)
  const bearing=(degrees%360+360)%360
  if(lastBearing===bearing)return
  lastBearing=bearing
  needle.style.transform='rotate('+(-bearing)+'deg)'
  needle.querySelector("text").setAttribute("transform","rotate("+bearing+" 40 12)")
  heading.textContent=directions[Math.round(bearing/45)%8]+' '+bearing+'°'
}
const keys=new Set()
const movement=movementInput()
const firstWalk=walkthrough(message)
const engine=engineSound()
const horn=carHorn(),hornButton=$('#carHorn')
const rotors=droneSound(),dropSound=skydiveSound()
let dive=null
const diveUI=skydiveUI({start:startDive,action:diveAction,quit:()=>endDive(dive?.phase==='landed')})
const buttons=[...document.querySelectorAll('[data-move]')],brake=$('#brake')
let runMode=false,stuckTime=0
let world,intro,race,ufo,raid
try {world=buildWorld(canvas)} catch(error) {
  raidGuest?.fail()
  $('#loading span').textContent='无法初始化三维场景，请使用开启硬件加速的最新版浏览器。'
  throw error
}

const east=world.east,campus=world.campus,rides=campus.rides
const emblems=campus.emblems,collected=emblemBook(emblems,emblem)
const stereo=carMusic($('#stereo'),title=>rides.setMusic(title),message)
const crossingPin=$('#crossingPin'),crossing=campus.places.find(({spot})=>spot.key==='art')
crossingPin.textContent=crossing.spot.name
const projectedCrossing=crossing.xyz.clone()
const collegeStarts=[...Object.values(collegeEntrances),...computerViews]
const collegeStart=id=>collegeStarts.find(s=>s.viewId===id)
const radarSchool=campusRadar($('#radar'),world)
const {spotByKey,library,dorm,administration,complexLift,computerLift,labInteriors}=campus
const movingLift=()=>labInteriors.moving?labInteriors:computerLift.moving?computerLift:
  complexLift.moving?complexLift:administration.lift.moving?administration:null
const liftMoving=()=>!!movingLift()
const complexStarts={
  'complex-lift':{area:'campus',ground:0,x:1224,z:997,yaw:Math.PI/2,pitch:.04,label:'综合楼 · 一楼电梯厅'},
  'complex-ping':{area:'campus',ground:13.8,x:1207+pingRoom.door,z:1005.95,yaw:-2.36,pitch:-.23,label:'综合楼 · 四楼乒乓球桌'}
}
const adminLift=$('#adminLift')
function prepareRoomList(visible){
  const rooms=$('#adminRooms'),list=rooms.querySelector('.room-list')
  rooms.hidden=!visible
  rooms.open=false
  if(!visible||list.querySelector('section'))return
  const wings={lake:'临湖侧',north:'北廊',west:'花桥端',westEnd:'花桥端',
    east:'东廊',northEnd:'东廊',monitor:'南廊'}
  officeTitles.forEach((title,i)=>{
    const section=document.createElement('section')
    const heading=document.createElement('strong')
    heading.textContent=(i+1)+'F　'+title
    section.append(heading)
    const groups=new Map()
    for(const {wing,code,title} of floorBays(i+1)){
      const name=wings[wing]
      if(!groups.has(name))groups.set(name,[])
      groups.get(name).push(code+' '+title)
    }
    for(const [name,items] of groups){
      const row=document.createElement('div')
      const label=document.createElement('b')
      label.textContent=name
      row.append(label,items.join('、'))
      section.append(row)
    }
    list.append(section)
  })
}
function chooseFloor(current,ride,directory){
  prepareRoomList(!directory)
  endInspection()
  const titles=directory?.titles??officeTitles
  const first=directory?.firstFloor??1
  $('#adminLift small').textContent='广东工业大学　/　'+(directory?.name??'行政楼')
  $('#adminLift p').textContent='点击楼层或按数字键 '+first+'–'+(first+titles.length-1)+' 乘梯'
  const notes=directory?.notes??['临湖平台','东门广场 · 跨湖天桥','东廊 · 跨湖天桥','跨湖天桥','露台花园','校长信箱','校园相册','监控室']
  $('#adminFloors').replaceChildren(...titles.map((title,i)=>{
    const button=document.createElement('button')
    button.disabled=i===current
    button.dataset.floor=i+first
    button.innerHTML='<b>'+(i+first)+'F</b><span>'+title+'<em>'+(i===current?'当前楼层':notes[i])+'</em></span>'
    button.onclick=()=>{
      adminLift.close()
      if(!ride(i))return
      document.body.classList.add('in-admin-lift')
      stop()
    }
    return button
  }))
  if(document.pointerLockElement)document.exitPointerLock()
  openDialog(adminLift)
}
const rest=dormRest(east)
const roomTools=$('#roomTools'),roomLight=$('#roomLight'),bedAction=$('#bedAction')
let braking=false
const onTrackAccess=approach=>trackAccessName(p.x,p.z,p.ground,approach)
const onGallery=()=>p.ground===(p.x<500?STOREY:EAST_DECK)?onLink(p.x,p.z,p.ground):!!westDeckAt(p.x,p.z,p.ground)
const inDorm=()=>dorm.inside(p.x,p.z,p.ground)
const inTeaching=()=>!rides.kind&&schoolZone(p.x,p.z)&&!!campus.valley.location(p)
const inLibrary=()=>library.inside(p.x,p.z,p.ground)
const underLibrary=()=>library.under(p.x,p.z,p.ground)
const atDining=()=>campus.atDining(p.x,p.z)
const inWestDining=()=>!!westDiningAt(p.x,p.z)
const westStartById=new Map([...canalStarts,...westStarts,...westDiningStarts,west14FrontSpot,fourthStreetSpot].map(s=>[s.viewId,s]))
const inEast=()=>['dorm','eastMap','market','faculty','erfan'].includes(districtAt(p.x,p.z))
const firstRoom=dorm.spots[0],libraryEntrance=spotByKey.get('lib'),dormEntrance=spotByKey.get('dorm')
const libraryStepStart={area:'campus',label:'图书馆 · 临湖台阶',x:lakeWalk[0][0],z:lakeWalk[0][1],ground:0,yaw:0,pitch:.17}
const groveStart={area:'campus',label:'图书馆 · 西南林间斜阶',x:grovePath[1][0],z:grovePath[1][1],ground:0,yaw:groveFrame.yaw,pitch:.02}
const librarySpots=[
  {...libraryEntrance,label:'图书馆广场',x:1195,z:726.2},
  {...libraryEntrance,label:'正门台阶'},
  ...library.spots,library.groundSpot,...library.upperSpots,library.balconySpot,
  {...libraryEntrance,label:'西北广场台阶',x:1019,z:693,yaw:-Math.PI/2,pitch:-.05},
  {...libraryEntrance,label:'后广场骑行坡道',x:1019,z:671,yaw:-Math.PI/2,pitch:-.05},
  {...libraryEntrance,label:'西侧石拱桥',x:1011,z:787.56,yaw:-1.058,pitch:.07},
  {...libraryEntrance,label:'湖畔花园石拱桥',x:1106,z:850,yaw:-.785,pitch:.08},
  libraryStepStart,groveStart,library.gateSpot
]
const directory=placeDirectory(campus.spots,dorm.spots,librarySpots,collegeStarts,campus.libraryApproach)
const preview=landmarkPreview($('#landmarkPreview'),stop,jump)
const drawSchool=schoolUI(world,spot=>orbit?.picking&&!spot.lab?guideTo(spot):jump(spot),showDistrict,collegeEntrances,directory.campus,
  (shot,anchor,spot)=>preview.open(shot,anchor,spot,orbit,view()),selectSpeedGear)
const meal=$('#meal')
let p={...firstRoom}, orbit=null, seat=null, prompt=null, dirty=true, last=0, thirdPerson=true, freeFlight=null
const showcase=showcaseControls(canvas,$('#photo'),endInspection,()=>{dirty=true})
let observing=null
function endInspection(){
  if(!observing)return
  observing=null
  rides.setInspectionAngle(null)
  showcase.close()
  dirty=true
}
function canInspect(){
  return !dive&&!orbit&&!freeFlight&&!flight.active&&!seat&&!campus.seated()&&!blocked()
}
function beginInspection(show=false){
  if(!canInspect())return
  if(!observing||show)observing=inspection(rides.kind,world.camera.aspect,show)
  observing.returnTime=0
  if(show){
    resetStick()
    showcase.open(observing,rides)
  }
  dirty=true
}
function adjustInspection(dx,dy,zoom){
  if(!observing)beginInspection()
  if(!observing)return
  changeInspection(observing,dx,dy,zoom)
  if(observing.show)showcase.sync()
  dirty=true
}
function resumeFollow(){
  if(observing&&!observing.show&&!observing.returnTime&&![...fingers.values()].some(f=>f.inspect))
    observing.returnTime=.55
}
let wasMoving=false,footSpeed=0,followGround=null,lastRadar=-Infinity
let stride=0,bob=0,tx=0,tz=0
const videoExport=$('#videoExport'),labs=$('#labs')
const blocked=()=>preview.active||roam.menu.open||raid?.blocked||ufo?.lifting||race?.blocked||$('#settings').open||intro?.active||places.open||book.open||meal.open||labs.open||videoExport.open||adminLift.open||liftMoving()
function stop(){
  engine.stop()
  stopHorn()
  stereo.driving(false)
  rotors.stop()
  dropSound.stop()
  footSpeed=0;followGround=null;lastRadar=-Infinity
  keys.clear();movement.clear();bob=0;stuckTime=0;resetTouch();dirty=true
  runMode=false
  updateButtons()
}
function updateButtons() {
  for(const b of buttons)b.classList.toggle('held',movement.active(b.dataset.move))
  $('#run').classList.toggle('held',running())
  if($('#run').getAttribute('aria-pressed')!==String(runMode))$('#run').setAttribute('aria-pressed',String(runMode))
}
function running(){
  if(raid?.tired)return false
  // A full joystick stroke should reach the selected preset without shifting.
  return runMode||keys.has('RideBoost')||keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('Shift')||
    (!rides.speedGear&&Math.hypot(tx,tz)>.95)
}
function resumeWalk(){
  if(orbit)leaveOrbit()
  if(seat)stand()
  if(Math.abs(p.pitch)>.85)p.pitch=.04
}
function enableEngine(){
  if(rides.kind==='car'&&panel.engineVolume)engine.start()
}
function pressMove(source,dir){
  resumeWalk()
  if(dir==='KeyW'||dir==='KeyS')enableEngine()
  movement.press(source,dir)
  updateButtons()
}

function placeName() {
  if(dive)return '北田径场空降'
  if(flight.active)return flight.title
  if(freeFlight)return freeFlight.follow?'无人机跟拍':'无人机第一视角'
  if(orbit?.gates)return '校门导览'
  if(orbit?.ring)return '外环路 · 环校路网'
  if(orbit?.region)return orbit.region.title||orbit.region.label
  if(orbit?.zone)return orbit.title
  if(orbit?.culture)return orbit.x<808?'北田径场':'文化活动中心'
  // Street viewpoints look across the road from a different building.
  if(!orbit&&[west14FrontSpot.viewId,fourthStreetSpot.viewId].includes(p.viewId)){
    const spot=westStartById.get(p.viewId)
    if(Math.hypot(p.x-spot.x,p.z-spot.z)<1.5&&Math.cos(p.yaw-spot.yaw)>.8)return spot.label
  }
  return orbit?.south?'大学城南门':orbit?'大学城校区':campus.location(p)
}
function showAct(label,fn) {
  if(action.querySelector('span').textContent!==label) action.querySelector('span').textContent=label
  prompt=fn;action.hidden=false
}
function openDialog(d){
  if(freeFlight)leaveFreeFlight()
  stop()
  if(d===places)firstWalk.observe('map')
  if(d===places)preparePlaces(false,!orbit&&inEast()?'east':!orbit&&(inLibrary()||underLibrary())?'library':'campus')
  d.showModal()
}
function jump(target,keepRoute=false){
  if(ufo?.lifting)ufo.clear()
  if(dive)endDive(false)
  diveUI.hideScore()
  endInspection()
  if(!target)return
  race?.cancel()
  if(adminLift.open)adminLift.close()
  document.body.classList.remove('in-admin-lift')
  if(rest.active)stand()
  if(freeFlight)leaveFreeFlight(false)
  stop()
  if(!keepRoute||rides.kind==='boat')campus.reset(target,p)
  if(target.firstPerson||target.diningUpper||target.lab||collegeStarts.includes(target))thirdPerson=false
  p={...collegeArrival(target,world.camera.aspect,innerHeight)};seat=null;orbit=null
  if(!rides.kind)campus.clearArrival(p)
  east.west.closeTap()
  east.state.food=null
  if(!inDorm()&&east.state.shower){
    east.room.setShower(false);east.state.shower=false
  }
  places.close();nearestAction();dirty=true
  dismiss()
}
const westViews={
  'west-3f-view':{title:'西一至西九 · 三楼天桥',x:377,z:208,d:267,frame:1.12,yaw:0,pitch:-1.54,
    next:'west-3f',action:'走上三楼天桥'},
  'west10-18':{title:'西十至西十八 · 宿舍区',x:129,z:185,d:139,frame:1.66,yaw:-3.005,pitch:-.326,
    next:'west-photo',action:'沿河近景'},
  'west-photo':{title:'西区宿舍 · 北侧沿河',x:102,z:184,d:121,frame:1.76,yaw:-2.973,pitch:-.306,
    next:'west-canal-view',action:'沿河天桥俯视'},
  'west-canal-view':{title:'西十至西十六 · 沿河天桥',x:136,z:174,d:155,frame:1.28,yaw:0,pitch:-1.29,
    next:'west-canal',action:'走上沿河天桥'},
  'west-bridge-view':{title:'西十至西十二 · 东侧天桥',x:204,z:191,d:84,frame:1.45,yaw:1.83,pitch:-.69,
    next:'west-bridge',action:'走上天桥'}
}
function westDormView(id='west10-18'){
  return {...districtOrbit('west'),...westViews[id],westView:id}
}
function visitWestDorms(id){
  jump(westStartById.get(westViews[id]?.next)??westStarts[0])
  changeOrbit(westDormView(id))
}
function trackAccessView(bend){
  const view=bend?{title:'北田径场 · 弯道楼梯',x:763,z:602,d:25,yaw:3.86,pitch:-.74}:
    {title:'北田径场 · 西南连桥',x:698,z:587,d:45,yaw:1.42,pitch:-.76}
  return {...districtOrbit('gallery'),...view}
}
function southStairView(){
  return {...districtOrbit('academicSpine'),title:'工一与理学院 · 南侧大阶梯',x:spineX,z:1017,d:51,yaw:-.26,pitch:-.51,southStair:true}
}
function libraryStepView(grove=false){
  const view=grove?{title:groveStart.label,x:1074,z:771.5,d:53,yaw:.68,pitch:-.675}:
    {title:'图书馆 · 临湖双梯',x:1112,z:773,d:75,yaw:.71,pitch:-.58}
  return {...districtOrbit('library'),...view}
}
function visitLibrarySteps(start){
  const grove=start.startsWith('library-grove')
  jump(grove?groveStart:libraryStepStart)
  if(start.endsWith('-view'))changeOrbit(libraryStepView(grove))
}
function southeastView(close=false){
  return {...districtOrbit('complexCourt'),title:cornerStart.label,cornerView:true,close,
    action:close?'从庭院仰看':'俯看东南角',frame:1.54,
    ...(close?{x:cornerStart.x,z:1009.4,targetY:25.8,d:22.8,radius:35,yaw:.63,pitch:-.18}:
      {x:cornerStart.x,z:1019.43,targetY:22.47,d:33.91,radius:41.4,yaw:.619,pitch:.261})}
}
function sixthBalconyView(){
  if(onCornerDeck(p))return southeastView()
  const front=p.z>997
  return {...districtOrbit('complexLake'),title:(front?frontBalconyStart:balconyStart).label,
    nextBalcony:front?balconyStart:frontBalconyStart,action:front?'查看背面阳台':'查看正面阳台',
    x:1177.75,z:997+(front?12.5:-12.5),targetY:sixth+1.3,d:25.2,frame:1.48,
    pitch:-.218,yaw:front?2.61-Math.PI:-2.61}
}
function visitSixthBalcony(start,aerial=true){
  jump(start)
  if(aerial)changeOrbit(sixthBalconyView())
}
function changeOrbit(target){
  endInspection()
  if(rest.active)stand()
  // A tour can be playing over a previous map. Switch directly to the requested view.
  if(flight.active){flight.exit();orbit=null}
  if(freeFlight)leaveFreeFlight()
  orbit=target
  stop()
  nearestAction()
}
function currentOrbit(){
  if(onSixthBalcony(p)||onCornerDeck(p))return sixthBalconyView()
  if(onGrovePath(p.x,p.z))return libraryStepView(true)
  if(atLakeSteps(p.x,p.z))return libraryStepView()
  if(onTrackAccess(8))return trackAccessView(p.x>740)
  if(p.x>=673&&p.x<=782&&p.z>=603&&p.z<=612)return districtOrbit('gallery')
  if(Math.abs(p.x-lectureHall.x)<=lectureHall.half&&p.z>=lectureHall.north&&p.z<608)return districtOrbit('lectureHall')
  if(onEngineeringBridge(p.x,p.z,p.ground))return districtOrbit(p.z<694?'lecture':'engineering')
  if(onCrossingBridge(p.x,p.z,p.ground)||Math.hypot(p.x-crossingStreet.x,p.z-crossingStreet.z)<2)
    return {...districtOrbit('worldCrossing'),x:1024,z:450,d:73,title:crossingDeck.label}
  if(onTechBridge(p.x,p.z,p.ground))return districtOrbit('tech')
  if(techRoadAt(p.x,p.z)||!p.ground&&Math.hypot(p.x-techPassStart.x,p.z-techPassStart.z)<6)return techRoadView()
  if(onValleyBridge(p.x,p.z,p.ground)||Math.hypot(p.x-valleyBridgeStart.x,p.z-valleyBridgeStart.z)<3)return districtOrbit('valleyBridge')
  if(p.z>974&&(onSpine(p.x,p.z,p.ground)||Math.abs(p.x-spineX)<12&&Math.abs(p.z-southStairStart.z)<6))return southStairView()
  if(onSpine(p.x,p.z,p.ground))return districtOrbit('academicSpine')
  if(onLabBridge(p.x,p.z,p.ground))return districtOrbit('labBridge')
  if(westDeckAt(p.x,p.z,p.ground)?.canal)return westDormView('west-canal-view')
  if(westAt(p.x,p.z)||westDeckAt(p.x,p.z,p.ground))return westDormView(p.x>260?'west-3f-view':'west10-18')
  if(splitAt(p.x,p.z)||splitLinkAt(p.x,p.z))return districtOrbit('splitDorms')
  if(northAt(p.x,p.z)||nearNorthLink(p.x,p.z)){
    return {...districtOrbit('faculty'),title:'东十二至东十四 · 三楼天桥',x:850,z:184,d:140,pitch:-.71,yaw:-.88}
  }
  if(onLink(p.x,p.z,p.ground)||atResidence(p.x,p.z)||brickDorms.some(b=>Math.hypot(b.entry-p.x,b.entryZ-p.z)<4)){
    const link=districtOrbit('eastLink')
    if(p.x>1160)Object.assign(link,{title:'东一至东三 · 三楼天桥',x:1207,z:253,d:188})
    return link
  }
  if(onWaterGallery(p.x,p.z,p.ground))return districtOrbit('lakeBridges')
  if(p.ground<1&&onTerrace(p.x,p.z))return districtOrbit('lakeWing')
  if(onThirdGallery(p.x,p.z,p.ground))return districtOrbit(p.z<1033?'complexGallery':'adminGallery')
  if(Math.abs(p.x-driveAxis)<10&&p.z>1118&&p.z<1205)return districtOrbit('southAccess')
  if(atCrossing(p.x,p.z))return districtOrbit('worldCrossing')
  if(cultureView(p.x,p.z))return cultureOrbit(p.x<808)
  const zone=districtAt(p.x,p.z)
  if(zone)return districtOrbit(zone)
  if(p.x>1090&&p.x<plazaBands.at(-1)&&p.z>1018&&p.z<1198)return southOrbit()
  return {...schoolOrbit(),x:p.x,z:p.z,d:180}
}
function leaveOrbit(){changeOrbit(null)}
function localView(){changeOrbit(currentOrbit())}
function frontView(){changeOrbit(southOrbit(true))}
function fullMap(){changeOrbit(schoolOrbit())}
function startDive(){
  ufo?.clear()
  if(dive||flight.active||liftMoving())return
  $('#settings').close()
  endInspection()
  if(freeFlight)leaveFreeFlight(false)
  if(seat)stand()
  orbit=null
  race?.cancel()
  stop()
  dive=boardPlane()
  campus.avatar(p,false)
  diveUI.toggle(true)
  canvas.focus({preventScroll:true})
  dropSound.start(dive,panel.droneVolume)
  last=0
}
function diveAction(){
  if(!dive)return
  if(dive.phase==='plane')leavePlane(dive)
  else deploy(dive)
  canvas.focus({preventScroll:true})
}
function endDive(land){
  if(!dive)return
  const s=dive
  dive=null
  diveUI.toggle(false)
  stop()
  if(land){
    const target=resolveSkydiveLanding(campus,world,s)
    thirdPerson=true
    jump(target)
    diveUI.showScore(s,Math.hypot(target.x-s.x,target.z-s.z)>.1||Math.abs(s.y-target.ground)>.5)
  }else nearestAction()
  canvas.focus({preventScroll:true})
}
const groundBelow=(x,z)=>skydiveGround(campus,x,z)
function advanceDive(dt){
  const input=movement.sample(dt,.075)
  stepSkydive(dive,dt,{x:input.x+tx,z:input.z+tz,fast:keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('Shift')||keys.has('DiveBoost')},groundBelow,world.traceFlight)
  dropSound.update(dive,panel.droneVolume)
  campus.updateFlight({...dive,area:'campus',zone:'flight',freeFlight:true,aerial:true},dt)
  campus.avatar(p,false)
  if(dive.phase==='landed'&&dive.phaseTime>=1){
    endDive(true)
    campus.avatar(p,true)
  }
}
function enableRotors(){
  if(dive&&!blocked()&&!document.hidden)dropSound.start(dive,panel.droneVolume)
  if(freeFlight&&!blocked()&&!document.hidden)rotors.start(freeFlight,panel.droneVolume)
}
const instruments=flightHud(canvas,()=>freeFlight,()=>{dirty=true})
function enterFreeFlight(fpv=false){
  endInspection()
  if(freeFlight){leaveFreeFlight();return}
  if(rides.kind==='boat')return message('请先靠岸下船，再开始自由飞行')
  if(flight.active||rides.kind){message('请先结束航拍或下车，再开始自由飞行');return}
  orbit=null
  if(seat)stand()
  stop()
  freeFlight=launchDrone(p,{fpv,stabilized:matchMedia('(prefers-reduced-motion: reduce)').matches})
  firstWalk.observe('drone')
  enableRotors()
  campus.avatar(p,false)
  canvas.focus({preventScroll:true})
  instruments.sync();dirty=true
}
function landingSpot(){
  const x=freeFlight.pose.x,z=freeFlight.pose.z
  const {y,yaw,pitch}=freeFlight.pose
  function clearLanding(px,pz){
    const overBridge=y>gymBridge.top+.32&&onGymBridge(px,pz,gymBridge.top)
    const deck=inComputerHall(px,pz,y)?computerFloors.findLast(h=>y>h+.32):
      y>galleryY+.32&&onEngineeringBridge(px,pz,galleryY)?galleryY:deckHeight(pz)
    const overArcade=y>deck+.32&&onEngineeringBridge(px,pz,deck)
    const spine=spineLandingHeight(px,pz,y)
    const overCrossing=y>crossingDeck.ground+.32&&onCrossingBridge(px,pz,crossingDeck.ground)
    const westLink=westLinkAt(px,pz)
    const ground=campus.walkHeight(px,pz,westLink&&y>westLink.deck+.32?westLink.deck:overCrossing?crossingDeck.ground:spine??(overBridge?gymBridge.top:overArcade?deck:westLandingHeight(px,pz,y)??trackLandingHeight(px,pz,y)))
    if(!Number.isFinite(ground))return
    const probe={x:px,y,z:pz},eye=ground+1.62
    world.moveFlight(probe,0,eye-y,0)
    if(Math.abs(probe.y-eye)>.001)return
    return {area:'campus',x:px,z:pz,ground,yaw,pitch:Math.min(.2,pitch)}
  }
  const below=clearLanding(x,z)
  if(below)return below
  for(let radius=3;radius<=90;radius+=3){
    const count=Math.max(12,Math.ceil(radius*1.35))
    for(let i=0;i<count;i++){
      const angle=i/count*Math.PI*2,px=x+Math.cos(angle)*radius,pz=z+Math.sin(angle)*radius
      const nearby=clearLanding(px,pz)
      if(nearby)return nearby
    }
  }
  return {...p,yaw:freeFlight.pose.yaw,pitch:Math.min(.2,freeFlight.pose.pitch)}
}
function leaveFreeFlight(land=true){
  if(!freeFlight)return
  rotors.stop()
  const target=land?landingSpot():null
  freeFlight=null
  crossingPin.hidden=true
  keys.clear();movement.clear();resetTouch()
  instruments.sync()
  if(target)jump(target)
  else{dirty=true;nearestAction()}
}
function advanceFreeFlight(dt){
  const input=movement.sample(dt,1/60)
  const boost=keys.has('FlightBoost')||keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('Shift')
  const vertical=Number(keys.has('Space')||keys.has('FlightUp'))-Number(keys.has('KeyQ')||keys.has('FlightDown'))
  const wasFlying=freeFlight.speed>0||freeFlight.climbing
  const leveling=!freeFlight.stabilized&&(Math.abs(freeFlight.bank)+Math.abs(freeFlight.tilt)>.0005)
  stepDrone(freeFlight,dt,input.x+tx,input.z+tz,vertical,boost,world.moveFlight)
  if(campus.updateFlight(freeFlight.pose,dt))dirty=true
  rotors.update(freeFlight)
  // Let the first-person horizon settle after releasing the controls, then idle.
  if(freeFlight.follow||freeFlight.speed||wasFlying||leveling)dirty=true
}
function launchAtLake(fpv=false){
  jump({...spotByKey.get('bridge'),yaw:.56,pitch:-.12})
  enterFreeFlight(fpv)
}
function transport(type,pickup){
  if(raid?.active&&!rides.kind&&(inDorm()||inLibrary()||labInteriors.owns(p)||inTeaching()||p.ground>.8))
    return message('先步行到楼外地面，再骑单车')
  endInspection()
  if(rides.kind==='boat')return message('请先靠岸下船，再换乘')
  if(freeFlight)leaveFreeFlight()
  if(seat)stand()
  if(orbit)leaveOrbit()
  stop()
  if(!pickup&&!rides.kind&&(inTeaching()||inWestDining()))return message('请走到楼外再骑车或开车')
  if(!campus.ride(type,p,pickup))message('附近没有足够空间，请走到路边再试')
  else if(rides.kind){
    firstWalk.observe('ride')
    // Touch browsers may need the car selection tap to unlock playback.
    if(navigator.maxTouchPoints)enableEngine()
    const touch=mobile||innerWidth<820
    if(rides.kind==='bike')message(touch?'点 30 / 50 换挡，点铃铛响铃':'1 / 2 换挡　Q 响铃　空格刹车')
    else message(touch?'点 80 / 100 / 140 换挡，按住喇叭鸣笛':'1 / 2 / 3 换挡　Shift 加速　Q 鸣笛　空格刹车')
  }
  dirty=true
}
function guideTo(spot){
  if(!spot)return
  if(rides.kind==='boat'){places.close();return message('下船后即可使用校园导航')}
  if(orbit)leaveOrbit()
  campus.guide(spot)
  if(places.open)places.close()
  stop();dirty=true
  message('跟随黄色箭头前往'+(campus.goal.via||campus.goal.name)+(rides.kind?'，到路边后下车':''))
}
function inAcademicLift(){
  return labInteriors.insideLift(p)||(inComputerHall(p.x,p.z,p.ground)&&computerLift.inside(p))
}
function view(){
  if(dive)return skydiveView(dive,world.camera.aspect,world.traceFlight)
  if(liftMoving())return {...p,y:p.ground+1.62}
  if(flight.active)return flight.view()
  if(freeFlight)return droneView(freeFlight,world.camera.aspect,world.traceFlight)
  if(orbit)return above(orbit,world.camera.aspect)
  if(campus.hoops.move)return moveCamera(p,campus.hoops.move,world.camera.aspect)
  if(rest.active)return rest.camera(p,world.camera.aspect)
  if(rides.kind&&!observing)return rides.view(p)
  if(inAcademicLift())return {...p,y:p.ground+1.62}
  if((thirdPerson||observing)&&!seat){
    const west=westAt(p.x,p.z),north=northAt(p.x,p.z),split=splitAt(p.x,p.z)
    const inComplex=p.ground>=0&&nearCollege(p.x,p.z,p.ground)
    const traceSteps=inWestDining()||upstairsAt(p.x,p.z,p.ground)||labInteriors.owns(p)||inComputerHall(p.x,p.z,p.ground)||!!west||!!westLinkAt(p.x,p.z)||inComplex||techLawn(p.x,p.z)||administration.inside(p)||!!split||!!splitLinkAt(p.x,p.z)||inTeaching()||onSpine(p.x,p.z,p.ground)||!!onTrackAccess()||!!north
    const inside=underTrackRoof(p.x,p.z)||traceSteps||inDorm()||inLibrary()||atDining()||campus.market.inside(p.x,p.z)||onGallery()||
      onLink(p.x,p.z,p.ground)||atResidence(p.x,p.z)||onEngineeringBridge(p.x,p.z,p.ground)||
      onLabBridge(p.x,p.z,p.ground)||onWaterGallery(p.x,p.z,p.ground)||onThirdGallery(p.x,p.z,p.ground)
    const follow=rides.kind?rides.view(p,true):thirdPersonCamera(p,{distance:inside?2.05:3.2,height:inside?1.45:1.55})
    const probe=rides.kind==='boat'?()=>p.ground:west&&p.ground>=STOREY?
      (x,z,h,r)=>overWestWell(west,x,z)?h:campus.walkHeight(x,z,h,r):split&&p.ground>=STOREY?
      (x,z,h,r)=>overSplitWell(split,x,z)?h:campus.walkHeight(x,z,h,r):north&&p.ground>=STOREY?
      (x,z,h,r)=>overNorthWell(north,x,z)?h:campus.walkHeight(x,z,h,r):campus.walkHeight
    if(observing)return inspectionCamera(p,observing,follow,probe,inside)
    if(traceSteps){
      const close=inspectionCamera(p,{angle:0,pitch:follow.pitch,distance:2.05,height:1.45,traceSteps:true},follow,probe,true)
      close.y=Math.min(close.y+(followGround??p.ground)-p.ground,p.ground+2.42)
      return close
    }
    if(followGround!==null)follow.y+=followGround-p.ground
    return follow
  }
  const height=campus.seated()?1.38:inDorm()||onGallery()?1.58:1.62
  return {...p,y:seat?p.y:p.ground+height+bob}
}
function canWalk(x,z){
  const y=campus.walkHeight(x,z,p.ground)
  if(!Number.isFinite(y))return false
  p.ground=y
  return true
}
function travelSpeed(){
  if(administration.inside(p))return running()?4.6:2.6
  if(inWestDining()||upstairsAt(p.x,p.z,p.ground)||labInteriors.owns(p)||inTeaching()||onGallery()||atResidence(p.x,p.z)||inDorm()||atDining()||campus.market.inside(p.x,p.z))return running()?3.9:2.05
  if(inLibrary())return running()?4.35:2.32
  return running()?6.85:3.18
}
function ring(){
  message('叮铃！')
  if(panel.soundEnabled)ringBell()
}
function cardBeep(){
  if(!panel.soundEnabled)return
  try{
    const sound=new AudioContext(),t=sound.currentTime
    const beep=sound.createOscillator(),gain=sound.createGain()
    beep.frequency.value=1260
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.065,t+.008)
    gain.gain.setValueAtTime(.065,t+.082)
    gain.gain.linearRampToValueAtTime(0,t+.11)
    beep.connect(gain).connect(soundOutput(sound))
    beep.onended=()=>sound.close()
    beep.start(t);beep.stop(t+.12)
  }catch{}
}
function sit(at) {
  endInspection()
  seat=p;p={area:p.area,ground:p.ground,...at};stop()
}
function stand(){
  if(rest.active){
    rest.stop()
    document.body.classList.remove('resting')
  }
  p=seat;seat=null;dirty=true
}
function furnishedRoom(){
  if(orbit||rides.kind||flight.active||freeFlight||observing?.show||p.ground<STOREY)return
  const building=inDorm()?dorm:residenceAt(p.x,p.z)
  if(building)return roomContext(building.local(p),east)
}
function toggleLight(){
  const room=furnishedRoom()
  if(!room)return
  east.rooms.setLight(room.building,room.number,!room.lightOn)
  rest.update(0)
  dirty=true
  canvas.focus({preventScroll:true})
}
function goToBed(){
  if(rest.active)return stand()
  const room=furnishedRoom()
  if(!room?.bed)return
  // Keep the standing position in the aisle, even when leaving a desk.
  if(seat)stand()
  sit(rest.start(room,matchMedia('(prefers-reduced-motion: reduce)').matches))
  document.body.classList.add('resting')
  canvas.focus({preventScroll:true})
}
function showRoomTools(room){
  roomTools.hidden=!room
  if(!room)return
  roomLight.setAttribute('aria-pressed',String(room.lightOn))
  put(roomLight.querySelector('span'),room.lightOn?'关灯':'开灯')
  bedAction.hidden=rest.active||!room.bed||(!seat&&room.atLadder)
  if(!bedAction.hidden)put(bedAction.querySelector('span'),'上床睡觉 · '+room.bed.number)
  $('#bedView').hidden=!rest.active
}
roomLight.onclick=toggleLight
bedAction.onclick=goToBed
$('#bedView').onclick=()=>$('#lens').click()
function streetAction(q){
  const near=(o,d)=>Math.hypot(o.x-q.x,o.z-q.z)<d
  const bench=east.street.benches.find(b=>near(b,2.35))
  if(bench)return showAct('坐下休息',()=>sit(dorm.global({...bench,y:1.18,yaw:bench.yaw+Math.PI,pitch:.14})))
  if(east.street.bikes.some(b=>near(b,2)))showAct('拨动车铃',ring)
}
function openMeal(counter){
  $('#stall').textContent=counter.name
  $('#mealName').textContent=counter.food
  $('#amount').textContent='¥ '+Number(counter.price).toFixed(2)
  $('#collect').onclick=()=>{
    east.state.food=counter.food
    meal.close()
    message('已取餐，走到空座旁按 E 入座')
    dirty=true
  }
  openDialog(meal)
}
function eastAction(q){
  const distance=o=>Math.hypot(q.x-o.x,q.z-o.z)
  const nearest=arr=>arr.reduce((best,o)=>!best||distance(o)<distance(best)?o:best,null)
  const {room,door,state}=east
  const {x,z,ground}=q
  const local=z-CANTEEN_Z
  const up=ground===boarding&&local<=arcade.landing&&local>arcade.foot
  const down=ground===second&&local<arcade.top&&local>=arcade.exit
  if((up||down)&&x>=arcade.west&&x<arcade.split){
    return showAct(up?'乘扶梯上二楼':'乘扶梯下一楼',()=>{
      stop()
      // Start just inside the moving steps after the world/local round trip.
      const spot=dorm.global({x:belts[up?0:1],z:CANTEEN_Z+(up?arcade.foot-.02:arcade.top+.02)})
      Object.assign(p,{x:spot.x,z:spot.z,ground:up?boarding:second,yaw:up?0:Math.PI,pitch:up?.23:-.44})
      dirty=true
    })
  }
  if(east.rooms.action(q,showAct))return
  if(isTerrace(x,z)||restroomSide(x,z))return east.west.action(q,showAct)
  if(isEastTerrace(x,z,ground)||isWestStair(x,z)||inCourt(x,z)&&!isCore(x,z))return
  if(x<=WEST.flight&&z>8||z>=16.75)return
  if(ground===FIFTH && z<8.36 && Math.abs(x)<2.35){
    if(distance(room.shower)<1.24){
      return showAct(state.shower?'关闭淋浴':'打开淋浴',()=>{
        state.shower=!state.shower;room.setShower(state.shower)
      })
    }
    if(z>6.58&&z<7.87&&(!door.open||Math.cos(p.yaw)<-.33)){
      return showAct(door.open?'关上寝室门':'打开寝室门',()=>door.set(!door.open))
    }
  }
  if(ground===FIFTH && z>=8.36 && z<10.83 && Math.abs(x)<1.3 && (!door.open||(z<9.62&&Math.cos(p.yaw)>.3))){
    return showAct(door.open?'关上寝室门':'打开寝室门',()=>door.set(!door.open))
  }
  if(z>=8.36 && x<34.65){
    if(ground>1.65)return showAct('快速下到一楼',()=>jump(dorm.spots[2],true))
    if(x>=0&&x<MIDDLE.end)return showAct('前往五楼 532',()=>jump(dorm.spots[1],true))
    return
  }
  if(z<0&&(local>5||local>0&&ground===0))return streetAction(q)
  if(z<=CANTEEN_Z){
    const onFloor=o=>Math.abs(o.ground-ground)<.1
    const counter=nearest(east.counters.filter(onFloor)),chair=nearest(east.chairs.filter(onFloor))
    if(counter&&distance(counter)<2.32 && !(state.food&&chair&&distance(chair)<1.83)){
      return showAct(state.food?'查看餐盘':counter.name+' · 点餐',()=>{
        if(state.food)message('已取 '+state.food+'，请到餐桌旁入座')
        else openMeal(counter)
      })
    }
    if(chair&&distance(chair)<1.83){
      return showAct(state.food?'端餐入座':'坐下休息',()=>sit(dorm.global({...chair,eating:!!state.food,tableYaw:chair.yaw,pitch:state.food?-.55:chair.pitch})))
    }
  }
}
function libraryAction(q){
  if(q.ground>6.001){
    const at=library.activity(q)
    if(at==='book')return showAct('翻阅校园手记',()=>openDialog(book))
    if(at)return showAct(at.rest?'坐下休息':'坐下自习',()=>sit(at))
    return
  }
  if(q.z< -18.5&&q.z> -45.75&&Math.abs(q.x)>23.4)return showAct('翻阅校园手记',()=>openDialog(book))
  if(q.z< -20&&q.z> -38&&Math.abs(q.x)>1.9&&Math.abs(q.x)<8.8){
    const center=[-22.5,-26.75,-31,-35.25].sort((a,b)=>Math.abs(q.z-a)-Math.abs(q.z-b))[0]
    const side=q.z>center?1:-1
    const column=MathUtils.clamp(Math.round((Math.abs(q.x)-4)/1.0667),0,3)
    showAct('坐下自习',()=>sit(library.global({x:Math.sign(q.x)*(4+column*1.0667),z:center+side*1.11,y:7.21,yaw:side>0?0:Math.PI,pitch:-.44})))
  }
}
const hoopsMoves=$('#hoopsMoves')
function canPlayMove(){
  return !orbit&&!rides.kind&&!flight.active&&!freeFlight&&!seat&&!observing?.show&&
    campus.hoops.canMove(p)
}
function playMove(kind){
  if(blocked()||!canPlayMove()||!campus.hoops.perform(kind,p))return
  endInspection()
  stop()
  nearestAction()
}
const moveKeys=new Map()
for(const button of hoopsMoves.querySelectorAll('button')){
  const kind=button.dataset.moveKind
  moveKeys.set(button.getAttribute('aria-keyshortcuts'),kind)
  button.onclick=()=>playMove(kind)
}
function swipeLibrary(){
  if(!library.gates.swipe(p))return
  cardBeep()
  message('刷卡成功，请通行')
}
function nearestAction(){
  if(raid?.active){
    prompt=null
    raid.action(showAct)
    if(!prompt&&inDorm()){
      const q=dorm.local(p)
      if(!east.rooms.action(q,showAct)&&q.ground===FIFTH&&Math.abs(q.x)<1.3&&q.z>6.58&&q.z<10.83){
        showAct(east.door.open?'关上寝室门':'打开寝室门',()=>east.door.set(!east.door.open))
      }
    }
    if(!prompt&&library.gates.reader(p))showAct('刷学生卡',swipeLibrary)
    if(!prompt&&labInteriors.owns(p))labInteriors.action(p,showAct,chooseFloor)
    action.hidden=!prompt
    return
  }
  const showMoves=canPlayMove()
  if(hoopsMoves.hidden===showMoves)hoopsMoves.hidden=!showMoves
  const room=furnishedRoom()
  showRoomTools(room)
  if(orbit)return showAct(rides.kind==='boat'?'返回划船':rides.kind?'返回驾驶':p.x===1158&&p.z===207?'从东八出发':'步行漫游',leaveOrbit)
  prompt=null
  if(seat&&p.eating&&east.state.food)return showAct('开饭 · '+east.state.food,()=>{
    message('吃完啦，餐盘已归还')
    east.state.food=null;p.eating=false
  })
  if(seat)return showAct(rest.active?'起床':'起身',stand)
  if(room?.atSwitch)return showAct(room.lightOn?'关闭寝室灯':'打开寝室灯',toggleLight)
  if(room?.atLadder)return showAct('上床睡觉 · '+room.bed.number,goToBed)
  if(room?.atDesk)return showAct('坐到书桌前',()=>sit(deskPose(room)))
  const labChair=labInteriors.seat(p)
  if(labChair)return showAct('坐到实验台前',()=>sit(labChair))
  if(inTeaching()){
    const chair=campus.valley.seat(p)
    if(chair)return showAct('坐下自习',()=>sit(chair))
  }
  if(!rides.kind&&!campus.goal&&Math.hypot(p.x-plazaAxis,p.z-1164)<5)
    return showAct('正门全景',frontView)
  if(!rides.kind&&library.gates.reader(p))return showAct('刷学生卡',swipeLibrary)
  const balcony=!rides.kind&&library.balconyAction(p)
  if(balcony)return showAct(balcony.label,()=>{
    if(!balcony.toggle())message('请退离门槛再关门')
  })
  if(!rides.kind&&!campus.seated()&&!freeFlight&&!flight.active&&!dive){
    const vehicle=campus.parking.nearest(p)
    if(vehicle&&rides.canSelectCar(vehicle.id))return showAct(boardingLabel(vehicle.id),()=>transport('car',vehicle))
    if(vehicle?.id==='bike')return showAct(boardingLabel('bike'),()=>transport('bike',vehicle))
  }
  if(!rides.kind&&inLibrary())libraryAction(library.local(p))
  else if(!rides.kind&&(inDorm()||atDining()||campus.onStreet(p.x,p.z)))eastAction(dorm.local(p))
  if(!prompt&&!rides.kind&&p.ground>0){
    const building=residenceAt(p.x,p.z)
    if(building)east.rooms.action(building.local(p),showAct)
  }
  if(!prompt&&!campus.goal&&!rides.kind){
    const beside=spot=>Math.hypot(spot.x-p.x,spot.z-p.z)<5
    if(underLibrary()||beside(libraryEntrance))return showAct('带路到图书馆中庭',()=>guideTo(libraryEntrance))
    if(beside(dormEntrance))return showAct('带路到东八楼梯',()=>guideTo(dormEntrance))
  }
  if(!prompt)campus.action(p,showAct,message,chooseFloor)
  if(!prompt)action.hidden=true
}
function drawCrossingPin(camera){
  // In free flight the interactive atlas is closed. Keep its landmark
  // anchored to the road without intercepting drag gestures.
  const point=projectedCrossing.copy(crossing.xyz).project(camera)
  crossingPin.hidden=camera.position.y<10||camera.position.distanceTo(crossing.xyz)>220||
    Math.abs(point.z)>1||Math.abs(point.x)>.82||Math.abs(point.y)>.72
  if(crossingPin.hidden)return
  crossingPin.style.left=(point.x+1)*50+'%'
  crossingPin.style.top=(1-point.y)*50+'%'
}
function put(element,text){
  if(element.textContent!==text)element.textContent=text
}
let orbitShown
function syncOrbitUI(){
  const active=!!orbit&&!flight.active
  document.body.classList.toggle('picking',active&&!!orbit.picking)
  if(active===orbitShown)return
  orbitShown=active
  document.body.classList.toggle('orbit',active)
  put($('.identity h1'),active?'大学城校区':'地球online-广工')
  put($('.identity small'),active?'UNIVERSITY TOWN CAMPUS':'EARTH ONLINE · GDUT')
  $('#view').hidden=$('#school').hidden=active
}
function render(){
  syncOrbitUI()
  roam.update(!orbit&&!freeFlight&&!flight.active&&!observing?.show&&!rest.active&&!dive&&
    !raid?.active&&!race?.active&&!liftMoving()&&rides.kind!=='boat',rides,thirdPerson,emblems)
  if(world.weather.showingFireworks)firstWalk.observe('fireworks')
  const eastView=orbit?orbit.zone==='dorm':inEast()
  const frame=view()
  world.draw(frame)
  if(dive){diveUI.draw(dive,world.camera);dirty=false;return}
  updateCompass(world.camera.rotation.y)
  if(freeFlight){
    drawCrossingPin(world.camera)
    instruments.update(frame.droneVisible)
  }
  if(observing?.show)showcase.sync()
  if(flight.active||freeFlight||observing?.show){dirty=false;return}
  const westDeck=westDeckAt(p.x,p.z,p.ground)
  const residence=westDeck?nearestWestEnd(westDeck,p.x,p.z):
    p.ground>0?residenceAt(p.x,p.z):westAt(p.x,p.z)??northAt(p.x,p.z)??splitAt(p.x,p.z)
  const floor=!orbit&&!rides.kind&&(!onGallery()||residence)&&(inDorm()||atDining()?dorm:inLibrary()?library:residence)
  // Keep the 3D view at display rate. Scale the terrain atlas less often on foot.
  const adminPlan=!orbit&&!rides.kind&&administration.inside(p)
  const radar=$('#radar')
  radar.classList.toggle('admin-plan',adminPlan)
  if(adminPlan){
    drawAdministrationMap(radar,p,administration.level(p))
  }else if(floor){
    const route=campus.path.map(([x,z,ground=0])=>floor.local({x,z,ground}))
    map(floor.local(p),route)
  }else if(orbit||rides.kind||!wasMoving||last-lastRadar>=50){
    radarSchool(p,orbit)
    lastRadar=last
  }
  drawSchool(p,orbit)
  if(orbit)updateAtlas()
  const title=placeName()
  put($('#location'),title)
  const subtitle=orbit?'广东工业大学':rides.kind?'校园漫游':
    inWestDining()?'西区生活区':isWestDorm(residence?.name)?'西区生活区 · '+floorNumber(p.ground)+'F':
    inDorm()||residence?'东区生活区 · '+floorNumber(p.ground)+'F':eastView?'东区生活区':'大学城校区'
  put($('#area'),subtitle)
  put($('#walkPlaces small'),rides.kind?'大学城校区':subtitle)
  nearestAction()
  dirty=false
}
const pages=[
  ['雨后的广场','从图书馆出来，雨刚停。台阶下面的水洼里，多了一座倒过来的图书馆。一辆黄车驶过，水里的蓝玻璃就碎成了一小片一小片。'],
  ['靠窗的位置','同桌把水杯挪了挪，给我的电源线腾出一条路。抬头的时候，天窗的格子已经从白色变成了浅蓝。今天总算看懂了那张图。'],
  ['夹在书里的纸条','“等答辩结束，我们再走一遍大一报到那天走的路。”落款被铅笔擦掉了。我把纸条夹回去，让下一位读者也能看见。']
]
let leaf=0
function read(){
  const [title,text]=pages[leaf]
  $('#book article').innerHTML='<h2>'+title+'</h2><p>'+text+'</p>'
  $('.pages span').textContent=(leaf+1)+' / '+pages.length
  $('#prev').disabled=leaf===0
  $('#next').disabled=leaf===pages.length-1
}
$('#prev').onclick=()=>{leaf--;read()}
$('#next').onclick=()=>{leaf++;read()}
read()
const preparePlaces=placePicker(places,directory,{jump,guideTo,openMap:route=>route?pickOnMap():fullMap()})
const resizeMini=$('#resizeMini')
function expandMini(expanded){
  resizeMini.setAttribute('aria-expanded',String(expanded))
  resizeMini.title=expanded?'缩小地图':'放大小地图'
  resizeMini.setAttribute('aria-label',resizeMini.title)
}
resizeMini.onclick=()=>expandMini(resizeMini.getAttribute('aria-expanded')!=='true')
$('#navKey').onclick=$('#map').onclick=$('#mini').onclick=()=>openDialog(places)
const atlasSelect=$('#atlasSelect'),panButton=$('#atlasPan'),regionPlaces=$('#regionPlaces')
function focusRegion(region){
  orbit=region?regionOrbit(region):schoolOrbit()
  stop()
}
function atlasButton(id,label,action){
  const button=document.createElement('button')
  button.textContent=label
  button.value=id
  button.onclick=action
  return button
}
function selectAtlas(id){
  const picking=orbit?.picking
  changeAtlas(id)
  if(picking)orbit.picking=true
}
function changeAtlas(id){
  dismiss()
  if(id==='current')orbit={...currentOrbit(),current:true}
  else if(id==='ring')orbit=ringOrbit()
  else if(id==='gates')orbit=gateOrbit()
  else return focusRegion(regionById(id))
  stop()
}
const atlasButtons=[{id:'school',label:'全校'},{id:'current',label:'当前位置'},{id:'gates',label:'校门'},{id:'ring',label:'外环路'},...regions].map(({id,label})=>{
  const button=atlasButton(id,label,()=>selectAtlas(id))
  $('#atlasViews').append(button)
  atlasSelect.add(new Option(label,id))
  return button
})
atlasSelect.onchange=()=>{selectAtlas(atlasSelect.value);canvas.focus({preventScroll:true})}
const syncAtlas=preferenceMenu($('#atlasTools'))
panButton.onclick=()=>{
  orbit.pan=!orbit.pan
  dirty=true
}
function updateAtlas(){
  const region=atlasRegion(orbit)
  const id=orbit.current?'current':orbit.gates?'gates':orbit.ring?'ring':region?.id??'school'
  if(atlasSelect.dataset.view!==id){
    atlasSelect.dataset.view=id
    atlasSelect.value=id
    syncAtlas()
    for(const button of atlasButtons)button.setAttribute('aria-pressed',String(button.value===id))
    regionPlaces.hidden=!region&&!orbit.ring
    regionPlaces.setAttribute('aria-label',orbit.ring?'从南门出发环校一圈':'板块内的鸟瞰视角')
    regionPlaces.replaceChildren()
    if(orbit.ring){
      regionPlaces.append(atlasButton('ring-race','广工竞速俱乐部',()=>visitRing('ring-race')),
        atlasButton('ring-drive','驾车环校',()=>visitRing('ring-drive')),
        atlasButton('ring-bike','骑行环校',()=>visitRing('ring-bike')))
    }
    if(region){
      regionPlaces.append(atlasButton('overview','概览',()=>focusRegion(region)))
      for(const [place,label] of region.places){
        regionPlaces.append(atlasButton(place,label,()=>{orbit=viewpoint(place);stop()}))
      }
    }
  }
  if(region){
    const view=orbit.region?'overview':['erfanRoof','erfanNorth'].includes(orbit.zone)?'erfan':orbit.zone||viewpointId(orbit)
    for(const button of regionPlaces.children){
      const pressed=String(button.value===view)
      if(button.getAttribute('aria-pressed')===pressed)continue
      button.setAttribute('aria-pressed',pressed)
      if(button.value===view)button.scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
  const pan=String(!!orbit.pan)
  if(panButton.getAttribute('aria-pressed')!==pan)panButton.setAttribute('aria-pressed',pan)
}
function showDistrict(zone='eastMap'){
  places.close()
  changeOrbit(districtOrbit(zone))
}
$('#eastAtlas').onclick=()=>showDistrict()
function visitTech(aerial){
  jump(techStart)
  if(aerial)showDistrict('tech')
}
function techRoadView(){
  return {...districtOrbit('tech'),title:'科技楼 · 楼后道路',x:1276,z:405,d:224,frame:1.93,pitch:-Math.PI/2,yaw:0,techRoad:true}
}
function visitTechRoad(){
  const [x,z]=teachingNodes.east,[u,v]=teachingNodes.techWest
  jump({area:'campus',label:techRoad,x,z,ground:0,yaw:Math.atan2(x-u,z-v),pitch:-.07})
  changeOrbit(techRoadView())
}
$('#districtMap').onclick=()=>{
  if(orbit?.cornerView)return changeOrbit(southeastView(!orbit.close))
  if(orbit?.nextBalcony)return visitSixthBalcony(orbit.nextBalcony)
  if(orbit?.westView){
    if(westViews[orbit.next])return changeOrbit(westDormView(orbit.next))
    return jump(westStartById.get(orbit.next))
  }
  if(orbit?.techRoad)return leaveOrbit()
  const link=districtLink(orbit,p)
  if(link?.spot)return jump(link.spot)
  showDistrict(link?.zone)
}
$('#freeFly').onclick=()=>enterFreeFlight()
const releaseHolds=[
  ['flightAscend','FlightUp'],['flightDescend','FlightDown'],
  ['flightBoost','FlightBoost'],['rideBoost','RideBoost'],['diveBoost','DiveBoost']
].map(([id,key])=>bindHold($('#'+id),()=>keys.add(key),()=>keys.delete(key)))
function walkingPoint(){
  if(!rides.kind)return roamingPoint()
}
function roamingPoint(){
  if(raidGuest)return
  if(ufo?.lifting)return
  if(intro||dive||orbit||freeFlight||flight.active||seat||liftMoving()||campus.seated())return
  return p
}
function arriveAtHomeOrPin(target,fallback){
  const building=dorm.inside(target.x,target.z,target.ground)?dorm:residenceAt(target.x,target.z)
  if(building)east.rooms.enter(building.local(target))
  if(fallback&&!canStand(target,campus.walkHeight)){
    arriveAtHomeOrPin(fallback)
    message('原位置无法落脚，已回到'+fallback.label)
    return
  }
  jump(target)
}
const departure=departureSettings({current:walkingPoint,arrive:arriveAtHomeOrPin,firstRoom})
let lastWalk,lastSample=0
function rememberWalk(){
  if(!intro&&!raidGuest&&!raid?.blocked)departure.remember(positionOf(walkingPoint())??lastWalk)
}
window.addEventListener('pagehide',rememberWalk)
$('#view').onclick=$('#school').onclick=fullMap
$('#bike').onclick=()=>transport('bike')
function paintCarChoice(){
  const label=finishes[rides.garageCar].name
  $('#carName').textContent='开'+label
  $('#car').dataset.tip='驾驶'+label+' · F'
  $('#car').setAttribute('aria-label','驾驶'+label)
}
$('#car').onclick=()=>transport('car')
$('#inspect').onclick=()=>{
  if(canInspect())beginInspection(true)
  else message('请先起身再展示')
}
$('#lens').onclick=()=>{
  if(freeFlight)return instruments.view()
  endInspection()
  if(orbit)return
  if(rest.active){rest.toggleView();dirty=true;canvas.focus({preventScroll:true});return}
  if(rides.kind){message(rides.toggleView()?'第一人称':rides.kind==='boat'?'跟船视角':'跟车视角');dirty=true;return}
  if(seat){message('起身后可切换第三人称');return}
  thirdPerson=!thirdPerson
  if(thirdPerson&&p.pitch>walkPitch[1])p.pitch=walkPitch[1]
  message(thirdPerson?'第三人称':'第一人称');dirty=true
}
function pickOnMap(){
  places.close()
  fullMap()
  orbit.picking=true
  stop()
}
function pickByName(){
  firstWalk.observe('map')
  stop();preparePlaces(true);places.showModal()
  if(matchMedia('(hover:hover)').matches)$('#placeSearch').focus()
}
$('#byName').onclick=pickByName
$('#leavePicker').onclick=leaveOrbit
$('#route').onclick=()=>{
  if(rides.kind==='boat')return message('下船后即可使用校园导航')
  if(campus.goal){campus.guide(null);dirty=true;message('已结束导航');return}
  if(orbit&&!orbit.picking)pickOnMap()
  else pickByName()
}
releaseHolds.push(bindHold(brake,()=>{
  braking=true
  if(rides.speed)enableEngine()
},()=>{braking=false}))
function interact() {
  // Location changes and an interact key can arrive before the next frame.
  nearestAction()
  const before=rides.kind
  prompt?.()
  if(before==='boat'||rides.kind==='boat'){
    endInspection()
    stop()
    if(!before)campus.guide(null)
    else if(!rides.kind)message('已上岸 · '+(campus.rowing.lastLanding??'湖上栈桥'))
  }
  if(rides.kind!=='car'){engine.stop();stopHorn();stereo.driving(false)}
  nearestAction()
  dirty=true
}
action.onclick=interact
$('#use').onclick=()=>{
  nearestAction()
  if(raid.active&&!prompt)return message('靠近物资箱或绿色撤离圈，按 E 互动')
  if(!prompt&&inWestDining())return message(westDiningHint(p.ground))
  if(!prompt&&furnishedRoom())return message('走到床梯或椅子旁按 E，按 L 开关寝室灯')
  if(!prompt)message(inTeaching()?campus.valley.hint(p)||'走到桌边按 E 自习':library.balconyLocation(p)?'靠近玻璃门按 E 开关阳台门':inLibrary()?'靠近书桌、书架或阳台门按 E':inDorm()||atDining()?'靠近书桌、淋浴、晾晒的被子或一饭档口后按 E':
    campus.location(p).startsWith('图书馆')?'沿中央台阶上楼，在正门闸机前按 E 刷学生卡':'靠近球友或同学互动，按 R 选目的地')
  else interact()
}
$('#run').onclick=()=>{runMode=!runMode;updateButtons()}
function selectSpeedGear(gear){
  if(orbit||!rides.selectSpeedGear(gear))return
  runMode=false
  updateButtons()
  canvas.focus({preventScroll:true})
  dirty=true
}
function drivingAction(recover){
  if(rides.kind!=='car'||orbit||observing?.show||dive||freeFlight||flight.active||raid.active||blocked())return
  const mode=campus.driving
  if(mode.racing)return message('计时赛仅限公路驾驶，暂不可切换模式或脱困')
  const result=recover?mode.recover(p):mode.toggle(p)
  if(!result)return message('附近没有可停靠的路面，已保留当前位置和模式')
  if(recover||result==='returned'){
    endInspection()
    stop()
  }
  const status=recover?'已脱困，车辆已停在附近公路上':
    result==='returned'?'已返回公路，越野模式已关闭':
    mode.offroad?'越野模式已开启，可驶入草地和广场':'已切换到公路模式'
  message(status+(!recover&&!mode.saved?'（仅本次有效）':''))
  canvas.focus({preventScroll:true})
  dirty=true
}
$('#offroadToggle').onclick=()=>drivingAction(false)
$('#recoverCar').onclick=()=>drivingAction(true)
function switchHeadlights(){
  if(orbit||rides.kind!=='car')return
  const on=rides.toggleHeadlights()
  if(!observing?.show)message(finishes[rides.car]?.lights?(on?'翻起跳灯':'熄灯并收起'):(on?'车灯已开启':'车灯已关闭'))
  canvas.focus({preventScroll:true})
  dirty=true
}
$('#headlights').onclick=$('#popupSwitch').onclick=switchHeadlights
function switchHighBeam(){
  if(orbit||rides.kind!=='car')return
  const high=rides.toggleHighBeam()
  if(!observing?.show)message(high?'已开启远光灯':'已切换至近光灯')
  canvas.focus({preventScroll:true})
  dirty=true
}
$('#highBeam').onclick=switchHighBeam
function stopHorn(){
  horn.stop()
  hornButton.classList.remove('held')
}
function canHonk(){
  return rides.kind==='car'&&!orbit&&!freeFlight&&!flight.active&&!blocked()&&panel.soundEnabled
}
function setHorn(source,down){
  if(down){
    if(!canHonk())return
    horn.press(rides.car,source)
  }else horn.release(source)
  hornButton.classList.toggle('held',horn.active)
}
releaseHolds.push(bindHold(hornButton,()=>setHorn('button',true),()=>setHorn('button',false)))
hornButton.onclick=e=>{
  if(e.detail!==0)return // Pointer gestures are already handled by bindHold.
  setHorn('button',true)
  setHorn('button',false)
}
$('#bikeBell').onclick=()=>{
  if(orbit||rides.kind!=='bike')return
  ring()
  canvas.focus({preventScroll:true})
}
for(const button of buttons){
  button.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    canvas.focus({preventScroll:true})
    button.setPointerCapture(e.pointerId)
    pressMove(e.pointerId,button.dataset.move)
  }
  button.onpointerup=button.onlostpointercapture=button.onpointercancel=e=>{
    movement.release(e.pointerId,e.type==='pointercancel')
    updateButtons()
  }
  // Keyboard and assistive activation has no matching pointerdown.
  button.onclick=e=>{
    if(e.detail===0){pressMove('click',button.dataset.move);movement.release('click')}
  }
}
for(const dialog of [places,book,meal,labs,adminLift]){
  dialog.addEventListener('close',()=>canvas.focus({preventScroll:true}))
  dialog.querySelector('button.close').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  })
}
$('#photo').onclick=()=>{
  world.draw(view())
  ufo.photograph()
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/png')
  link.download='地球online-广工-'+placeName()+'-'+Date.now()+'.png'
  link.click()
  $('#flash').animate([{opacity:.78},{opacity:0}],{duration:300})
  message('照片已生成')
}
if(!document.fullscreenEnabled) $('#full').hidden=true
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()}catch{message('当前窗口不支持全屏')}
}
document.addEventListener('fullscreenchange',()=>{$('#full').dataset.tip=document.fullscreenElement?'退出全屏':'全屏'})
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const code=keyCode(e)
  if(e.target.closest?.('#firstWalk')&&['Enter','Space','Tab'].includes(code))return
  if(intro?.active){intro.key(e);return}
  if(blocked()){
    if(adminLift.open&&!e.repeat&&/^[1-8]$/.test(e.key)){
      e.preventDefault()
      $('#adminFloors button[data-floor="'+e.key+'"]')?.click()
    }
    if(places.open&&e.target===$('#placeSearch'))return
    if(code==='KeyM'&&places.open)places.close()
    else if(places.open&&/^Digit[0-9]$/.test(code))$('#destinations button:nth-child('+(Number(code.slice(-1))||10)+')')?.click()
    return
  }
  if(raid.active){
    if(code==='Escape'||code==='KeyI'){
      e.preventDefault()
      if(!e.repeat)raid.pause()
      return
    }
    if(!movement.direction(code)&&!['KeyB','KeyC','KeyE','KeyU','KeyQ','KeyP','Space','Shift','ShiftLeft','ShiftRight','Digit1','Digit2'].includes(code))return
  }
  if(code==='KeyU'){
    e.preventDefault()
    if(!e.repeat)$('#soundToggle').click()
    return
  }
  if(dive){
    if(code==='Tab'||code==='Enter')return
    e.preventDefault()
    const dir=movement.direction(code)
    if(dir){if(!e.repeat)movement.press(code,dir);return}
    if(['ShiftLeft','ShiftRight','Shift'].includes(code)){keys.add(code);return}
    if(e.repeat)return
    if(code==='KeyF'&&dive.phase==='plane'||code==='Space'&&dive.phase==='fall')diveAction()
    else if(code==='Escape')endDive(dive.phase==='landed')
    else if(code==='KeyP')$('#photo').click()
    return
  }
  if(!flight.active&&['KeyK','Slash','Tab'].includes(code)){
    e.preventDefault()
    if(e.repeat)return
    if(code==='Tab')document.body.classList.toggle('cleanView')
    else panel.open(code==='KeyK'?'garage':'keys')
    return
  }
  if(code==='Escape'&&resizeMini.getAttribute('aria-expanded')==='true'&&resizeMini.offsetWidth){
    expandMini(false);return
  }
  if(code==='Escape'&&document.body.classList.contains('cleanView')){
    document.body.classList.remove('cleanView');return
  }
  if(observing?.show){
    if(code==='Escape'||code==='KeyO'){if(!e.repeat)endInspection();return}
    if(code==='KeyP'){if(!e.repeat)$('#capture').click();return}
    if(['KeyH','KeyV','KeyM','KeyG','KeyX','KeyR','KeyE'].includes(code))endInspection()
  }else if(observing&&code==='Escape'){endInspection();return}
  if(flight.handleKey(e,code))return
  if(code==='KeyJ'&&roam.active&&(rides.kind!=='car'||e.shiftKey)){
    e.preventDefault()
    if(!e.repeat)$('#activities').click()
    return
  }
  if(stereo.handleKey(e,code))return
  if(code==='KeyV'||code==='KeyG'){
    e.preventDefault()
    if(e.repeat)return
    if(code==='KeyV'&&orbit&&!flight.active)leaveOrbit()
    else if(orbit?.picking&&!flight.active)pickOnMap()
    else fullMap()
    return
  }
  if(!e.repeat&&code==='KeyL'&&furnishedRoom()){toggleLight();return}
  if(!e.repeat&&code==='KeyZ'&&(rest.active||furnishedRoom()?.bed)){goToBed();return}
  if(freeFlight){
    if(!e.repeat)enableRotors()
    if(/^(?:Digit|Numpad)?[123]$/.test(code)){
      e.preventDefault()
      if(!e.repeat)instruments.select(Number(code.slice(-1)))
      return
    }
    const dir=movement.direction(code)
    if(dir){
      e.preventDefault()
      if(!e.repeat)movement.press(code,dir)
      return
    }
    if(['Space','KeyQ','ShiftLeft','ShiftRight','Shift'].includes(code)){
      e.preventDefault();keys.add(code);return
    }
    if(code==='KeyC'||code==='KeyP'){
      e.preventDefault()
      if(!e.repeat)code==='KeyC'?instruments.view():$('#photo').click()
      return
    }
    if(code==='Escape'||code==='KeyX'){e.preventDefault();leaveFreeFlight();return}
    if(code==='KeyM'){leaveFreeFlight();openDialog(places);return}
    return
  }
  const dir=movement.direction(code)
  if(dir && (!orbit || !code.startsWith('Arrow'))){
    e.preventDefault()
    if(!e.repeat)pressMove(code,dir)
    return
  }
  if(code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  const move=moveKeys.get(code.replace(/^(Digit|Numpad)/,''))
  if(move&&canPlayMove()){
    e.preventDefault()
    playMove(move)
    return
  }
  if(rides.speedGear&&!orbit&&/^(?:Digit|Numpad)?[123]$/.test(code)){
    e.preventDefault()
    selectSpeedGear(Number(code.slice(-1)))
    return
  }
  const shortcut=drivingShortcut(code)
  if(shortcut)return $('#'+shortcut).click()
  switch(code){
    case 'KeyO':if(!orbit)$('#inspect').click();break
    case 'KeyX':enterFreeFlight();break
    case 'KeyB':transport('bike');break
    case 'KeyL':switchHeadlights();break
    case 'KeyI':switchHighBeam();break
    case 'KeyQ':
      if(!orbit&&rides.kind==='bike')$('#bikeBell').click()
      else if(rides.kind==='car')setHorn(code,true)
      break
    case 'KeyF':transport('car');break
    case 'KeyC':$('#lens').click();break
    case 'KeyR':e.preventDefault();$('#route').click();break
    case 'Space':
      if(rides.kind){
        e.preventDefault();keys.add(code)
        if(rides.speed)enableEngine()
      }
      break
    case 'KeyM':e.preventDefault();openDialog(places);break
    case 'Escape':if(orbit)leaveOrbit();else if(seat)stand();else firstWalk.dismiss();break
    case 'KeyP':$('#photo').click();break
    case 'KeyE':$('#use').click();break
    case 'Equal':case 'Minus':if(orbit){zoomOrbit(e.code==='Minus'?12:-12)}break
    default:keys.add(code);updateButtons()
  }
})
window.addEventListener('keyup',e=>{
  const code=keyCode(e)
  if(code==='KeyQ')setHorn(code,false)
  keys.delete(code)
  movement.release(code)
  updateButtons()
},true)
document.addEventListener('visibilitychange',()=>{
  last=0
  if(document.hidden){rememberWalk();stop()}
  else if(document.hasFocus())enableRotors()
})
window.addEventListener('blur',stop)
window.addEventListener('focus',enableRotors)
window.addEventListener('pointerdown',enableRotors)
window.addEventListener('resize',()=>{
  resetTouch()
  if(!flight.exporting)world.resize()
  if(orbit)regionPlaces.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  dirty=true
})
function zoomOrbit(delta){
  const local=orbit.south||orbit.culture||orbit.zone
  const gallery=orbit.zone==='adminGallery'||orbit.zone==='complexGallery'||orbit.zone==='lakeBridges'
  if(orbit.zone==='valleyBridge'||orbit.zone==='pitchSteps'||orbit.zone==='zhixing'||orbit.zone==='complexLake'||orbit.zone==='complexCourt'){
    orbit.d=MathUtils.clamp(orbit.d*Math.exp(delta*.009),20,84)
    dirty=true
    return
  }
  const max=orbit.ring?2240:orbit.zone==='eastMap'?510:local&&!['westRoads','teachingRoads','academic','teaching'].includes(orbit.zone)?460:1660
  orbit.d=MathUtils.clamp(orbit.d*Math.exp(delta*.009),gallery?16:local?46:110,max)
  dirty=true
}
function look(dx,dy) {
  if(dive){
    dive.look-=dx
    dive.tilt=MathUtils.clamp(dive.tilt-dy,-.66,1)
    return
  }
  if(campus.hoops.move&&!orbit&&!freeFlight)return
  if(rest.active&&!orbit&&!freeFlight){rest.look(dx,dy);dirty=true;return}
  const mode=freeFlight?.pose??orbit??p
  mode.yaw-=dx
  if(freeFlight){
    if(dy)freeFlight.autoPitch=false
    mode.pitch=MathUtils.clamp(mode.pitch-dy,-1.52,1.52);dirty=true;return
  }
  const third=thirdPerson&&!orbit&&!rides.kind&&!seat
  const maxPitch=orbit?.maxPitch??(orbit?.cornerView?.48:orbit?.zone==='complexLake'?.184:orbit?.front?-.065:orbit?-.18:third?walkPitch[1]:1.5)
  mode.pitch=MathUtils.clamp(mode.pitch-dy,orbit?-1.565:walkPitch[0],maxPitch)
  dirty=true
}
const fingers=new Map()
canvas.onpointerdown=e=>{
  if(flight.active||fingers.size>=2)return
  canvas.focus({preventScroll:true})
  canvas.setPointerCapture(e.pointerId)
  const inspect=canInspect()&&(observing?.show||e.button===2||rides.kind==='boat'||
    (e.pointerType==='touch'&&(rides.kind||thirdPerson&&!(tx||tz))))
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,inspect})
  if(inspect&&e.button===2)beginInspection()
}
canvas.onpointermove=e=>{
  const f=fingers.get(e.pointerId)
  if(!f)return
  const prev=pinchGap(fingers)
  const dx=e.clientX-f.x,dy=e.clientY-f.y
  f.x=e.clientX;f.y=e.clientY
  if(!prev&&!dive&&!orbit&&!rides.kind&&!freeFlight&&!observing?.show)firstWalk.observe('look',Math.hypot(dx,dy))
  const speed=(e.pointerType==='touch'?.0055:.0036)*panel.sensitivity
  if(freeFlight&&prev){
    instruments.zoom(Math.log(prev/pinchGap(fingers)))
  }else if(canInspect()&&(prev||f.inspect)){
    if(prev)adjustInspection(0,0,Math.log(prev/pinchGap(fingers)))
    else if(dx||dy)adjustInspection(dx*speed*1.55,dy*speed)
  }else if(orbit&&prev){
    zoomOrbit((prev-pinchGap(fingers))*.4)
  }else if(orbit&&(e.buttons===2||e.shiftKey!==!!orbit.pan)){
    const {span,yaw:a}=orbitFrame(orbit,world.camera.aspect)
    const scale=span/innerHeight,vertical=dy/Math.max(.28,-Math.sin(orbit.pitch))
    orbit.x=MathUtils.clamp(orbit.x-(dx*Math.cos(a)+vertical*Math.sin(a))*scale,0,1890)
    orbit.z=MathUtils.clamp(orbit.z-(-dx*Math.sin(a)+vertical*Math.cos(a))*scale,-85,1280)
    dirty=true
  }else{endInspection();look(dx*speed,dy*speed)}
}
canvas.oncontextmenu=e=>{if(dive||orbit||canInspect())e.preventDefault()}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{
  if(freeFlight){
    e.preventDefault()
    instruments.zoom(MathUtils.clamp(e.deltaY*(e.deltaMode===1?.045:.0013),-.45,.45))
  }else if(canInspect()){
    e.preventDefault()
    adjustInspection(0,0,MathUtils.clamp(e.deltaY*(e.deltaMode===1?.045:.0013),-.45,.45))
  }else if(orbit&&!flight.active){
    e.preventDefault()
    zoomOrbit(e.deltaY*.09)
  }
},{passive:false})
const stick=$('#stick')
const resetStick=bindHold(stick,()=>{if(!dive){resumeWalk();enableEngine()}},()=>{
  tx=tz=0
  stick.firstElementChild.style.transform=''
},e=>{
  const input=stickInput(e.clientX,e.clientY,stick.getBoundingClientRect())
  tx=input.x;tz=input.z
  stick.firstElementChild.style.transform='translate('+tx*66+'%,'+tz*66+'%)'
})
function resetTouch(){
  fingers.clear()
  resetStick()
  for(const release of releaseHolds)release()
}
function tick(now) {
  if(horn.active&&!canHonk())stopHorn()
  if(raid?.blocked){
    last=0
    requestAnimationFrame(tick)
    return
  }
  const drivingCar=rides.kind==='car'?rides.car:null
  stereo.driving(!!drivingCar&&!dive&&!orbit&&!flight.active&&!blocked()&&!document.hidden&&document.hasFocus(),drivingCar)
  if($('#settings').open){
    ufo.silence()
    last=now;panel.tick(now);requestAnimationFrame(tick);return
  }
  if(intro?.active){
    intro.step(now)
    campus.avatar(p,false)
    requestAnimationFrame(tick)
    return
  }
  if(!raidGuest&&now-lastSample>1000){
    lastSample=now
    lastWalk=positionOf(walkingPoint())??lastWalk
  }
  const elapsed=last?Math.max(0,(now-last)*.001):0
  const dt=Math.min(.14,elapsed)
  last=now
  const controller=movingLift()
  if(controller){
    controller.update(p,Math.min(.25,elapsed),message)
    if(!liftMoving())document.body.classList.remove('in-admin-lift')
    campus.avatar(p,false)
    render()
    requestAnimationFrame(tick)
    return
  }
  if(flight.exporting){
    requestAnimationFrame(tick)
    return
  }
  if(library.balconies.tick(dt))dirty=true
  if(library.gates.tick(dt,p))dirty=true
  if(rushEnabled&&!document.hidden&&!blocked())syncRush(dt)
  const weatherMoving=world.weather.update(dt)
  const eligible=!raid.active&&world.weather.clearNight&&!world.weather.showingFireworks&&!race.active&&!dive&&!flight.active
  if(ufo.tick(dt,{eligible,paused:document.hidden||(!ufo.lifting&&blocked()),
    player:!observing&&!campus.hoops.move?walkingPoint():null,drone:freeFlight?.pose}))dirty=true
  if(ufo.lifting){
    const lifted=ufo.liftPose()
    campus.avatar(lifted.actor,true,dt)
    world.draw(lifted.view)
    requestAnimationFrame(tick)
    return
  }
  if(rides.fadeMarks(dt))dirty=true
  if(emblems.update(dt,orbit||freeFlight||flight.active||dive?null:p))dirty=true
  if(preview.active){
    if(!document.hidden){
      if(!preview.paused)campus.updateWater(dt)
      if(!preview.paused||dirty||weatherMoving)world.draw(preview.frame(dt,world.camera.aspect))
      dirty=false
    }
    requestAnimationFrame(tick)
    return
  }
  if(flight.active){
    flight.advance(elapsed)
    campus.avatar(p,false)
    if(dirty||weatherMoving)render()
    requestAnimationFrame(tick)
    return
  }
  const waterMoving=!blocked()&&campus.updateWater(dt)
  if(dive){
    if(!document.hidden&&!blocked()){
      advanceDive(dt)
      render()
    }
    requestAnimationFrame(tick)
    return
  }
  if(freeFlight){
    advanceFreeFlight(dt)
    campus.avatar(p,false)
    if(dirty||waterMoving||weatherMoving)render()
    requestAnimationFrame(tick)
    return
  }
  if(!blocked()){
    const down=k=>Number(keys.has(k))
    const a=down('ArrowRight')-down('ArrowLeft'),b=down('ArrowDown')-down('ArrowUp')
    if(orbit&&(a||b))look(a*dt*1.7,b*dt*1.3)
    const input=movement.sample(dt)
    const dx=campus.hoops.move?0:input.x+tx,dz=campus.hoops.move?0:input.z+tz
    const moving=!!(dx||dz)
    if(moving&&!wasMoving)resumeFollow()
    wasMoving=moving
    if(observing){
      if(observing.kind!==rides.kind||!canInspect())endInspection()
      else{
        const returning=observing.returnTime>0
        stepInspection(observing,dt)
        if(returning&&!observing.returnTime)endInspection()
        if(returning||observing?.auto)dirty=true
      }
    }
    // The steps and the standing rider advance at the same horizontal speed.
    let belt=0
    if(!orbit&&!rides.kind&&!seat&&atDining()){
      const q=dorm.local(p)
      belt=beltDirection(q.x,q.z-CANTEEN_Z)
    }
    if(!moving||orbit||seat||rides.kind||belt||campus.seated())footSpeed=0
    const rideStart=rideStepStart(p,rides.kind)
    if(!orbit&&rides.kind){
      const rowing=rides.kind==='boat'
      if(observing)rides.setInspectionAngle(observing.returnTime?null:observing.angle)
      rides.step(p,dx,dz,dt,running(),braking||keys.has('Space'))
      if(rowing&&!rides.kind){
        endInspection();stop();message('已回到'+(campus.rowing.lastLanding??'湖上栈桥'))
      }
      engine.drive(rides,dz,panel.engineVolume)
      dirty=true
    }else if(belt){
      const z=p.z+belt*dt*beltSpeed
      if(canWalk(p.x,z)){
        p.z=z
        const local=dorm.local(p).z-CANTEEN_Z
        if(belt<0&&local<arcade.top){
          const exit=p.z+arcade.top-.48-local
          if(canWalk(p.x,exit))p.z=exit
          message('已到一饭二楼，前方是风味餐厅')
        }
      }
      bob=0;dirty=true
    }else if(!seat&&!orbit&&(dx||dz)&&!campus.seated()){

      // Integrate the speed ramp over the frame. Release still stops immediately.
      const target=travelSpeed(),tau=.065
      const change=(target-footSpeed)*(1-Math.exp(-dt/tau))
      const travel=thirdPerson?target*dt-change*tau:target*dt
      footSpeed+=change
      const moved=movePlayer(p,dx,dz,travel,canWalk)
      if(moved>1e-6){
        firstWalk.observe('walk',moved)
        stuckTime=0
        stride+=moved;bob=.023*Math.sin(stride*3.45)
        dirty=true
      }else{
        if(bob){bob=0;dirty=true}
        stuckTime+=dt
        if(stuckTime>.42){
          if(inDorm()||atDining()){
            const q=dorm.local(p)
            const bay=dormRoomAt(q.x,q.z,q.ground)
            if(bay&&bay.z<8.36)message(bay.z<2.3?'阳台到头了，淋浴间在右侧':'沿中间过道走，转身从 '+bay.number+' 出门')
            else if(restroomSide(q.x,q.z))message('从中间过道返回西梯平台')
            else if(isTerrace(q.x,q.z))message('沿西阳台走到楼梯平台，两侧都能回走廊')
            else if(q.ground===EAST_DECK&&q.x>35.5)message('沿三楼天桥向南可到东七、东六、东五和东四')
            else if(isEastTerrace(q.x,q.z,q.ground))message('东阳台中段通往两排走廊，下楼后可去东侧出口')
            else if(isCore(q.x,q.z))message('面向东，左侧下楼，右侧上楼。在半层平台折返')
            else if(isEastStair(q.x,q.z))message('沿东楼梯走到半层平台，转身走另一段台阶')
            else if(inCourt(q.x,q.z)&&!isCore(q.x,q.z))message('沿楼梯侧面或两端连廊到对面')
            else if(isWestStair(q.x,q.z)||q.x<=WEST.flight&&q.z>8)message('楼梯在两排走廊之间，走到半层平台后折返')
            else if(onLane(q.x,q.z))message('沿小地图橙线走到东八和东七之间的桥下通道')
            else if(inLink(q.x,q.z))message(q.z<EXIT_Z-3?'沿连廊向南走到东侧出口':'桥下通道向东通往宿舍路')
            else if(q.z>=8 && q.ground===0)message('向东走到尽头，右转进连廊')
            else if(q.z>=16.75)message('沿单号走廊走，两端和中楼梯旁都可到对面')
            else if(q.z>=8)message('东、中、西三处楼梯都能上下楼')
            else if(q.z>CANTEEN_Z+arcade.top&&q.x>=arcade.west&&q.x<=arcade.east)message('面对一饭，左侧扶梯上行，右侧可走楼梯')
            else if(q.z<=CANTEEN_Z&&q.ground>1.25&&q.ground<6.2)message('沿扶手直行，经过平台继续上下楼')
            else if(q.z<CANTEEN_Z-15.5 && Math.abs(q.x)<18)message(east.state.food?'身后有空座，靠近餐椅即可入座':'按 E 点餐，向左右移动可以换档口')
            else if(q.z<CANTEEN_Z)message(q.ground>6?'从窗口前的楼梯下到一楼':'从正门进来向左转，沿楼梯上二楼')
            else message(q.z>ROAD_Z?'沿小地图橙线走到东八东侧连廊':'沿一饭门前的宽台阶上楼')
          }else if(onLink(p.x,p.z,p.ground)||atResidence(p.x,p.z)){
            const q=residenceAt(p.x,p.z)?.local(p)
            const north=isNorthDorm(q?.building)
            const bay=q&&buildingRoomAt(q)
            if(bay&&bay.z<8.36)message('沿中间过道，从 '+bay.number+' 出门')
            else if(bay&&Math.abs(bay.x)<1.3)message('靠近寝室门按 E 开门')
            else if(isWestDorm(q?.building)||westDeckAt(p.x,p.z,p.ground))message(westDormHint(p))
            else if(splitLinkAt(p.x,p.z))message('沿连廊向北到东十，向南到东九')
            else if(isSplitDorm(q?.building))message(p.ground===EAST_DECK?'向楼栋中间走，过天桥到另一翼':'面向楼梯走右侧，在半层平台折返。三楼天桥连接两翼')
            else if(nearNorthLink(p.x,p.z))message('北侧是东十三，南侧是东十二')
            else if(north)message(q.building!=='东十四'&&p.ground===EAST_DECK?'三楼西端的天桥连通东十二和东十三':'两排走廊之间有两座楼梯，走到半层平台后折返')
            else if(p.x>1160)message('三楼西侧天桥连接东一至东三，东侧天桥连接东一和东二')
            else message('面向楼梯，右侧上楼，左侧下楼。三楼向北通往东八')
          }else if(inTeaching())message(campus.valley.hint(p)||'沿连廊回到楼梯口')
          else if(inWestDining())message(westDiningHint(p.ground))
          else if(campus.market.inside(p.x,p.z))message(p.ground>4.6?'沿货架之间的通道走，出口在中央楼梯':'从商业中心正门沿楼梯上二楼')
          else if(library.gates.reader(p))message('按 E 或点「刷学生卡」开闸')
          else if(library.balconyLocation(p))message('靠近玻璃门按 E 开关阳台门')
          else if(inLibrary())message('沿书架之间的过道走，按 R 可导航出馆')
          else if(underLibrary())message('绕开方柱，从台阶之间通往广场。按 E 带路上楼')
          else if(campus.location(p).startsWith('图书馆'))message('对准台阶，避开扶手。正门请在闸机前刷学生卡')
          else if(campus.location(p)==='东八')message('走到东八与东七之间，从桥下转入连廊')
          else if(p.ground>7&&p.x>=606&&p.x<=610&&Math.abs(p.z-549)<3)message('向北去体育馆，向西走侧梯下到泳池连廊')
          else message('这里走不通，沿小地图上的道路走')
          stuckTime=-4
        }
      }
    }else{
      stuckTime=0
      if(bob){bob=0;dirty=true}
    }
    if(!orbit&&campus.update(p,dt,message))dirty=true
    if(raid.active){
      raid.update(dt,moving&&running())
      dirty=true
    }
    if(!raid.active&&!observing?.show&&!campus.hoops.move&&!race.active&&!document.hidden){
      const spot=emblems.check(roamingPoint(),rideStart)
      if(spot){collected(spot,panel.soundEnabled);dirty=true}
    }
    if(dirty||dx||dz)updateButtons()
  }
  race.tick()
  if(east.rooms.active)east.rooms.update((residenceAt(p.x,p.z)??dorm).local(p))
  if(rest.active&&!blocked()&&!orbit){
    rest.update(dt)
    dirty=true
  }
  if(east.state.shower && (!inDorm()||dorm.local(p).z>8.36)){
    east.room.setShower(false);east.state.shower=false
  }
  if(east.west.running && !blocked() && !orbit)dirty=true
  if(east.state.shower && !blocked() && !orbit)dirty=true
  if(east.state.food&&!atDining()){
    east.state.food=null;message('已离开一饭，餐盘已归还')
  }
  const walking=(thirdPerson||!!observing||!!campus.hoops.move)&&!seat&&!rides.kind&&!orbit&&!inAcademicLift()
  if(walking&&!observing){
    if(followGround===null||Math.abs(p.ground-followGround)>.65)followGround=p.ground
    else if(Math.abs(p.ground-followGround)>.001){
      followGround+=(p.ground-followGround)*(1-Math.exp(-dt*18))
      dirty=true
    }else followGround=p.ground
  }else followGround=null
  if(campus.avatar(p,walking,dt))dirty=true
  if(dirty)render()
  else if(waterMoving||weatherMoving)world.draw(view())
  requestAnimationFrame(tick)
}
const flight=skyControls(world,()=>{endInspection();if(rest.active)stand();if(freeFlight)leaveFreeFlight();stop()},()=>{dirty=true},message,roam.sky)
ufo=ufoEvent(world,{stop,wake(){
  flight.setWeather('clear',false)
  arriveAtHomeOrPin(departure.home)
  const room=furnishedRoom()
  if(room){
    sit(rest.start({...room,bed:bunks[1]},true))
    document.body.classList.add('resting')
  }
  canvas.focus({preventScroll:true})
}})
$('#ufoStart').onclick=()=>{
  if(race.active||world.weather.showingFireworks){
    $('#ufoHint').textContent='请先结束计时赛或烟花秀'
    return
  }
  $('#ufoHint').textContent='晴夜 · 图书馆广场'
  $('#settings').close()
  firstWalk.dismiss()
  jump(plaza)
  flight.setWeather('clear',true)
  ufo.start()
  canvas.focus({preventScroll:true})
}
const panel=settings(world,flight,()=>{
  stop();endInspection()
  document.body.classList.remove('cleanView')
  if(document.pointerLockElement)document.exitPointerLock()
},(id,stored)=>{
  const kind=id==='bike'?'bike':'car'
  const current=campus.parking.current
  if(current&&(!current.owned||current.id!==id)&&!campus.ride(rides.kind,p))
    return message('请先在空旷处停车，再换车')
  if(kind==='car'){
    if(!rides.selectCar(id,p))return
    paintCarChoice()
  }
  if(rides.kind!==kind)transport(kind)
  else dirty=true
  if(!stored)message('外观仅在本次游戏内生效')
},()=>{dirty=true;canvas.focus({preventScroll:true});enableRotors()},()=>campus.ride(rides.kind,p))
paintCarChoice()

function visitBalcony(complex=false){
  jump({area:'campus',x:innerLink.x,z:complex?997:1067,ground:thirdFloor,yaw:complex?Math.PI:0,pitch:-.08})
}
function visitStone(){
  const yaw=world.camera.aspect<1?.32:.61
  jump({area:'campus',x:rockX+1.15,z:1142.35,ground:.044,yaw,pitch:.206})
}
const galleryStart={area:'campus',x:687,z:607.2,ground:3.6,yaw:-1.39,pitch:-.06}
function visitResidence(id){
  const shared=sharedEastStop(id)
  if(shared)return jump(shared)
  const b=[...brickDorms,...residences].find(b=>b.name===id)
  if(b)return jump({area:'campus',x:b.entry,z:b.z,ground:0,yaw:Math.PI/2,pitch:.025,label:b.name+' · 东楼梯'})
  if(id==='east-gallery'){
    const x=1053.2,z=207.1
    return jump({area:'campus',x,z,ground:crossingHeight(x,z),yaw:3.55,pitch:.131})
  }
  if(id==='bike-parking')return jump(dorm.global({x:16,z:4.05,ground:0,yaw:1.43,pitch:-.08,label:'东八 · 自行车停放区'}))
  if(id==='street-parking')return jump({area:'campus',x:1153.9,z:192.25,ground:0,yaw:1.13,pitch:-.24,label:'东八 · 停车位'})
  jump(id==='west-link'?westLinkSpot:linkSpot)
  if(id==='east-link-view')showDistrict('eastLink')
}
function visitCanteen(plan){
  jump(dorm.global({x:23,z:CANTEEN_Z+15.2,ground:0,yaw:.31,pitch:.237,label:'一饭 · KFC'}))
  if(plan)showDistrict('canteenPlan')
}
function visitGrade(id){
  if(id==='qgrade'){
    // Start just inside the southbound lane, clear of the east-west navigation snap.
    const [x,crossing]=teachingNodes.qCross,z=crossing+1
    return jump({area:'campus',x,z,ground:crossingHeight(x,z),yaw:Math.PI,pitch:-.05,label:'求是路 · 前往工一'})
  }
  const west=id==='grade-west',x=west?912:1050,z=177
  jump({area:'campus',x,z,ground:crossingHeight(x,z),yaw:Math.PI,pitch:-.048})
}
race=racePanel({syncChoices:preferenceMenu($('#race')),campus,rides,stop,message,scene:world.scene,player:()=>p,marker:raceMarker,
  launch(car,goal,track){
    firstWalk.dismiss()
    const {area,label,x,z,ground,yaw,pitch}=goal
    jump({area,label,x,z,ground,yaw,pitch})
    const bike=car==='bike'
    if(!bike){
      if(!rides.selectCar(car))return
      paintCarChoice()
    }
    const restore=track.id==='nanting'?flight.nightRace():null
    transport(bike?'bike':'car')
    if(restore&&rides.kind==='car'&&!rides.headlights)rides.toggleHeadlights()
    campus.guide(goal)
    canvas.focus({preventScroll:true})
    return restore
  },
  capture(){world.draw(view());return canvas}
})
$('#raceEgg').onclick=()=>{
  $('#settings').close()
  race.open()
}
let pausedRunMode
raid=campusRaid({world,markup:raidMarkup,message,player:()=>p,bike:()=>rides.kind==='bike',
  stop(){
    if(!raidGuest)pausedRunMode=runMode
    stop()
    ufo.silence()
  },
  onReturn(){
    runMode=pausedRunMode
    last=0;dirty=true
    updateButtons()
    canvas.focus({preventScroll:true})
    enableRotors()
    if(rides.kind==='car')enableEngine()
  },
  allowed:()=>!race.active&&!dive&&!flight.active&&!ufo.lifting&&!world.weather.showingFireworks,
  spawn(target){
    firstWalk.dismiss()
    jump(target)
    thirdPerson=!target.firstPerson
    flight.setWeather('clear',false)
  }
})
function visitRing(id,room,track){
  if(id==='ring-race'){
    jump(campus.lapStart)
    race.open(room,track)
    return
  }
  if(id==='ring-map'){
    jump(spotByKey.get('ringSouthGate'))
    fullMap()
    return selectAtlas('ring')
  }
  jump(campus.lapStart)
  if(id==='ring-su7'||id==='ring-fsae'){
    const car=id.slice(5)
    if(!rides.selectCar(car))return panel.open('garage',car)
    paintCarChoice()
  }
  transport(id==='ring-bike'?'bike':'car')
  campus.guide(campus.lapStart)
}
function visitGates(){
  jump(spotByKey.get('southGate'))
  fullMap()
  selectAtlas('gates')
}
function visitWestMap(){
  jump(spotByKey.get('w1'))
  showDistrict('west')
}
function visitTwins(start){
  if(start==='teaching-twins'){
    jump(teachingSites.find(site=>site.label==='教一').spot)
    showDistrict('twin')
  }else jump(classStart(start==='teach1'?'1-501':'2-101'))
}
function visitTeachingMap(){
  jump(spotByKey.get('valley'))
  showDistrict('teachingArea')
}
function visitLink(){
  if(raidGuest||raid.blocked)return
  preview.close()
  if(location.hash.split('?')[0]==='#campus-raid')return raid.open()
  if(dive)endDive(false)
  flight.exit()
  const [hash,query]=location.hash.split('?'),id=hash.slice(1)
  if(labs.open&&hash!=='#lab-atlas')labs.close()
  const params=new URLSearchParams(query)
  if(params.has('weather')||params.has('night')){
    flight.setWeather(params.get('weather')??undefined,params.has('night')?params.get('night')==='1':undefined)
  }
  if(Object.hasOwn(administrationStarts,id))return jump(administrationStart(id))
  if(Object.hasOwn(diningViews,id))return jump({area:'campus',...diningViews[id]})
  if(hash==='#lab-atlas'){
    jump(labSpot(labBuildings[0].rooms[0],true))
    return openLabAtlas()
  }
  const entrance=labStartAt(id)??collegeStart(id)
  if(entrance)return jump(entrance)
  if(hash.startsWith('#region-')){
    jump(campus.departure)
    fullMap()
    return focusRegion(regionById(hash.slice(8)))
  }
  if(hash==='#skydive')return startDive()
  if(hash==='#drone')return launchAtLake(params.get('view')==='fpv')
  if(hash==='#flight'){
    jump(campus.departure)
    fullMap()
    return flight.start(Number(params.get('t'))||0,params.get('tour'))
  }
  if(['#track-access','#track-access-view','#track-bend','#track-bend-view'].includes(hash)){
    const bend=hash.startsWith('#track-bend')
    jump({area:'campus',ground:.057,pitch:.21,...(bend?{x:756,z:600,yaw:-Math.PI/2}:{x:712,z:595.25,yaw:Math.PI/2})})
    if(hash.endsWith('-view'))localView()
    return
  }
  if(hash==='#court-wall'||hash==='#court-wall-view'){
    jump({area:'campus',x:711,z:607.65,ground:7.2,yaw:-1.37,pitch:.17})
    if(hash.endsWith('-view'))showDistrict('courtWall')
    return
  }
  if(hash==='#track-gallery'||hash==='#track-gallery-view'){
    jump(galleryStart)
    if(hash.endsWith('-view'))showDistrict('gallery')
    return
  }
  if(hash==='#gates')return visitGates()
  if(hash==='#ring-race')return visitRing(id,params.get('room')??undefined,params.get('track'))
  if(['#ring-map','#ring-drive','#ring-bike','#ring-su7','#ring-fsae'].includes(hash))return visitRing(id)
  if(hash==='#west-map')return visitWestMap()
  if(Object.hasOwn(westViews,id))return visitWestDorms(id)
  const westStart=westStartById.get(id)
  if(westStart)return jump(westStart)
  if(['#teaching-twins','#teach1','#teach2'].includes(hash))return visitTwins(id)
  if(hash==='#teaching-map')return visitTeachingMap()
  if(hash==='#third-court')return jump(thirdCourtStart)
  if(hash==='#classroom')return jump(classStart(params.get('room'))||classStart('4-101'))
  if(hash==='#academic-map'){
    jump(engineeringStart)
    return showDistrict('academic')
  }
  if(hash==='#faculty-view'){
    jump(eastStop(facultyHomes[0].site,campus.walk))
    return showDistrict('faculty')
  }
  if(hash==='#erfan-north'){
    jump({area:'campus',...diningViews['erfan-stairs']})
    return showDistrict('erfanNorth')
  }
  if(hash==='#erfan-view'||hash==='#erfan-roof'){
    jump(spotByKey.get('n4'))
    return showDistrict(hash==='#erfan-view'?'erfan':'erfanRoof')
  }
  if(hash==='#tech-pass')return jump(techPassStart)
  if(hash==='#tech-road')return visitTechRoad()
  if(hash==='#tech-bridge')return jump(techBridgeStart)
  if(hash==='#tech'||hash==='#tech-view')return visitTech(hash==='#tech-view')
  if(hash==='#pinkGrove')return jump(groveView(params.get('view')))
  if(hash==='#valley-stone-back')return jump(valleyStoneBack)
  if(hash==='#valley-bridge'||hash==='#valley-bridge-view'){
    jump(valleyBridgeStart)
    if(hash.endsWith('-view'))showDistrict('valleyBridge')
    return
  }
  if(hash==='#academic-south'||hash==='#academic-south-view'){
    jump(southStairStart)
    if(hash.endsWith('-view'))changeOrbit(southStairView())
    return
  }
  if(hash==='#science-balcony')return jump(scienceBalconyStart)
  if(hash==='#academic-spine'||hash==='#academic-spine-view'){
    jump(spineStart)
    if(hash.endsWith('-view'))showDistrict('academicSpine')
    return
  }
  if(hash==='#lab-bridge'||hash==='#lab-bridge-view'){
    jump(labStart)
    if(hash.endsWith('-view'))showDistrict('labBridge')
    return
  }
  if(hash==='#eng-bridge'||hash==='#eng-bridge-view'){
    jump(engineeringStart)
    if(hash.endsWith('-view'))showDistrict('engineering')
    return
  }
  if(hash==='#academic-roads'||hash==='#academic-roads-view'){
    const [west,mid]=teachingNodes.qEng3,[east]=teachingNodes.eng9
    const x=west+12,z=mid+1.75
    jump({area:'campus',x,z,ground:crossingHeight(x,z),yaw:-Math.PI/2,pitch:-.035,firstPerson:true})
    if(hash.endsWith('-view'))changeOrbit({...districtOrbit('teachingRoads'),
      title:'工学馆与实验楼 · 三条横路',x:(west+east)/2,z:mid,
      d:341,radius:378,frame:.91,yaw:-Math.PI/2,pitch:-1.14})
    return
  }
  if(hash==='#campus-roads'){
    jump(libraryEntrance)
    return showDistrict('teachingRoads')
  }
  if(hash==='#lecture-hall'||hash==='#lecture-door'){
    jump(lectureDoor)
    if(hash==='#lecture-hall')showDistrict('lectureHall')
    return
  }
  if(hash==='#lecture-view'||hash==='#lecture-plan'||hash==='#lecture-walk'){
    jump(lectureStart)
    if(hash!=='#lecture-walk')showDistrict(hash==='#lecture-plan'?'lecturePlan':'lecture')
    return
  }
  if(hash==='#cricket-view'){
    jump({area:'campus',x:387,z:601,ground:0,yaw:Math.PI/2,pitch:-.06,label:'板球场环路'})
    return showDistrict('cricket')
  }
  if(hash==='#grove-view'||hash==='#volleyball'||hash==='#grove-basket'){
    jump(hash==='#grove-basket'?{x:454,z:635,yaw:0,pitch:-.12,ground:0,area:'campus'}:
      {x:536,z:677,yaw:0,pitch:-.12,ground:0,area:'campus'})
    if(hash==='#grove-view')showDistrict('grove')
    return
  }
  if(['#nanting-road','#nanting-curve','#campus-fence'].includes(hash)){
    jump(spotByKey.get('nanting'))
    showDistrict('westRoads')
    const views={
      '#nanting-road':{x:462,z:557,d:410},
      '#nanting-curve':{x:489,z:682,d:92},
      '#campus-fence':{x:477,z:700,d:51,pitch:-.62}
    }
    Object.assign(orbit,views[hash])
    return
  }
  if(hash==='#nanting-view'){
    jump(spotByKey.get('nanting'))
    return showDistrict('westRoads')
  }
  if(hash==='#tennis-view'||hash==='#gym-courts'){
    jump({area:'campus',x:506,z:500.5,yaw:-.29,pitch:-.065,ground:0})
    return showDistrict(hash==='#gym-courts'?'gymCourts':'tennis')
  }
  if(hash==='#gym-pool'){jump(spotByKey.get('gym'));return showDistrict('poolView')}
  if(hash==='#park-landing'||hash==='#park-landing-view'){
    jump({area:'campus',x:gymBridge.x,z:gymBridge.head+12,ground:gymBridge.top,yaw:0,pitch:-.07,label:'公园天桥 · 坡顶广场'})
    if(hash==='#park-landing-view'){
      showDistrict('gymBridge')
      Object.assign(orbit,{x:627,z:332,d:78,pitch:-.59,yaw:-.86})
    }
    return
  }
  if(hash==='#gym-bridge'||hash==='#gym-bridge-view'){
    jump({area:'campus',x:626,z:399,ground:7.2,yaw:0,pitch:-.11,label:'体育馆 · 公园天桥'})
    if(hash==='#gym-bridge-view')showDistrict('gymBridge')
    return
  }
  if(hash==='#gym-view'){jump(spotByKey.get('gym'));return showDistrict('gymWide')}
  if(hash==='#complex-landing'||hash==='#admin-landing'){
    const college=hash==='#complex-landing'
    return jump({area:'campus',x:1252,z:college?1011:1055,ground:secondFloor,yaw:college?1.28:1.83,pitch:-.04})
  }
  if(hash==='#third-balcony')return visitBalcony()
  if(hash==='#complex-court'){
    jump(spotByKey.get('auto'))
    return showDistrict('complexCourt')
  }
  if(hash==='#lake-wing'){
    jump({area:'campus',x:1175.6,z:1088.95,ground:.79,yaw:-Math.PI/2,pitch:-.035})
    return showDistrict('lakeWing')
  }
  if(hash==='#complex-lake'||hash==='#lake-facades'){
    jump(spotByKey.get('auto'))
    return showDistrict(hash==='#lake-facades'?'lakeFacades':'complexLake')
  }
  if(hash==='#sixth-balcony'||hash==='#sixth-balcony-view'){
    return visitSixthBalcony(balconyLanding(params),hash.endsWith('-view'))
  }
  if(hash==='#complex-balcony')return visitBalcony(true)
  if(hash==='#gate-plan'||hash==='#deck-plan'){
    jump(spotByKey.get('auto'))
    return showDistrict(hash==='#gate-plan'?'gatePlan':'deckPlan')
  }
  if(hash==='#water-courts'||hash==='#court-view'){
    jump(spotByKey.get('auto'))
    return showDistrict(hash==='#water-courts'?'waterCourts':'courtView')
  }
  if(hash==='#flowers'||hash==='#flowers-view'){
    jump({area:'campus',x:1186,z:1128.55,ground:1.68,yaw:-1.24,pitch:-.07,label:'行政楼 · 花桥'})
    if(hash==='#flowers-view')showDistrict('flowerBridge')
    return
  }
  if(hash==='#bridge-fountain'){
    const view=districtOrbit('bridgeFountain')
    // Keep the plume beside the avatar when returning to the promenade.
    const yaw=view.yaw+(thirdPerson?.26:0)
    jump({area:'campus',...view.shore,yaw,pitch:.1,label:view.title})
    return changeOrbit(view)
  }
  if(hash==='#zhixing'||hash==='#zhixing-view'){
    jump({area:'campus',x:1108,z:1079,ground:.296,yaw:1.282,pitch:.176,label:'知行亭'})
    if(hash==='#zhixing-view')showDistrict('zhixing')
    return
  }
  if(hash==='#lake-road'){jump(spotByKey.get('southTrack'));return showDistrict('southBend')}
  if(hash==='#stand-press-view'){
    jump({area:'campus',x:691.55,z:546,ground:7.2,yaw:.06,pitch:-.06,label:'北田径场 · 主席台后廊'})
    return changeOrbit({...cultureOrbit(true),title:'北田径场 · 主席台',x:696,z:532,d:37.5,yaw:2.23,pitch:-.035})
  }
  if(hash==='#stand-stairs')return jump({area:'campus',x:719,z:540,ground:.057,yaw:1.04,pitch:.05,label:'北田径场 · 看台双梯'})
  if(hash==='#track-drinks')return jump(trackKiosk)
  if(hash==='#a-west')return jump(westGateSpot)
  if(hash==='#garage'){jump(campus.departure);panel.open();return}
  if(/^#library-(steps|grove)(-view)?$/.test(hash))return visitLibrarySteps(id)
  if(hash==='#library-ramp')return jump(librarySpots.find(s=>s.label==='后广场骑行坡道'))
  if(hash==='#library-garden'){jump(libraryEntrance);return showDistrict('garden')}
  if(hash==='#pitch-steps'||hash==='#pitch-steps-view'){
    const x=1005.1,z=735.5
    jump({area:'campus',x,z,ground:shoreLevel(x,z),yaw:2.31,pitch:-.235,label:'小足球场 · 临湖台阶'})
    if(hash==='#pitch-steps-view')showDistrict('pitchSteps')
    return
  }
  if(hash==='#football-view'){
    jump(spotByKey.get('mini'))
    showDistrict('sports')
    Object.assign(orbit,{title:'小足球场与南田径场',x:930,z:754,d:133,yaw:2.50,pitch:-.471})
    return
  }
  if(hash==='#sports-map'||hash==='#a-layout'){
    jump(spotByKey.get('a'))
    return showDistrict(hash==='#sports-map'?'sportsMap':'aLayout')
  }
  if(hash==='#grade-east'||hash==='#grade-west'||hash==='#qgrade')return visitGrade(id)
  if(hash==='#east-map'){jump(campus.departure);return showDistrict()}
  if(dormGateStarts.has(id))return jump(dormGateStarts.get(id))
  if(hash==='#market-view'){jump(spotByKey.get('market'));return localView()}
  if(hash==='#market-inside')return jump(dorm.spots.find(s=>s.label==='超市 · 二楼货架'))
  if(['#east-link','#east-link-view','#west-link','#east-gallery','#bike-parking','#street-parking'].includes(hash))return visitResidence(id)
  if(hash==='#east9-11'){
    jump(splitSpots[2])
    return showDistrict('splitDorms')
  }
  if(hash==='#east123'){
    visitResidence('东二')
    return localView()
  }
  if(hash==='#east678'){
    visitResidence('东七')
    showDistrict('eastLink')
    Object.assign(orbit,{title:'东六、东七、东八',z:221,d:148,pitch:-1.31})
    return
  }
  if(/^#east[1-7]$/.test(hash))return visitResidence('东'+'一二三四五六七'[Number(hash.at(-1))-1])
  if(hash==='#canteen-plan'||hash==='#kfc')return visitCanteen(hash==='#canteen-plan')
  if(hash==='#canteen-street')return jump(dorm.global({x:2.85,z:CANTEEN_Z+11.2,ground:0,yaw:1.315,pitch:.088,label:'东八 · 一饭街景'}))
  if(hash==='#canteen-west')return jump(dorm.global({x:belts[0],z:CANTEEN_Z+10.2,ground:0,yaw:0,pitch:.115,label:'一饭 · 西侧扶梯'}))
  if(hash==='#canteen2')return jump(dorm.spots.find(o=>o.label==='一饭二楼'))
  if(hash==='#blossom-deck')return visitBlossomDeck()
  if(hash==='#crossing-bridge'||hash==='#crossing-deck')return jump(hash==='#crossing-deck'?crossingDeck:crossingStreet)
  if(hash==='#noon-rush')return setRush(true)
  if(hash==='#world-crossing'||hash==='#world-crossing-walk')return visitCrossing(hash==='#world-crossing')
  if(hash==='#bridge-east'||hash==='#bridge-library'){
    const east=hash==='#bridge-east',z=east?353:410
    return jump({area:'campus',x:1000,z,ground:crossingHeight(1000,z),yaw:east?Math.PI:0,pitch:-.058})
  }
  if(hash==='#lake-bridges'){jump(lakeStarts[0]);return showDistrict('lakeBridges')}
  if(/^#lake-[234]$/.test(hash))return jump(lakeStarts[Number(hash.at(-1))-2])
  if(Object.hasOwn(complexStarts,id))return jump(complexStarts[id])
  if(hash==='#dean')return jump(sixthStart('dean',sixth))
  if(hash==='#620')return jump(sixthStart(params.get('room'),sixth)??lab620Start)
  if(hash==='#532')return jump(firstRoom)
  if(/^#library-[3-7]f$/.test(hash))return jump(library.upperSpots[Number(hash.at(-2))-3])
  if(hash==='#library-balcony')return jump(library.balconySpot)
  if(hash==='#library-gate')return jump(library.gateSpot)
  if(hash==='#library-2f')return jump(library.spots[0])
  if(hash==='#library-1f'||hash==='#library-ground')return jump(library.groundSpot)
  const interior={'#atrium':2,'#skylight':3,'#study':4,'#books':5}[hash]
  if(interior)return jump(librarySpots[interior])
  if(hash==='#lobby')return jump(dorm.spots[2])
  const dormView=dorm.spots.find(s=>s.viewId&&'#'+s.viewId===hash)
  if(dormView)return jump(dormView)
  const district={'#sports-roads':'b','#east-view':'dorm','#sports-view':'a','#mini-view':'mini','#south-track-view':'southTrack','#valley-view':'valley','#crossing-view':'under','#library-view':'lib','#avenue-view':'rail'}[hash]
  if(district){
    jump(spotByKey.get(district))
    return localView()
  }
  if(['#culture','#culture-view','#track','#track-view'].includes(hash)){
    jump(spotByKey.get(hash.startsWith('#track')?'stand':'art2'))
    if(hash.endsWith('-view'))localView()
    return
  }
  if(hash==='#south-post')return jump(postStart)
  if(hash==='#south-shelter')return jump(shelterStart)
  if(hash==='#south-stone')return visitStone()
  if(hash==='#south-view'||hash==='#south-front'){
    jump(spotByKey.get('south'))
    return hash==='#south-front'?frontView():localView()
  }
  const start=spotByKey.get(id)
  if(start)return jump(start)
  jump(campus.departure);fullMap()
}
function visitBlossomDeck(){
  jump({area:'campus',x:blossomDeck.x,z:blossomDeck.north+1.48,ground:blossomDeck.y,
    yaw:.28,pitch:-.32,label:'教六 · 三楼赏花观景台'})
}
let rush,rushEnabled=false
const rushButton=$('#noonRush')
function syncRush(dt){
  const observer=freeFlight?.pose??orbit??p
  const visible=rushEnabled&&!flight.active&&!dive&&observer.area!=='room'&&
    Math.hypot(observer.x-crossing.spot.x,observer.z-crossing.spot.z)<165
  if(rush.root.visible!==visible)dirty=true
  rush.root.visible=visible
  if(visible){rush.update(dt);dirty=true}
}
function setRush(enabled){
  rushEnabled=enabled
  rushButton.setAttribute('aria-pressed',String(enabled))
  rushButton.textContent=enabled?'12:00 下课潮 · 关闭车流':'12:00 下课潮 · 前往世界的十字路口'
  if(enabled){
    firstWalk.dismiss()
    jump(crossing.spot)
    flight.setWeather('clear',false)
    changeOrbit({...districtOrbit('worldCrossing'),title:'世界的十字路口 · 12:00 下课潮',
      noon:true,d:54,radius:69,targetY:1,pitch:-.83,yaw:.62})
    rush??=noonRush(world.scene)
  }else if(orbit?.noon){
    orbit.noon=false
    orbit.title=districtOrbit('worldCrossing').title
    dirty=true
  }
  syncRush(0)
}
rushButton.onclick=()=>{
  $('#weather').click()
  if(!rushEnabled&&(race.active||world.weather.showingFireworks||flight.active||dive)){
    message('请先结束当前活动')
    return
  }
  setRush(!rushEnabled)
  canvas.focus({preventScroll:true})
}
function visitCrossing(overhead){
  jump(crossing.spot)
  if(overhead)showDistrict('worldCrossing')
}
function linkedStart(){
  const [fragment,query]=location.hash.split('?'),hash=fragment.slice(1)
  const list=$('#spawn')
  list.querySelector('[value="link"]')?.remove()
  if(!hash){departure.selectDefault();return}
  if(hash==='bridge-fountain'){
    list.add(new Option(districtOrbit('bridgeFountain').title,'link',true,true),0)
    return
  }
  const region=hash.startsWith('region-')&&regionById(hash.slice(7))
  if(region){
    list.add(new Option(region.label+' · 分区鸟瞰','link'))
    list.value='link'
    return
  }
  if(query===undefined&&[...list.options].some(o=>o.value===hash))list.value=hash
  else{
    const title=linkedStartLabel(hash,new URLSearchParams(query),{campus,collegeStart,westStartById})
    list.add(new Option(title,'link',true,true),0)
  }
}
window.addEventListener('hashchange',()=>{
  if(!intro?.active)return visitLink()
  linkedStart()
  $('#spawn').dispatchEvent(new Event('change'))
})
function skipOpening(){
  $('#opening')?.remove()
  $('#loading')?.remove()
  document.body.classList.remove('opening')
  $('.hud').inert=false
}
function showOpening(enter,back){
  if(back)$('#spawn').value='southGate'
  else linkedStart()
  intro=opening({campusId:'university-town',renderer:world.renderer,arrival:campusArrival,
    draw:pose=>world.draw(pose),back,enter(spawn){
      $('.hud').inert=false
      enter(spawn)
    }})
}
function travelBlocked(){
  if(raid.active||raid.blocked)return '请先退出跑刀，返回漫游'
  if(race.active||race.blocked)return '请先结束竞速并关闭赛事面板'
  if(flight.exporting)return '请等待视频导出完成'
  if(liftMoving())return '请等待电梯到达'
  if(ufo.lifting)return '请等待飞碟活动结束'
  if(dive)return '请先结束跳伞'
  if(blocked())return '请先关闭当前面板'
  return ''
}
if(raidGuest){
  skipOpening()
  raid.enter()
  render()
  raidGuest.ready()
}else if(connectTravel(gameTravel(universityTravel({
  start(start,resume){
    skipOpening()
    beginRoaming(start,resume)
    lastWalk=positionOf(walkingPoint())
  },
  walkingPoint,previous:()=>lastWalk,walkHeight:campus.walkHeight,blocked:travelBlocked
}),{
  profile:()=>({...emblems.progress(),results:personalResults('university-town'),vaults:raid.vaults,garage:panel.snapshot(),firstPerson:!thirdPerson,cockpit:rides.cockpit,
    night:$('#night').getAttribute('aria-pressed')==='true',sound:panel.soundEnabled}),
  restore(profile){
    raid.restoreVaults(profile?.vaults)
    const merged=emblems.restore(profile)
    collected()
    panel.restore(merged)
    paintCarChoice()
    if(typeof merged.firstPerson==='boolean')thirdPerson=!merged.firstPerson
  },
  ride:()=>orbit||campus.parking.current?.owned===false?null:rides.kind,
  mount(kind,cockpit){
    transport(kind)
    if(cockpit&&rides.kind===kind)rides.toggleView()
  }
}),showOpening)){
  // Keep the loading screen and ignore input until the parent sends enter.
  intro={active:true,step(){},key(){}}
}else{
  showOpening(beginRoaming)
}
function beginRoaming(start,resume){
  // The globe, its image promises and the detached departure menu can now be collected.
  intro=null
  const namedStart=collegeStart(start)??westStartById.get(start)??dorm.spots.find(s=>s.viewId===start)
  if(start==='campus-raid'||start==='link'&&location.hash.split('?')[0]==='#campus-raid'){
    departure.start()
    raid.open()
  }
  else if(start==='personal')departure.start()
  else if(start==='link')visitLink()
  else if(resume)arriveAtHomeOrPin(resume,southArrival)
  else if(start==='southGate')jump(southArrival)
  else if(start==='grade-west'||start==='grade-east'||start==='qgrade')visitGrade(start)
  else if(start==='academic-spine')jump(spineStart)
  else if(start==='tech-bridge')jump(techBridgeStart)
  else if(/^library-(steps|grove)(-view)?$/.test(start))visitLibrarySteps(start)
  else if(start==='tech-pass')jump(techPassStart)
  else if(start==='tech-road')visitTechRoad()
  else if(start==='tech'||start==='tech-view')visitTech(start==='tech-view')
  else if(start==='valley-stone-back')jump(valleyStoneBack)
  else if(start==='academic-south')jump(southStairStart)
  else if(start==='science-balcony')jump(scienceBalconyStart)
  else if(start==='eng-bridge')jump(engineeringStart)
  else if(start==='drone')launchAtLake()
  else if(['promo','scenic','landmark'].includes(start)){jump(campus.departure);fullMap();flight.start(0,start)}
  else if(start==='east-map'){jump(campus.departure);showDistrict()}
  else if(start==='gates')visitGates()
  else if(start.startsWith('ring-'))visitRing(start)
  else if(start==='west-map')visitWestMap()
  else if(Object.hasOwn(westViews,start))visitWestDorms(start)
  else if(['teaching-twins','teach1','teach2'].includes(start))visitTwins(start)
  else if(start==='teaching-map')visitTeachingMap()
  else if(start==='blossom-deck')visitBlossomDeck()
  else if(start==='crossing-bridge'||start==='crossing-deck')jump(start==='crossing-deck'?crossingDeck:crossingStreet)
  else if(start==='noon-rush')setRush(true)
  else if(start==='world-crossing'||start==='world-crossing-walk')visitCrossing(start==='world-crossing')
  else if(start==='classroom')jump(classStart('4-101'))
  else if(start==='third-balcony'||start==='complex-balcony')visitBalcony(start==='complex-balcony')
  else if(start==='south-post')jump(postStart)
  else if(start==='south-shelter')jump(shelterStart)
  else if(start==='south-stone')visitStone()
  else if(start==='track-gallery')jump(galleryStart)
  else if(start==='atlas'){jump(campus.departure);fullMap()}
  else if(start==='lake-bridges'){jump(lakeStarts[0]);showDistrict('lakeBridges')}
  else if(start==='lake-facades'){jump(spotByKey.get('auto'));showDistrict('lakeFacades')}
  else if(/^lake-[234]$/.test(start))jump(lakeStarts[Number(start.at(-1))-2])
  else if(Object.hasOwn(complexStarts,start))jump(complexStarts[start])
  else if(start==='620')jump(lab620Start)
  else if(start==='dean')jump(sixthStart('dean',sixth))
  else if(Object.hasOwn(administrationStarts,start))jump(administrationStart(start))
  else if(start==='532')jump(firstRoom)
  else if(namedStart)jump(namedStart)
  else if(['east-link','west-link','east-gallery','bike-parking','street-parking'].includes(start)||[...brickDorms,...residences].some(b=>b.name===start))visitResidence(start)
  else if(start==='kfc'||start==='canteen-plan')visitCanteen(start==='canteen-plan')
  else if(start==='canteen2')jump(dorm.spots.find(s=>s.label==='一饭二楼'))
  else jump(spotByKey.get(start)||firstRoom)
  render()
  if(!dive&&!orbit&&!freeFlight&&!flight.active&&!rides.kind&&!blocked())firstWalk.begin()
  if(!labs.open&&!raid.blocked)canvas.focus({preventScroll:true})
}
requestAnimationFrame(tick)
