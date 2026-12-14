import * as T from 'three'
import {shipSite,shipDeck} from './pirateShip.js'
import {places} from './journey.js'
import {floorAt} from './terrain.js'

const start=new T.Vector3(shipSite[0],0,shipSite[1])
const route=new T.CatmullRomCurve3([start,...[[-29,6.9],[-33,11],[-30.5,15.8],[-23,17],[-15,13.2],[-14.7,10],[-20.5,9.2],[-26.5,8],[-26.7,6.15]].map(([x,z])=>new T.Vector3(x,0,z)),start])
export function cruise(scene,ship,girl,pet,begin,done){
  const riders=[[girl,-.65,.71],[pet,.67,.82]]
  for(const [model,x,k] of riders){
    ship.add(model)
    model.position.set(x,shipDeck,.47)
    model.rotation.set(0,0,0)
    model.scale.setScalar(k)
  }
  const position=new T.Vector3(),heading=new T.Vector3()
  return {
    update(t){
      const progress=Math.min(1,(t-begin)/24)
      const u=T.MathUtils.smootherstep(progress,0,1)*.34+progress*.66
      route.getPointAt(u,position)
      route.getTangentAt(u,heading)
      ship.position.x=position.x
      ship.position.z=position.z
      ship.rotation.y=Math.atan2(heading.z,-heading.x)
      for(const [model] of riders){
        model.rotation.y=-ship.rotation.y+.2*Math.sin(t*1.8)
        model.userData.update(t,false,progress<.08)
      }
      if(progress>=1)done()
    },
    leave(){
      const [x,z]=places.shipyard.land
      for(const [model,offset,k] of [[girl,0,1.147],[pet,1.58,1.38]]){
        scene.add(model)
        model.position.set(x+offset,floorAt(x+offset,z),z)
        model.rotation.set(0,0,0)
        model.scale.setScalar(k)
      }
    }
  }
}
