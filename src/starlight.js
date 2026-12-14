import * as T from 'three'
import {ball,box,group,stick,batch,TAU} from './shapes.js'
import {spring} from './terrain.js'

// The first two stops are the butterfly, the third is a buried treasure chest.
export const trailStops=[[-3.62,-12.88],[-5.9,-15.38],[-10.62,-15.83]]
function butterfly(parent){
  const insect=group(parent)
  const body=group()
  ball(body,0x674596,0,0,0,.082,.245,.098)
  ball(body,0xffb22a,0,.13,.02,.105)
  const wings=[]
  for(const d of [-1,1]){
    stick(body,0x7f4ccc,[0,.18,0],[d*.135,.34,0],.018)
    ball(body,0xffea69,d*.135,.34,0,.041)
    const wing=group()
    for(const [y,r,outer,inner] of [[.19,.34,0x8644ed,0x59eaff],[-.20,.235,0x5f39be,0xf591ff]]){
      const angle=y>0?-d*.85:d*.89
      ball(wing,outer,d*r,y,0,r*.78,r*1.28,.066,16).rotation.z=angle
      ball(wing,inner,d*r*.92,y,.039,r*.63,r*1.03,.068,16).rotation.z=angle
      ball(wing,0xfffcfa,d*r*1.32,y*1.41,.094,.063,.082,.022).rotation.z=angle
      ball(wing,0xffcf31,d*r*1.69,y*.86,.063,.042)
    }
    const obj=batch(wing)
    insect.add(obj);wings.push(obj)
  }
  insect.add(batch(body))
  return {insect,wings}
}
function chest(parent){
  const root=group(),trim=0xffb831
  box(root,0x8940a7,0,.41,0,1.59,.82,1,.13)
  box(root,0xc666d1,0,.85,0,1.59,.64,1.01,.24)
  for(const y of [.13,.71])box(root,trim,0,y,0,1.69,.153,1.09,.055)
  for(const d of [-1,1])box(root,trim,d*.59,.63,0,.138,1.16,1.081,.064)
  box(root,trim,0,.71,.57,.454,.452,.105,.064)
  ball(root,0x723856,0,.75,.63,.072,.077,.024)
  box(root,0x723856,0,.66,.63,.072,.134,.03)
  const treasure=batch(root)
  parent.add(treasure)
  return treasure
}
export function makeTrail(scene){
  const root=group(scene)
  root.visible=false
  const {insect,wings}=butterfly(root)
  const treasure=chest(root)
  const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xfffaab}),32)
  dust.frustumCulled=false
  root.add(dust)
  const mote=new T.Object3D(),origin=new T.Vector3(),target=new T.Vector3()
  let index=-1,start=0
  function stage(k,t){
    index=k;start=t
    root.visible=k>=0
    if(!root.visible)return
    const [x,z]=trailStops[k]
    if(k===0)origin.set(spring[0],2.58,spring[1]+.62)
    else origin.copy(insect.position)
    target.set(x,k===trailStops.length-1?2.09:1.87,z)
  }
  function update(t,project){
    const age=t-start,u=T.MathUtils.smoothstep(age,0,1.8)
    insect.position.lerpVectors(origin,target,u)
    const bend=Math.sin(Math.PI*u)
    insect.position.x+=.29*Math.sin(3.2*age)+.37*bend
    insect.position.z+=.24*Math.cos(3.4*age)+1.63*bend
    insect.position.y+=.17*Math.sin(age*4)+1.21*bend
    insect.rotation.set(-.43+.14*Math.sin(t*3),-.15+.28*Math.sin(t*1.5),.17*Math.sin(t*4)+.29*bend)
    wings[0].rotation.y=.31+.74*Math.sin(t*12.2)
    wings[1].rotation.y=-wings[0].rotation.y
    insect.scale.setScalar(index===0?T.MathUtils.smoothstep(age,0,.51):1)
    treasure.visible=index===trailStops.length-1
    if(treasure.visible){
      treasure.position.set(target.x,.06+Math.sin(age*3.36)*.09,target.z)
      treasure.rotation.y=.25
      treasure.scale.setScalar(T.MathUtils.smoothstep(age,.76,1.4))
    }
    for(let n=0;n<dust.count;n++){
      const f=(n/dust.count+age*.65)%1,a=n*2.38+age*1.92
      const fwd=Math.max(0,u-f*.65)
      mote.position.lerpVectors(origin,target,fwd)
      const bloom=.4+.5*f
      mote.position.x+=bloom*Math.sin(a)
      mote.position.y+=Math.cos(a)*bloom+1.18*Math.sin(Math.PI*fwd)-f*1.26
      mote.position.z+=1.63*Math.sin(Math.PI*fwd)+.46*Math.cos(a)
      const size=.073*(1-f)*(.68+.32*Math.sin(t*7+n))
      mote.scale.set(size,size*2.5,size)
      mote.rotation.z=.18*Math.sin(a)
      mote.updateMatrix()
      dust.setMatrixAt(n,mote.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
    if(age<(treasure.visible?1.2:.36))return null
    const p=treasure.visible?treasure.position:insect.position
    return project(p.x,p.y+(treasure.visible?.66:0),p.z)
  }
  return {stage,update,get target(){return index>=0?target:null}}
}
