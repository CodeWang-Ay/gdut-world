// Paths are relative to campuses/. The release only needs the six self-contained
// HTML pages and their gate photographs, not GLBs or every location shortcut.
export const campuses = [
  {id:'university-town', name:'大学城', english:'University Town', area:'广州 · 番禺区', gate:'南门',
    sites:'南门广场　图书馆　东八宿舍', photo:'university-town/previews/south-gate.jpg', file:'dist/地球online-广工.html'},
  {id:'longdong', name:'龙洞', english:'Longdong', area:'广州 · 天河区', gate:'正门',
    sites:'圆广　洞平湖　图书馆', photo:'校区预览/龙洞正门.jpg'},
  {id:'dongfeng-road', name:'东风路', english:'Dongfeng Road', area:'广州 · 越秀区', gate:'正门',
    sites:'七号楼　图书馆　人行天桥'},
  {id:'shahe', name:'沙河', english:'Shahe', area:'广州 · 天河区', gate:'正门',
    sites:'科技园主楼　前庭花园　北区双楼'},
  {id:'panyu', name:'番禺', english:'Panyu', area:'广州 · 番禺区', gate:'正门',
    sites:'学院牌坊　田径场　花海'},
  {id:'jieyang', name:'揭阳', english:'Jieyang', area:'揭阳 · 惠来县', gate:'北门',
    sites:'大学路北门　锡坑洋　环形图书馆'}
].map(c => ({...c, photo:c.photo || c.id+'/预览/正门正视.jpg', file:c.file || c.name+'校区.html'}))
export const findCampus = id => campuses.find(c => c.id === id)
