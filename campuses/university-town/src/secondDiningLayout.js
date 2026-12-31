export const plinth=.52,balcony=plinth+5.88

// Local coordinates shared by the upper dining room, its collision map and
// the path back to the yellow stairs. Menu order matches the three tray models.
export const upperMenu=[
  {x:-14,name:'蜜汁叉烧饭',shop:'粤式烧腊',price:13,color:0xa84724,bg:'#993829'},
  {x:-6,name:'鲜虾云吞面',shop:'竹升面馆',price:12,color:0xdf9d58,bg:'#176358'},
  {x:2,name:'番茄牛肉饭',shop:'现炒盖饭',price:14,color:0xd0572f,bg:'#a34c19'}
]
export const trayReturn={x:-19,z:-1.9}
export const upperTables=[],upperColumns=[]
export const upperWalls=[
  [-33,9.5,-30,-3.2],[-18,6,-3.2,-1.05],
  [trayReturn.x-1,trayReturn.x+1,-3.2,trayReturn.z+.75]
]
// The three doors line up with continuous aisles at x=16.9, z=-11 and
// x=1.3. Leave the full strip in front of the counters clear for queues.
for(const z of [-19,-15,-7,-3,5,9,13,17,21,25,28]){
  for(const x of [-29,-25,-18,-14,-9,-5.5,-2,5,9,13,20,24,28]){
    if(z<0&&x<12||z>6&&x<-11||Math.hypot(Math.max(0,x-7),Math.max(0,z-5))>23.35)continue
    upperTables.push({x,z})
    upperWalls.push([x-.99,x+.99,z-1.03,z+1.03])
  }
}
for(const [x,z] of [[-26,2.65],[-10,2.65],[7,2.65],[22,2.65],[-10,11],[7,11],[22,11],[-10,19],[7,19],[22,19],[22,-9],[22,-17]]){
  upperColumns.push({x,z})
  upperWalls.push([x-.4,x+.4,z-.4,z+.4])
}
