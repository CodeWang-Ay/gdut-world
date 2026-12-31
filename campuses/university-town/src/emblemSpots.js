import {rockX} from './southPlazaGrid.js'
import {plazaFloor} from './southPlazaPlan.js'
import {dormX,campusDormZ} from './campusDorm.js'
import {FIFTH} from './eastPaths.js'
import {diningX,diningZ,balcony} from './secondDiningPlan.js'
import {gardenArches} from './libraryGardenPlan.js'
import {academicDeck,academicRows} from './academicPlan.js'
import {sixth} from './complexSixth.js'

// Save progress by id. All positions use campus coordinates, including 532.
const southArch=gardenArches[1]
export const emblemSpots=[
  {id:'south-gate',title:'南门校名石',hint:'在南门面朝竖排的红字，绕到石头左边看看。',
    x:rockX-3.6,z:1137,ground:plazaFloor,area:'campus'},
  {id:'east-eight-532',title:'东八 532',hint:'东八 532 的阳台上，两只水龙头守着一个秘密。',
    x:dormX-.67,z:campusDormZ(1.25),ground:FIFTH,area:'campus'},
  {id:'second-dining',title:'二饭二楼',hint:'在二饭二楼，循着鲜虾云吞面的香味找一找。',
    x:diningX-6,z:diningZ+1.1,ground:balcony,area:'campus'},
  {id:'library-arch',title:'图书馆湖畔石拱桥',hint:'图书馆南面的石拱桥上，哪一步离湖面最远？',
    x:southArch.x,z:southArch.z,ground:southArch.deck(0),area:'campus'},
  {id:'basketball-court',title:'C 区篮球场',hint:'在 C 区球场东侧，找一对背靠背的篮架。',
    x:656.85,z:644.5,ground:.84,area:'campus'},
  {id:'lab-bridge',title:'实验楼东侧天桥',hint:'从实二往东上天桥，低头看看脚下的博雅路。',
    x:1620,z:academicRows[2][1][1],ground:academicDeck,area:'campus'},
  {id:'sixth-balcony',title:'综合楼六楼阳台',hint:'经过综合楼 620，去西北角的阳台吹吹湖风。',
    x:1179,z:979.45,ground:sixth,area:'campus'},
  {id:'admin-terrace',title:'行政楼临湖平台',hint:'过花桥往北转，沿行政楼西侧的弧形平台走一走。',
    x:1167,z:1068,ground:.79,area:'campus'}
]
