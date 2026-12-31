import {CatmullRomCurve3,Color,Vector3} from 'three'
import {randomSource} from './materials.js'

const tau=Math.PI*2
const offset=(p,a,r,h)=>new Vector3(p.x+r*Math.cos(a),p.y+h,p.z+r*Math.sin(a))

// Use the same three points for the trunk, its whitewash and the steel collar.
// Keep them independent of the number of shoots or flowers in the crown.
export function groveTrunk(tree){
  const {x,z,y=0,h}=tree,seed=tree.seed??Math.round(x*3281+z*4177)
  const rnd=randomSource(seed),angle=tau*rnd()
  const base=new Vector3(x,y,z)
  const radius=.049+.0104*h+.022*rnd()
  const wash=offset(base,angle,.028+.078*rnd(),.82+.22*rnd())
  const anchor=offset(wash,angle+.62*rnd()-.31,.025+.103*rnd(),0)
  anchor.y=y+Math.min(2.28,1.29+.101*h+.24*rnd())
  const fork=offset(anchor,angle+.9*rnd()-.45,.021+.086*rnd(),.19+.29*rnd())
  return {tree,seed,base,wash,anchor,fork,radius,angle}
}

// Scaffold limbs fork just above the collar. The lateral boughs reach out
// first, then turn up. The highest growth stays close to the central axis.
export function growCrown(trunk,limb,twig,bloom){
  const {tree,base,fork,radius,angle,seed}=trunk
  const {r,h,density}=tree,rnd=randomSource(seed^0x56a38a)
  const tier=1.06*(h+base.y-fork.y)
  const tint=new Color().setRGB(1.05+.18*rnd(),.59+.47*rnd(),.78+.46*rnd())
  const vigor=Math.min(1,density*(.78+.23*rnd()))
  const scale=Math.min(1.24,.76+.038*h)
  const leaders=rnd()<.68?3:4
  // Attach offspring to sampled rings on the curved branch. A linear
  // interpolation between the original control points can leave a gap.
  function branch(points,radii,steps){
    const line=new CatmullRomCurve3(points).getPoints((points.length-1)*steps)
    limb(line,line.map((_,i)=>{
      const j=Math.min(radii.length-2,Math.floor(i/steps))
      return radii[j]+(radii[j+1]-radii[j])*(i/steps-j)
    }))
    return line
  }
  function head(p,full){
    // Some branches show little tufts of unopened trumpets, others are bare.
    const size=scale*(full?.206+.245*rnd():.089+.105*rnd())
    const light=(.66+.55*rnd())*(.61+.78*(p.y-fork.y)/tier)
    bloom({p,size,tint,light,seed:Math.floor(1+rnd()*0x7ffffffe)})
  }
  function sprays(from,to,bearing){
    const side=rnd()<.5?-1:1
    const bow=offset(from.clone().lerp(to,.43),bearing+1.57,side*(.038+.07*rnd()),-.084*scale)
    const set=rnd()<vigor
    const buds=3+Math.floor(3*rnd())
    const shoot=branch([from,bow,to],[.016,.01,.005],buds-1)
    for(let i=0;i<buds;i++){
      const a=bearing+(i%2?-side:side)*(.47+1.04*rnd())
      const start=shoot[buds-1+i]
      const tip=offset(start,a,scale*(.21+.49*rnd()),scale*(rnd()*.63-.026))
      const bend=offset(start.clone().lerp(tip,.54),a+1.57,.084*(rnd()-.5),-.062*scale*rnd())
      twig(start,bend,.007)
      twig(bend,tip,.0048)
      const open=set&&rnd()<.88
      if(open||rnd()<.34)head(tip,open)
      if(rnd()<.47){
        const spur=offset(bend,a+side*.88,.14+.24*rnd(),.09+.24*rnd())
        twig(bend,spur,.0046)
        if(set&&rnd()<.58)head(spur,rnd()<.64)
      }
    }
  }
  for(let j=0;j<leaders;j++){
    const a=angle+tau*(j+.36*rnd())/leaders
    const high=j===0||j===2&&leaders===4
    const knee=offset(fork,a,r*(.05+.08*rnd()),tier*(.104+.114*rnd()))
    const elbow=offset(fork,a+.37*rnd()-.17,r*(high?.125:.25),tier*(.27+.11*rnd()))
    const crown=offset(elbow,a+.54*rnd()-.27,r*(.058+.11*rnd()),tier*(high?.31:.178))
    const w=radius*(high?.68:.52)
    const count=leaders===3?5:4
    const stem=branch([fork,knee,elbow,crown],[w,w*.84,w*.52,.023],count-1)
    for(let k=0;k<count;k++){
      const t=k/(count-1)
      const start=stem[count-1+2*k]
      const bearing=a+(k%2?1:-1)*(.19+rnd()*1.07)
      const reach=r*(.58+.21*rnd())*(1-(high?.79:.49)*t*t)
      const end=offset(start,bearing,reach,0)
      end.y=Math.max(start.y+.19,fork.y+tier*(.225+.2*rnd()+(high?.47:.32)*t))
      const length=start.distanceTo(end)
      const bend=(t,sign)=>offset(start.clone().lerp(end,t),bearing+1.57,
        sign*length*(.024+rnd()*.064),length*(rnd()-.75)*.105)
      const joint=bend(.34,k%2?1:-1),arc=bend(.7,k%2?-1:1)
      const width=w*(.55-.32*t)
      const bough=branch([start,joint,arc,end],[width,width*.74,width*.46,.009],2)
      for(let n=0;n<4;n++){
        const origin=bough[n===3?6:n+2]
        const dir=bearing+(n%2?1:-1)*(n===3?rnd()*.6:.62+.95*rnd())
        const tip=offset(origin,dir,scale*(.32+.66*rnd()),tier*(.05+.141*rnd()))
        sprays(origin,tip,dir)
      }
    }
  }
}
