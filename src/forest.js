import * as T from 'three'
import {group,ball,cyl,box,mesh,stick,batch,randomSequence,TAU} from './shapes.js'

const bark=0x864127, barkLight=0xb66331, rootWood=0x99512c, acorn=0xe89b4f
const cream=0xffefbe, sun=0xffcc35, moss=0x64b236, deep=0x16774f, sea=0x20bfac
const sides=[-1,1], {sin,cos,PI}=Math
export const woodTree=[-19.29,-17.98]
const firs=[
  [-17.38,-22.26,1.19],[-15.45,-23.65,.834],[-9.02,-23.36,1.024],
  [-8.06,-20.59,.884],[-17.37,-18.59,.93]
]
const mushrooms=[
  [-17.56,-16.72,.527],[-14.22,-16.91,.437],
  [-8.47,-17.98,.94],[-9.37,-17.46,.527],[-7.98,-18.84,.42],
  [-8.161,-12.544,.635],[-8.924,-12.188,.34],
  [-14.11,-18.687,.456],[-14.62,-18.56,.297],[-10.431,-18.863,.372]
]
const boulders=[[-14.68,-11.46,.77],[-7.797,-13.01,.627],[-16.268,-20.025,.714],[-9.64,-21.612,.632]]
export const forestObstacles=[
  [-12.4,-20.25,1.995],
  ...firs.map(([x,z,s])=>[x,z,.621*s]),
  [...woodTree,.621*.863],
  ...mushrooms.filter(([,,s])=>s>.55).map(([x,z,s])=>[x,z,.712*s]),
  ...boulders.map(([x,z,s])=>[x,z,.847*s])
]

function arc(parent,c,track,r,n=8){
  const curve=new T.CatmullRomCurve3(track.map(coords=>new T.Vector3(...coords)))
  return mesh(parent,new T.TubeGeometry(curve,n,r,6),c)
}
function ring(g,c,x,y,z,r,w,n=20){
  return mesh(g,new T.TorusGeometry(r,w,7,n),c,x,y,z)
}
function lathe(g,c,profile,n=20){
  const p=profile.map(pair=>new T.Vector2(...pair))
  return mesh(g,new T.LatheGeometry(p,n),c)
}
function disc(g,c,x,y,z,r,h){
  const disk=cyl(g,c,x,y,z,r,r,h,26)
  disk.rotation.x=PI/2
  return disk
}
function flower(g,x,y,z,c,s=1){
  const face=group(g,x,y,z)
  face.scale.setScalar(s)
  face.rotation.x=-.72
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    ball(face,c,sin(a)*.106,cos(a)*.106,0,.079,.092,.049,6).rotation.z=-a
  }
  ball(face,sun,0,0,.054,.074,.076,.061,6)
}

function fir(scene,x,z,s,variant){
  const tree=group(null,x,0,z)
  tree.scale.setScalar(s)
  cyl(tree,bark,0,.773,0,.146,.316,1.546,9)
  for(let i=0;i<4;i++){
    const a=TAU*i/4
    stick(tree,rootWood,[sin(a)*.58,.051,cos(a)*.58],[0,.671,0],.077,.183,6)
  }
  // Each tier of needles curls up at the edge in seven soft scallops.
  const palette=variant?[0x177456,0x279961,0x4bbe65]:[0x246653,0x238653,0x2aad68]
  for(let i=0;i<3;i++){
    const tier=lathe(tree,palette[i],[[0,0],[.79,-.027],[.977,.032],[1,.146],[.905,.31],[.602,.75],[.226,1.369],[.137,1.564],[.047,1.634],[0,1.64]],28)
    const pos=tier.geometry.attributes.position
    for(let j=0;j<pos.count;j++){
      const a=Math.atan2(pos.getX(j),pos.getZ(j))
      const w=Math.max(0,1-pos.getY(j)/1.166)
      const sweep=w*cos(7*a+.93*i)
      pos.setXYZ(j,pos.getX(j)*(1+.058*sweep),pos.getY(j)+.105*sweep,pos.getZ(j)*(1+.058*sweep))
    }
    tier.geometry.computeVertexNormals()
    const size=1.223-i*.205
    tier.scale.set(size,1.046-.052*i,size)
    tier.position.y=1.046+i*.891
  }
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    const sprig=ball(tree,0x71d67b,.506*sin(a),3.451,.506*cos(a),.067,.18,.064,6)
    sprig.rotation.order='YXZ'
    sprig.rotation.set(-.66,a,0)
  }
  const model=batch(tree)
  model.userData.tree=true
  scene.add(model)
}

function toadstool(g,x,z,s,index){
  const m=group(g,x,0,z)
  m.scale.setScalar(s)
  m.rotation.y=index*.72
  lathe(m,cream,[[.256,0],[.322,.063],[.328,.177],[.239,.516],[.304,.748],[.423,.771]],14)
  const top=group(m,0,.668,0)
  top.rotation.z=.086*sin(index+.91)
  const red=[0xf64137,0xfc6c45,0xff7851][index%3]
  lathe(top,0xffd8ad,[[0,-.103],[.539,-.088],[.693,-.045],[.73,.008]],18)
  lathe(top,red,[[0,-.021],[.635,-.018],[.737,.009],[.768,.097],[.739,.215],[.655,.39],[.477,.58],[.234,.692],[0,.716]],22)
  for(let j=0;j<7;j++){
    const a=TAU*j/7
    const spot=ball(top,0xfff7dc,.618*sin(a),.431,.618*cos(a),.108+(j%2)*.034,.033,.129,7)
    spot.rotation.order='YXZ'
    spot.rotation.set(.852,a,0)
  }
  for(let j=0;j<3;j++){
    const a=TAU*j/3+.547
    const spot=ball(top,0xfff8de,.237*sin(a),.691,.237*cos(a),.107,.03,.121,7)
    spot.rotation.order='YXZ'
    spot.rotation.set(.313,a,0)
  }
}

function lantern(g,x,y,z,h){
  const p=group(g,x,y,z)
  stick(p,bark,[0,.267,0],[0,h,0],.023,.022,5)
  ring(p,acorn,0,.254,0,.078,.023,10)
  ball(p,0xffdc52,0,0,0,.176,.238,.176,10)
  cyl(p,bark,0,.187,0,.071,.222,.116,8)
  cyl(p,acorn,0,.133,0,.222,.224,.046,8)
  cyl(p,rootWood,0,-.178,0,.175,.135,.107,8)
  ball(p,sun,0,-.262,0,.058,.077,.063,6)
  for(const side of sides){
    stick(p,acorn,[.121*side,.151,.078],[.121*side,-.169,.076],.019,.019,5)
  }
  return p
}

function sprout(g,x,y,z,color,size,tilt){
  const stem=group(g,x,y,z)
  stem.rotation.z=tilt
  stem.rotation.x=-.641
  stem.scale.setScalar(size)
  for(const s of sides)ball(stem,color,s*.123,0,0,.094,.197,.052,7).rotation.z=-s*.88
}

// The round entrance is built into a flared trunk. Keep the camera-facing
// part of the canopy high enough that the door and lanterns stay visible.
function hollow(scene,r){
  const tree=group(null,-12.4,0,-20.25)
  const lights=[]
  tree.rotation.y=.092
  lathe(tree,rootWood,[[1.882,0],[1.639,.462],[1.324,1.193],[1.237,2.346],[1.426,3.175],[1.152,4.036]],30)
  for(let i=0;i<15;i++){
    const a=(i+.5)*TAU/15
    if(cos(a)>.78)continue
    const branch=group(tree)
    branch.rotation.y=a
    const x=r()*.375-.135
    const color=[bark,rootWood,barkLight][i%3]
    arc(branch,color,[[.039,.111,1.883],[x,.468,1.432],[0,1.182,1.204],[-x,2.315,1.119],[x,3.637,1.132]],.159+r()*.077,9)
    stick(branch,color,[.044,.074,2.129],[x,.511,1.283],.132,.437,9)
    ball(branch,moss,x,.377,1.676,.256,.106,.513,8).rotation.x=.432
  }
  const door=group(tree,0,1.145,1.566)
  door.rotation.x=-.141
  disc(door,bark,0,0,-.285,1.131,.632)
  ring(door,acorn,0,0,.018,1.025,.161,36)
  ring(door,0x6e3526,0,0,.079,.87,.096,32)
  disc(door,0x178578,0,0,.101,.807,.092)
  for(let j=-3;j<=3;j++){
    const x=.221*j
    const h=2*Math.sqrt(.801**2-(Math.abs(x)+.047)**2)
    box(door,j%2===0?sea:0x24a99e,x,0,.146,.213,h,.067,.03)
  }
  ring(door,0xffc85d,0,0,.179,.809,.035,32)
  disc(door,bark,0,.287,.194,.306,.064)
  ring(door,cream,0,.287,.229,.264,.043)
  disc(door,0xffce40,0,.287,.241,.226,.056)
  for(const a of [0,PI/2])box(door,acorn,0,.287,.284,.471,.047,.052,.017).rotation.z=a
  disc(door,bark,.491,-.132,.179,.134,.067)
  ball(door,sun,.491,-.132,.261,.099,.099,.122,10)
  for(const y of [-.368,.084])box(door,0x86412e,-.606,y,.202,.217,.077,.063,.022)
  for(let i=0;i<10;i++){
    const a=(i-4.5)*.226
    const x=1.031*sin(a),y=1.023*cos(a)
    ball(door,i%2?0x5eaa35:0x7bcc42,x,y,.14,.226,.201,.154,8)
    if(i%3===1)flower(door,x,y,.274,i===1?0xff8873:cream,.724)
  }
  for(let i=0;i<2;i++){
    const step=cyl(tree,i?0xe5aa67:0xa7653c,0,.066+.124*i,1.891-.12*i,1.069-i*.16,1.112-i*.162,.141,20)
    step.scale.z=.52
  }
  for(const s of sides){
    const branch=group(tree)
    branch.rotation.y=.13*s
    arc(branch,barkLight,[[.798*s,2.088,0],[1.669*s,2.848,.274],[2.249*s,3.016,.508],[2.937*s,3.395,.658]],.261,9)
    lights.push(lantern(branch,1.981*s,1.979,.461,.97))
    lights.push(lantern(branch,2.69*s,s===1?2.479:2.258,.611,s===1?.84:1.089))
    const win=group(tree,s*1.185,1.764,.786)
    win.rotation.y=.862*s
    disc(win,bark,0,0,-.137,.364,.369)
    disc(win,sun,0,0,.062,.259,.079)
    ring(win,acorn,0,0,.043,.311,.071)
    box(win,cream,0,0,.108,.055,.519,.029)
    box(win,cream,0,.01,.112,.525,.056,.024)
    for(let i=0;i<4;i++){
      const twig=group(branch,s*(1.641+.361*i),2.987+.145*i,.496)
      twig.rotation.z=s*.4
      ball(twig,i%2?0x51ad53:0x84ca3e,0,0,0,.339,.251,.342,8)
    }
  }
  // Broad mint-green crown, new lime leaves and a scattering of little blossoms.
  ball(tree,deep,0,4.067,-.373,2.91,1.468,2.319,16)
  const colors=[0x299455,0x50b73f,0x7acd3e,0x9edc49]
  for(let i=0;i<11;i++){
    const a=TAU*i/11, x=2.407*sin(a), z=1.773*cos(a)-.337
    const k=.953+r()*.317
    const low=3.855+.197*r(),high=4.936+r()*.304
    ball(tree,colors[i%2],x,low,z,k,.91*k,k,12)
    ball(tree,colors[i%2+1],.827*x,high,.844*z,k,.849*k,k,12)
    if(cos(a)>-.2){
      sprout(tree,x+.272*sin(a),low+.44*k,z+.81*k,0x9bdd51,.86,sin(3*a))
      sprout(tree,.89*x,high+.518*k,.844*z+.778*k,0xc0e853,.941,cos(2*a))
      if(i%2===0)flower(tree,x+.122,high+.233*k,.843*z+.986*k,0xff8c9a,1.248)
    }
  }
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    ball(tree,colors[j%2+2],.941*cos(a),5.634,-.385+.868*sin(a),1.144,.928,1.119,12)
  }
  ball(tree,0xb3df48,0,6.046,-.443,1.136,.779,1.211,12)
  for(let j=0;j<8;j++){
    const a=TAU*j/8
    sprout(tree,1.391*cos(a),6.407,-.375+1.383*sin(a),0xd1f262,.891,.532*cos(a*3))
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const x=s*(.683+.174*i)
    ball(tree,i%2?0x3a9947:0x6bbc32,x,3.769,2.018,.369,.387,.342,9)
    if(i%2===0)flower(tree,x,3.805,2.351,i===0?0xff7694:cream,1.116)
  }
  const model=batch(tree)
  model.userData.tree='library'
  scene.add(model)
  return lights.map(l=>l.getWorldPosition(new T.Vector3()))
}

function garden(g,r){
  for(const [x,z,s] of boulders){
    for(let j=0;j<3;j++){
      const a=j*TAU/3
      const size=s*(j===0?.851:.477)
      const px=x+.478*s*sin(a), pz=z-.452*s*cos(a)
      ball(g,j===0?0x788c7b:0x96a28b,px,.354*size,pz,size,.835*size,.834*size,8)
      ball(g,j===0?0x6cbb3d:0x85cc46,px,.889*size,pz,.836*size,.39*size,.75*size,8)
    }
  }
  const patches=[
    [-17.23,-15.65],[-14.49,-15.417],[-13.85,-17.825],[-10.288,-18.382],
    [-9.819,-17.791],[-8.19,-17.05],[-8.881,-13.062],[-14.226,-11.837],
    [-13.801,-12.666],[-16.187,-12.693],[-8.358,-19.365],[-15.855,-20.391]
  ]
  for(const [x,z] of patches){
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      const tuft=ball(g,i%2?0x2c9853:0x71c740,x+.266*sin(a),.237,z+.232*cos(a),.129,.417,.105,6)
      tuft.rotation.order='YXZ'
      tuft.rotation.set(.767,a,0)
    }
    for(let i=0;i<3;i++){
      const px=x+(i-1)*.328,pz=z+r()*.569,h=.29+r()*.344
      cyl(g,0x459335,px,h/2,pz,.017,.031,h,5)
      flower(g,px,h,pz,i===1?0xa6e6ff:i===2?0x6382ff:0x48b9fc,.764+.497*r())
    }
  }
}

// One transparent instanced draw call for the glow and bright core of every firefly.
function glow(scene,r,lights){
  const size=48,rgba=new Uint8Array(size*size*4)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const d=Math.hypot((i+.5)/size-.5,(j+.5)/size-.5)*2
    const halo=Math.max(0,1-d)
    const brightness=Math.min(1,Math.exp(-d*d*63)*1.6+.46*halo*halo)
    rgba.set([255,252,Math.round(65+176*brightness),Math.round(255*brightness)],(j*size+i)*4)
  }
  const texture=new T.DataTexture(rgba,size,size)
  texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const count=26
  const swarm=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,count+lights.length)
  swarm.position.set(-11.9,0,-17.368)
  swarm.frustumCulled=false
  swarm.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(swarm)
  const flies=Array.from({length:count},()=>[r()*9.07-4.535,.451+1.914*r(),r()*6.528-3.264,TAU*r(),.584+.71*r()])
  const transform=new T.Object3D()
  transform.rotation.x=-.634
  for(const light of lights)light.sub(swarm.position)
  return t=>{
    for(let i=0;i<count;i++){
      const [x,y,z,a,k]=flies[i],f=a+t*k
      transform.position.set(x+.392*sin(f),y+.287*sin(1.65*f),z+.523*cos(f))
      transform.scale.setScalar(.177+.411*(1+sin(2.45*f))*.5)
      transform.updateMatrix()
      swarm.setMatrixAt(i,transform.matrix)
    }
    for(let i=0;i<lights.length;i++){
      const p=lights[i]
      transform.position.set(p.x,p.y+.142,p.z+.161)
      transform.scale.setScalar(.837+.088*sin(2.92*t+i))
      transform.updateMatrix()
      swarm.setMatrixAt(count+i,transform.matrix)
    }
    swarm.instanceMatrix.needsUpdate=true
  }
}

// A single maple stands out from the surrounding firs. Its three green studs
// show how many logs are still available today, without a text label.
function timber(g){
  const wood=group(g)
  wood.rotation.order='ZXY'
  wood.rotation.set(0,.618,.242)
  const core=(color,x,r,w)=>stick(wood,color,[x-w*.5,0,0],[x+w*.5,0,0],r,r,16)
  core(rootWood,0,.245,.98)
  for(let i=0;i<10;i++){
    const a=i*TAU/10,y=.218*cos(a),z=.218*sin(a)
    stick(wood,i%2?barkLight:acorn,[-.468,y,z],[.468,y,z],.056,.061,7)
  }
  for(const s of sides){
    core(bark,s*.477,.267,.052)
    core(cream,s*.507,.216,.024)
    core(acorn,s*.522,.154,.017)
    core(cream,s*.534,.112,.014)
    core(barkLight,s*.544,.052,.012)
  }
  stick(wood,rootWood,[.096,.163,0],[.251,.431,0],.113,.091,9)
  stick(wood,cream,[.251,.431,0],[.264,.451,0],.079,.078,9)
}

function mapleLeaf(g,x,y,z,c,angle){
  const leaf=group(g,x,y,z)
  leaf.rotation.set(-.708,.064,angle)
  for(let j=-1;j<=1;j++){
    const a=j*.86
    ball(leaf,c,.083*sin(a),.094*cos(a),0,.068,j?.136:.177,.048,7).rotation.z=-a
  }
}

function woodSource(scene){
  const [x,z]=woodTree
  const source=group(scene,x,0,z),sway=group(source),trunk=group(),top=group()
  source.name='log-tree'
  sway.userData.tree='wood'
  lathe(trunk,rootWood,[[.49,0],[.392,.317],[.254,1.214],[.281,1.569],[.366,1.95],[.264,2.647]],15)
  for(let i=0;i<7;i++){
    const root=group(trunk)
    root.rotation.y=i*TAU/7
    arc(root,i%2?bark:barkLight,[[0,.057,.632],[.041,.271,.367],[.064,.784,.278],[0,1.626,.232]],.089)
    ball(root,moss,0,.118,.483,.111,.081,.216,7).rotation.x=.407
  }
  for(const s of sides){
    stick(trunk,barkLight,[0,1.127,0],[s*.76,1.946,-.059],.188,.111)
    stick(trunk,rootWood,[s*.698,1.873,-.061],[s*1.019,2.058,.073],.117,.09)
    stick(trunk,bark,[s*.393,1.597,.048],[s*.376,1.109,.429],.024)
  }
  const sign=group(trunk,0,1.038,.452)
  sign.rotation.x=-.607
  box(sign,bark,0,0,-.041,1.334,.995,.172,.085)
  box(sign,acorn,0,0,.049,1.254,.907,.123,.058)
  box(sign,cream,0,0,.115,1.149,.808,.054,.027)
  for(const side of sides)disc(sign,barkLight,side*.486,.327,.146,.031,.022)
  const emblem=group(sign,0,.085,.301)
  emblem.scale.setScalar(.752)
  timber(emblem)
  const lights=[]
  for(let i=-1;i<=1;i++){
    const x=i*.232
    disc(sign,rootWood,x,-.261,.15,.092,.03)
    const dot=ball(sway,0x36d676,x,.931,.744,.071,.071,.071,8)
    lights.push(dot)
  }
  sway.add(batch(trunk))

  // Layered amber foliage with a softer second swing than the trunk.
  const pivot=2.017
  const colors=[0xe45c28,0xf87c26,0xffa328,0xffbf32]
  ball(top,colors[0],0,.802,-.076,1.27,1.024,1.181,14)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const px=.944*sin(a),pz=.857*cos(a)
    ball(top,colors[i%2],px,.567+.086*cos(3*a),pz,.578,.602,.566,12)
    ball(top,colors[1+i%3],px*.761,.995+.079*cos(3*a),pz*.751,.577,.593,.567,12)
    mapleLeaf(top,px*1.471,.654,pz*1.67,i%3?0xffbd3a:0xffcf3d,.381*sin(a*7))
    mapleLeaf(top,px*1.15,1.239,pz*1.396,0xffdd5e,-.825*cos(a*3))
    if(i%2===0)mapleLeaf(top,px*.756,1.764,pz*1.074,0xffed70,.491*cos(a))
  }
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    ball(top,j%2?0xffb328:0xffc637,.43*cos(a),1.517,.467*sin(a),.591,.531,.533,11)
  }
  ball(top,0xffce40,0,1.826,-.148,.558,.463,.569,12)
  sprout(top,0,2.244,.054,0xffeb72,1.076,-.214)
  const crown=batch(top)
  crown.position.y=pivot
  crown.scale.set(.913,.928,.851)
  sway.add(crown)

  const log=group()
  timber(log)
  const model=batch(log)
  const drops=[]
  for(let i=0;i<3;i++){
    const p=group(source)
    p.visible=false
    p.add(i?model.clone():model)
    drops.push({p,time:-Infinity})
  }
  const leaves=group()
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    mapleLeaf(leaves,.933*sin(a),.047,.976*cos(a),i%2?sun:0xf88829,a+1.8)
  }
  const scatter=batch(leaves)
  scatter.scale.y=.265
  source.add(scatter)
  const flutter=group()
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    mapleLeaf(flutter,1.114*sin(a),.467*cos(3*a),1.016*cos(a),i%2?0xff6a24:sun,3*a)
  }
  const falling=batch(flutter)
  falling.visible=false
  source.add(falling)
  let previous,shaken=-Infinity
  return (t,left)=>{
    if(Number.isInteger(left)&&left>=0&&left<=3&&left!==previous){
      // A new visit only restores the counter. Each later decrement starts
      // an independent drop, so several quick taps can overlap safely.
      if(left<previous){
        shaken=t
        for(let j=left;j<previous;j++)drops[j].time=t+(j-left)*.114
      }
      previous=left
      lights.forEach((dot,i)=>{dot.visible=i<left})
    }
    const age=t-shaken
    falling.visible=age>=0&&age<1.071
    if(falling.visible){
      const u=age/1.071
      falling.position.set(-.143*u,2.673-2.209*u,.547*u)
      falling.rotation.y=1.317*u
      falling.scale.setScalar(Math.min(.973,u*6,(1-u)*4))
    }
    if(age>.891){
      sway.rotation.z=crown.rotation.z=0
    }else{
      const envelope=(1-age/.891)**2
      sway.rotation.z=.138*envelope*sin(age*TAU*4.316)
      crown.rotation.z=.124*envelope*sin(age*TAU*4.316-.606)
    }
    for(let j=0;j<drops.length;j++){
      const {p,time}=drops[j]
      const u=t-time-.129
      p.visible=u>=0&&u<1.307
      if(!p.visible)continue
      const fall=Math.min(1,u/.586)
      const bounce=Math.min(1,Math.max(0,(u-.586)/.255))
      const h=.289+2.347*(1-fall*fall)+fall*(1-fall)+.854*bounce*(1-bounce)
      p.position.set(-.487-(.481+.18*j)*fall-.131*bounce,h,1.083+.055*fall+.041*j)
      p.rotation.set(-.269,.101*j,(fall-1)*4.41-.226)
      p.scale.setScalar(Math.min(1,u/.084,(1.307-u)/.19))
    }
  }
}

export function buildForest(scene){
  const root=group(),r=randomSequence(7464)
  const lights=hollow(scene,r)
  firs.forEach(([x,z,s],i)=>fir(scene,x,z,s,i%2))
  mushrooms.forEach(([x,z,s],i)=>toadstool(root,x,z,s,i))
  garden(root,r)
  const forest=batch(root)
  forest.name='firefly forest'
  scene.add(forest)
  const fireflies=glow(scene,r,lights),tree=woodSource(scene)
  fireflies(0)
  return function updateForest(t,woodLeft){
    fireflies(t)
    tree(t,woodLeft)
  }
}
