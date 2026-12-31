export const provinces='粤京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵青藏川宁琼'
export const letters='ABCDEFGHJKLMNPQRSTUVWXYZ'
// The paint key is the stable garage/save identity. Four distinct designs wear 989.
export const formulaLiveries=[
  {color:'17181c',name:'黑银',number:'07',design:'black'},
  {color:'45c6e7',name:'银蓝',number:'E59',design:'silver'},
  {color:'b80f2b',name:'冠军红金',number:'989',design:'redGold'},
  {color:'e7e8e9',name:'球衣原色',number:'989',design:'jersey'},
  {color:'ee0b2d',name:'冲线飘带',number:'989',design:'ribbon'},
  {color:'12151d',name:'战术板',number:'989',design:'playbook'}
]
export const finishes={
  a5:{name:'奥迪 A5',series:'Sportback',paint:['546346 金属橄榄绿','efefeb 冰川白','1c2026 曜石黑','193563 纳瓦拉蓝','656e7a 天云灰'],plate:'粤AGD532'},
  m4:{name:'宝马 M4',series:'Competition',paint:['b5c6dc 冰川蓝灰','e6d82e 圣保罗黄','164da9 圣马力诺蓝','08705c 曼岛绿','161924 碳黑'],plate:'粤AM4444'},
  su7:{name:'小米 SU7',series:'Max',paint:['f3f3f2 珍珠白','45b7dc 海湾蓝','5e746b 橄榄绿','978da9 暮光紫','17191c 钻石黑'],plate:'粤AD007SU',green:true},
  ae86:{name:'丰田 AE86',series:'Sprinter Trueno · GT APEX',paint:['f5f5f1 熊猫白','bd2827 朱红','969c9d 钛银','2b4056 海军蓝','454540 石墨灰'],
    plate:'粤AAE086',lights:{auto:'自动',on:'翻起亮灯',off:'熄灯收起'}},
  mx5:{name:'马自达 MX-5',series:'NA 敞篷',paint:['f2f5f1 经典白','c5222b 经典红','208ac7 马里纳蓝','104839 英伦绿','f4cd32 阳光黄'],plate:'粤AMX532',
    interiors:{tan:'红棕色',ivory:'象牙白'},lights:{auto:'自动',on:'翻起亮灯',off:'熄灯收起'}},
  e300:{name:'奔驰 E 300',series:'立标版 · W214',paint:['11151b 曜岩黑','f2f3f0 北极白','b4bdc6 时空银','545c64 石墨灰','18334d 海夜蓝'],plate:'粤AE300X'},
  fsae:{name:'广工 FSAE',series:'电动方程式',paint:formulaLiveries.map(v=>v.color+' '+v.name),
    frontWings:{standard:'原装',raised:'抬高 6 cm',off:'不装'},
    raceNumbers:Object.fromEntries(formulaLiveries.map(v=>[v.color,v.number])),plate:'07'},
  bike:{name:'共享单车',series:'校园骑行',paint:['ffcc00 美团单车','15847d 广工绿'],plate:'001'}
}
export function stock(id){
  const item=finishes[id],v={plate:item.plate,green:!!item.green,color:item.paint[0].slice(0,6)}
  if(item.lights)v.lights='auto'
  if(item.interiors)v.interior='tan'
  if(item.frontWings)v.frontWing='standard'
  return v
}
export function valid(id,v){
  if(!Object.hasOwn(finishes,id)||!v||typeof v.plate!=='string')return false
  const numbers=finishes[id].raceNumbers
  if(v.frontWing!==undefined&&(!finishes[id].frontWings||typeof v.frontWing!=='string'||
    !Object.hasOwn(finishes[id].frontWings,v.frontWing)))return false
  if(numbers)return typeof v.color==='string'&&Object.hasOwn(numbers,v.color)&&numbers[v.color]===v.plate&&v.green===false&&
    v.lights===undefined&&v.interior===undefined
  // Older MX-5 saves used a separate mode for closed covers.
  if(finishes[id].lights&&!(id==='mx5'&&v.lights==='closed')&&
    (typeof v.lights!=='string'||!Object.hasOwn(finishes[id].lights,v.lights)))return false
  if(finishes[id].interiors&&v.interior!==undefined&&
    (typeof v.interior!=='string'||!Object.hasOwn(finishes[id].interiors,v.interior)))return false
  if(id==='bike')return (v.color===undefined||finishes.bike.paint.some(s=>s.split(' ')[0]===v.color))&&v.green===false&&/^\d{3}$/.test(v.plate)
  return typeof v.color==='string'&&typeof v.green==='boolean'&&provinces.includes(v.plate[0])&&letters.includes(v.plate[1])&&
    v.plate.length===(v.green?8:7)&&/^[A-HJ-NP-Z0-9]+$/.test(v.plate.slice(2))&&finishes[id].paint.some(s=>s.startsWith(v.color+' '))
}
export function restoreFinish(id,v){
  // Only migrate the exact retired livery. Keep wing choices subject to validation.
  if(id==='fsae'&&v?.color==='3739ad'&&v.plate==='E12')
    v={...v,color:'45c6e7',plate:'E59'}
  if(!valid(id,v))return stock(id)
  if(id==='fsae'&&v.frontWing===undefined)return {...v,frontWing:stock(id).frontWing}
  return v
}
export function formatPlate(id,v){
  if(finishes[id].raceNumbers)return v.plate
  return id==='bike'?'GD·'+v.plate:v.plate.slice(0,2)+'·'+v.plate.slice(2)
}
