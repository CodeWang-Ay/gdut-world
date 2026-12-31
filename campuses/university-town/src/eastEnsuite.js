import {hallKit} from './campusHallKit.js'

// In East 9–14 and West 10–12 the tiled enclosure on the right of the balcony is a
// combined WC and shower. Keep the entrance and the shower drain clear.
export function buildEnsuite(parent){
  const {group,box,cyl,ell,sign,solid,blocked,finish}=hallKit(parent,'独立卫生间',0,0)
  const white=0xfffef7,steel=0x91a4a8,trim=0x497979
  sign(.817,2.533,1.1,1.04,.247,-Math.PI/2,'卫生间')
  box(0x8aaba8,1.575,.012,1.09,1.3,.004,1.86)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)
    box((i+j)%2?0xc4dcd7:0xd2e4dd,1.035+i*.216,.016,.315+j*.31,.212,.005,.304)

  // A low ceramic pan with ribbed footrests alongside the shower.
  const x=1.57,z=1.524
  box(white,x,.044,z,.74,.05,.602)
  ell(0xe1ebe7,x,.066,z,.685,.052,.389)
  ell(0x98b6b7,x-.026,.088,z,.494,.032,.243)
  ell(0x567979,x+.133,.102,z,.123,.015,.115)
  for(const side of [-1,1]){
    const foot=z+side*.228
    box(white,x,.077,foot,.668,.028,.137)
    for(let j=-5;j<=5;j++)box(0xd1dfdb,x+j*.054,.094,foot,.019,.008,.108)
  }
  cyl(steel,2.105,.391,z,.056,.776,.056)
  box(steel,2.014,.062,z,.224,.056,.056)
  box(white,2.12,.904,z,.208,.352,.521)
  box(0xe4eeeb,2.117,1.094,z,.217,.036,.538)
  cyl(steel,2.117,1.12,z,.073,.023,.09)
  solid(2.117,z,.217,.538)
  box(white,1.447,.91,1.956,.242,.197,.144)
  box(trim,1.447,.85,1.878,.164,.023,.014)
  box(0xf4f1de,1.447,.778,1.87,.118,.132,.009)
  solid(1.447,1.956,.242,.144)
  finish()
  return {group,blocked}
}
