import {modelAPI} from './mesh.mjs'
import {grounds} from './grounds.mjs'
import {sports} from './sports.mjs'
import {forest} from './forest.mjs'
import {northBuildings} from './north.mjs'
import {southBuildings} from './south.mjs'
import {landmarks,landmark} from './landmarks.mjs'
import {interiors} from './interiors.mjs'

export function campus(){
  const api=modelAPI()
  api.crowns=[]
  const avenue=grounds(api)
  for(const spec of landmarks)landmark(api,spec)
  northBuildings(api)
  southBuildings(api)
  sports(api)
  forest(api,avenue)
  interiors(api)
  const model=api.finish()
  model.userData.crowns=api.crowns
  return model
}
