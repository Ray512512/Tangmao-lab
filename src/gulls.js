import * as T from 'three'
import {ball,group,batch,TAU} from './shapes.js'
import {floorAt} from './terrain.js'

// One roving bird per stretch of the island. The two jetty posts use the
// height of the post cap. Other landings follow the sand, turf or boards.
const roosts=[
  [[-10.99,7.56],[-12.491,5.449,0.73],[-9.509,6.927,0.73],[-17.62,5.74],[-10.66,1.3],[-14.51,-3.89]],
  [[3.9,2.53],[-2.87,1.37],[-3.61,6.83],[-0.36,-3.29],[-1.15,4.54],[5.67,1.12]],
  [[9,6.68],[13.45,7.88],[15.74,5.86],[10.36,2.6],[6.26,3.81]],
  [[-10.1,-16.15],[-11.68,-12.17],[-20.1,-15.56],[-24.44,-14.38],[-26.67,-15.31],[-8.81,-14.2]],
  [[14.46,-2.14],[18.25,-1.72],[19.51,-7.52],[11.56,-14.66],[5.73,-13.9],[2.65,-11.7],[-0.72,-8.47]]
]
const {sin,cos,random,atan2,hypot}=Math
const ease=n=>n<=0?0:n>=1?1:n*n*(3-2*n)
const white=0xfffefa,ink=0x263a54,feet=0xf39221
const sides=[-1,1]

function model(){
  const body=group(),head=group(),legs=group()
  ball(body,white,0,.177,0,.17,.148,.246,10)
  ball(body,0xd0deed,0,.237,-.096,.147,.082,.194,9)
  for(const s of sides){
    ball(body,white,s*.05,.213,-.237,.071,.029,.119,7).rotation.set(.18,-s*.14,0)
    ball(legs,feet,s*.068,-.039,.049,.055,.033,.083,7)
    ball(legs,feet,s*.068,.007,.023,.023,.062,.024,6)
    ball(head,ink,s*.084,.023,.143,.026,.035,.021,8)
    ball(head,white,s*.084-.007,.034,.161,.009,.011,.008,6)
    ball(head,0xffb4a2,s*.121,-.019,.113,.032,.017,.015,7)
  }
  ball(head,white,0,0,0,.171,.17,.162,11)
  ball(head,0xffc420,0,-.019,.188,.073,.043,.106,9)
  ball(head,feet,0,-.045,.189,.053,.025,.085,7)
  ball(head,white,.015,.153,-.05,.035,.032,.091,7).rotation.x=.39
  const wings=sides.map(s=>{
    const wing=group()
    ball(wing,0xbacee4,.167*s,0,0,.227,.064,.137,9)
    for(let j=0;j<3;j++){
      const feather=group(wing,.32*s,0,.041-j*.069)
      feather.rotation.y=(.19+j*.18)*s
      const length=.179-j*.021
      ball(feather,ink,s*length,-.022,0,length,.033,.058,7)
      ball(feather,0xd6e4f5,s*length*.5,-.008,0,length*.93,.043,.073,7)
      ball(feather,white,s*length*1.57,.004,0,.026,.008,.021,6)
    }
    return wing
  })
  return [body,head,legs,...wings]
}

function spawn(sites,i){
  const site=sites[Math.floor(random()*sites.length)]
  const [x,z,top=floorAt(x,z)]=site
  return {sites,site,x,z,y:top,yaw:random()*2-1,size:1.19+random()*.24,
    phase:random()*TAU,rest:2.8+i*1.56+3*random(),flight:null}
}

function closest(x,z,girl,elf){
  const distance=p=>p?hypot(x-p.x,z-p.z):Infinity
  return distance(girl)<distance(elf)?girl:elf
}

function launch(b,girl,elf,threat){
  let site=null,best=-1
  for(const p of b.sites){
    const [x,z]=p
    if(p===b.site||hypot(x-b.x,z-b.z)<2.3)continue
    const visitor=closest(x,z,girl,elf)
    const score=random()+(visitor&&hypot(x-visitor.x,z-visitor.z)<3?-2:0)
    if(score>best){best=score;site=p}
  }
  // If every perch is busy, head for open air and try a different landing.
  site=site||b.sites.find(p=>p!==b.site)
  const [x,z,y=floorAt(x,z)]=site
  const d=hypot(x-b.x,z-b.z)
  const angle=threat?atan2(b.x-threat.x,b.z-threat.z):atan2(x-b.x,z-b.z)+(random()-.5)*1.75
  b.flight={age:0,ox:b.x,oy:b.y,oz:b.z,x,y,z,angle,
    height:5.55+random()*.8,duration:2.59+d/4.54,bend:(random()-.5)*2.4}
  b.site=site
}

// Flee first in the direction away from the visitor, climb above the roofs,
// glide, then flare the wings to brake before setting both feet down.
function fly(b,dt){
  const f=b.flight
  f.age+=dt
  const left=f.duration-f.age,u=Math.min(1,f.age/f.duration)
  const arc=16*u*u*(1-u)*(1-u),blend=ease(u)
  const takeoff=2.18*ease(f.age/1.27)*(1-blend)
  const x=f.ox+(f.x-f.ox)*blend+sin(f.angle)*takeoff+arc*f.bend
  const z=f.oz+(f.z-f.oz)*blend+cos(f.angle)*takeoff-arc*.86
  const rise=1-Math.max(0,1-f.age/1.92)**2
  const descent=ease(left/1.93)
  b.y=f.oy+(f.y-f.oy)*blend+(f.height-f.oy)*rise*descent
  if(hypot(x-b.x,z-b.z)>.0001)b.target=atan2(x-b.x,z-b.z)
  b.x=x;b.z=z
  if(left<=0){
    b.flight=null
    b.rest=7+random()*13
    b.target=random()*2.3-1.15
  }
}

export function buildGulls(scene){
  const root=group(scene),birds=roosts.map(spawn)
  root.name='island-gulls'
  // Five draw calls for the flock. Each wing pivots at its shoulder.
  const parts=model().map(part=>{
    const {geometry,material}=batch(part)
    const instances=new T.InstancedMesh(geometry,material,birds.length)
    instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
    instances.boundingSphere=new T.Sphere(new T.Vector3(0,2,-8),36)
    instances.castShadow=instances.receiveShadow=true
    root.add(instances)
    return instances
  })
  const pivot=new T.Object3D(),piece=new T.Object3D(),matrix=new T.Matrix4()
  function draw(index,t,dt,girl,elf){
    const b=birds[index]
    const next=b.flight,busy=next&&next.duration-next.age<.95
    if(!next||busy){
      const p=closest(b.x,b.z,girl,elf)
      const danger=p&&hypot(p.x-b.x,p.z-b.z)<2.48
      if(danger||!next&&(b.rest-=dt)<=0)launch(b,girl,elf,danger?p:null)
    }
    if(b.flight)fly(b,dt)
    const f=b.flight,left=f?f.duration-f.age:0
    const air=f?ease(f.age/.29)*ease(left/.27):0
    const power=f?1-ease((f.age-.3)/.78)*ease((left-.62)/.76):0
    const wave=sin(18*t+b.phase),flap=air*(.164+.68*power*wave+.1*sin(4*t+b.phase))
    const turn=(b.target??b.yaw)-b.yaw
    const delta=atan2(sin(turn),cos(turn))
    b.yaw+=delta*(1-Math.exp(-dt*(f?10:3)))
    const peck=ease((cos(2.15*t+b.phase)-.74)/.26)*(1-air)
    const bob=.009*sin(4*t+b.phase)-.035*peck+.029*air*power*wave
    pivot.position.set(b.x,b.y,b.z)
    pivot.rotation.set(f?air*(.21-.42*power):0,b.yaw,-.23*air*sin(delta),'YXZ')
    pivot.scale.setScalar(b.size)
    pivot.updateMatrix()
    function place(part,x,y,z,pitch,yaw=0,bank=0,sx=1){
      piece.position.set(x,y,z)
      piece.rotation.set(pitch,yaw,bank,'YXZ')
      piece.scale.set(sx,1,1)
      piece.updateMatrix()
      parts[part].setMatrixAt(index,matrix.multiplyMatrices(pivot.matrix,piece.matrix))
    }
    place(0,0,bob,0,.093*peck)
    place(1,0,.335+bob-.086*peck-.071*air,.122+.055*peck+.076*air,
      -.16+.86*peck,.42*sin(t*2+b.phase)*(1-air),.1*sin(t*3+b.phase))
    place(2,0,.073+.046*air,-.131*air,-1.82*air)
    for(let j=0;j<2;j++){
      const s=sides[j]
      place(3+j,s*.136,.205+bob,.042,0,s*1.508*(1-air),s*(flap-.06),.5+.5*air)
    }
  }
  function update(t,dt,girl,elf){
    if(!root.visible)return
    for(let i=0;i<birds.length;i++)draw(i,t,dt,girl,elf)
    for(const part of parts)part.instanceMatrix.needsUpdate=true
  }
  // All meshes that cast the birds' shadows belong to this group.
  update.setNight=night=>{root.visible=!night}
  update(0,0,null,null)
  return update
}
