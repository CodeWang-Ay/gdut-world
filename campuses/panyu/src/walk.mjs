import {atlasWalking} from '../../../packages/player/atlas.mjs'
import {makeNavigation,stops,choices,guideStep,routes} from './navigation.mjs'
import {name} from './profile.mjs'
import {signage} from './signage.mjs'
import {boundary} from './layout.mjs'
import {leafSprays} from './leaves.mjs'
import {walkTiles} from './tiles.mjs'
import {surroundings} from './environment.mjs'

export function walking(options){
  return atlasWalking(options,{
    name,makeNavigation,stops,choices,guideStep,routes,boundary,signage,leafSprays,walkTiles,surroundings
  })
}
