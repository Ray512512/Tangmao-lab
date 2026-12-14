import * as T from 'three'
import {group,mesh,ball,cyl,stick,batch,randomSequence,TAU} from './shapes.js'

// On the grass west of the library, in place of the old decorative toadstools.
export const gladeSite=[-15.8,-16.61]
export const gladeLand=[gladeSite[0]+2.13,gladeSite[1]+2.01]

const {sin,cos,PI}=Math
const milk=0xfff8e2,cream=0xffe7bc,pink=0xff8b94,berry=0xff4a70,ink=0x402039
const gold=0xffbb20,sun=0xffde47,grass=0x6fbc3e,sage=0xade854,fern=0x28885a
const oak=0xb2602d,honey=0xec9b43
const sides=[-1,1]

function profile(g,rows,c){
  const geo=new T.LatheGeometry(rows.map(([x,y])=>new T.Vector2(x,y)),28)
  return mesh(g,geo,c)
}

function star(g,x,y,z){
  const path=new T.Shape()
  for(let i=0;i<10;i++){
    const a=PI*i/5,r=i%2?.113:.212
    if(i===0)path.moveTo(0,r)
    else path.lineTo(r*sin(a),r*cos(a))
  }
  path.closePath()
  const badge=group(g,x,y,z)
  badge.rotation.set(-.604,0,-.112)
  for(const [depth,c] of [[0,0xe18d25],[.035,sun]]){
    mesh(badge,new T.ExtrudeGeometry(path,{depth:.03,bevelSize:.019,bevelThickness:.015,bevelSegments:2}),c,0,0,depth)
  }
  ball(badge,milk,-.048,.065,.085,.032,.043,.019,7)
}

function cap(g,edge,top,featured){
  const hat=group(g,0,1.219,-.092)
  hat.rotation.x=-.314
  profile(hat,[[0,-.079],[.594,-.082],[.838,-.036],[.952,.052],[.951,.126]],cream)
  const dome=profile(hat,[[0,.038],[.792,.029],[.941,.066],[.995,.129],[1,.235],
    [.943,.439],[.824,.623],[.64,.772],[.437,.876],[.218,.933],[0,.956]],0xffffff)
  const p=dome.geometry.attributes.position,shade=[],start=new T.Color(edge),end=new T.Color(top)
  for(let i=0;i<p.count;i++)shade.push(...start.clone().lerp(end,p.getY(i)**1.75).toArray())
  dome.geometry.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  for(let tier=0;tier<2;tier++){
    const n=tier?6:11
    for(let j=0;j<n;j++){
      if(featured&&!tier&&!j)continue
      const a=(j+(tier?.5:0))*TAU/n
      const r=tier?.556:.94,y=tier?.818:.444,w=tier?.112:j%2?.14:.096
      const dot=ball(hat,milk,r*sin(a),y,r*cos(a),w,w,.038,9)
      dot.rotation.order='YXZ'
      dot.rotation.set(tier?-1.093:-.464,a,0)
    }
  }
  if(featured){
    star(hat,0,.481,.929)
    const sprig=group(hat,.033,.927,0)
    for(const s of sides){
      ball(sprig,s<0?grass:sage,s*.122,.124,0,.108,s<0?.249:.213,.077).rotation.z=-s*.751
    }
  }
  // Two glints on the upper left curve of each cap.
  const gloss=ball(hat,0xffeffc,-.285,.837,.463,.142,.056,.046)
  gloss.rotation.set(-.934,-.215,.387)
  ball(hat,milk,-.473,.779,.481,.052,.048,.04)
}

function mushroom(edge,top,side){
  const g=group(),featured=side===0
  profile(g,[[.082,.024],[.307,.031],[.461,.109],[.501,.234],[.468,.512],
    [.429,.812],[.437,1.043],[.512,1.201],[.19,1.337]],cream)
  const face=group(g,0,.658,.434)
  face.rotation.x=-.192
  for(const s of sides){
    const eye=group(face,.181*s,.064,-.024)
    if(side<0){
      for(const j of sides)stick(eye,ink,[.082*j,-.029,0],[0,.048,.011],.027,.029)
    }else{
      ball(eye,ink,0,0,0,.068,.092,.058,11)
      ball(eye,milk,-.022,.032,.054,.023)
    }
    ball(face,pink,s*.291,-.043,-.074,.088,.051,.043).rotation.y=.59*s
    const hand=ball(g,milk,s*.47,.439,.134,.126,.184,.136)
    hand.rotation.z=s*(s===1&&featured?-1.228:.633)
    if(s===1&&featured)hand.position.y=.742
    ball(g,milk,s*.254,.099,.184,.208,.114,.212)
  }
  ball(face,ink,0,-.044,.035,.083,.076,.036)
  ball(face,berry,0,-.072,.063,.055,.038,.017)
  cap(g,edge,top,featured)
  return batch(g)
}

function basket(g){
  const p=group(g,.159,.196,.816)
  p.rotation.y=-.175
  cyl(p,oak,0,.143,0,.346,.281,.251,19)
  for(let i=0;i<3;i++){
    const lip=mesh(p,new T.TorusGeometry(.286+i*.029,.041,6,23),i===1?0xd37a36:honey,0,.063+i*.099,0)
    lip.rotation.x=PI/2
  }
  mesh(p,new T.TorusGeometry(.319,.032,7,19,PI),oak,0,.273,0).rotation.x=-.631
  for(const s of sides){
    const item=group(p,s*.133,.271,.018)
    item.rotation.z=-s*.266
    const h=s>0?.217:.158
    cyl(item,cream,0,h/2,0,.064,.079,h)
    ball(item,s>0?berry:gold,0,h,0,.14,.094,.13)
    ball(item,milk,0,h+.061,.082,.037)
  }
  ball(p,cream,0,.163,.351,.094,.075,.024)
}

function bed(g){
  ball(g,fern,0,.027,0,1.593,.128,1.083,25)
  ball(g,0x79bf4d,0,.087,0,1.502,.128,.981,23)
  const rng=randomSequence(9178)
  for(let i=0;i<22;i++){
    const a=TAU*i/22
    const x=1.383*sin(a),z=.855*cos(a)
    ball(g,i%3?grass:0x44a55b,x,.108,z,.177,.097,.176,7)
    if(i%3!==0){
      const tuft=group(g,x,.118,z)
      tuft.rotation.y=a
      const h=.157+.117*rng()
      for(const s of sides){
        const leaf=ball(tuft,i%2?sage:grass,s*.094,h*.517,.066,.071,h,.046,7)
        leaf.rotation.set(.609,0,.702*s)
      }
    }
  }
  for(const [x,z,c] of [[-1.324,.56,pink],[-.628,.858,milk],[.777,.811,sun],[1.226,.606,milk]]){
    const blossom=group(g,x,.291,z)
    blossom.rotation.x=-.831
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      ball(blossom,c,.088*sin(a),.088*cos(a),0,.063,.084,.034,7).rotation.z=-a
    }
    ball(blossom,gold,0,0,.051,.061)
  }
  basket(g)
}

// Shared radial texture for the tiny floating lights around the fairy ring.
function fireflies(root){
  const size=32,data=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const x=(i%size-15.5)/16,y=(Math.floor(i/size)-15.5)/16
    const d=x*x+y*y
    const alpha=Math.min(1,1.34*Math.exp(-65*d)+.426*Math.max(0,1-Math.sqrt(d))**2)
    data.set([255,252,172,Math.round(255*alpha)],i*4)
  }
  const tex=new T.DataTexture(data,size,size)
  tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const flies=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,11)
  flies.instanceMatrix.setUsage(T.DynamicDrawUsage)
  flies.boundingSphere=new T.Sphere(new T.Vector3(0,1.477,0),2.63)
  root.add(flies)
  const tmp=new T.Object3D()
  tmp.rotation.x=-.634
  return t=>{
    for(let j=0;j<flies.count;j++){
      const a=j*2.397+.326*t
      const r=1.236+.32*sin(j*7.3+t)
      const h=.395+((j*1.613+t*.288)%2.316)
      const pulse=sin((h-.395)*PI/2.316)
      tmp.position.set(sin(a)*r,h,.741*cos(a)*r)
      tmp.scale.setScalar(.122+pulse*(.268+.267*cos(2.51*t+j)))
      tmp.updateMatrix()
      flies.setMatrixAt(j,tmp.matrix)
    }
    flies.instanceMatrix.needsUpdate=true
  }
}

export function buildGlade(root){
  const scene=group(root,gladeSite[0],0,gladeSite[1])
  scene.name='mushroom-glade'
  const still=group()
  bed(still)
  const meadow=batch(still)
  scene.add(meadow)
  const friends=[
    [mushroom(0x893ad9,0xef99ff,0),0,-.158,1],
    [mushroom(0xfb791c,0xffd222,-1),-.928,.347,.498],
    [mushroom(0x029fb7,0x57f3ce,1),.963,.302,.568]
  ]
  for(const [item] of friends)scene.add(item)
  const glow=fireflies(scene)
  function animate(t){
    friends.forEach(([item,x,z,s],j)=>{
      const f=(t+j*.487)%3.726
      const u=Math.min(1,f/.514),hop=4*u*(1-u)
      const bounce=f>.514&&f<.732?sin((f-.514)*PI/.218):0
      const breathe=.018*sin(3.104*t+j)+.034*hop-.081*bounce
      item.position.set(x,.184+s*.22*hop,z)
      item.rotation.y=.125*sin(2.173*t+j)-.253*x
      item.rotation.z=-.109*x+.066*sin(2.516*t+j)
      item.scale.set(s*(1-.45*breathe),s*(1+breathe),s*(1-.45*breathe))
    })
    glow(t)
  }
  animate(0)
  // Test the animated silhouettes. Flowers and the basket can hide a foot,
  // but touching the meadow or the floating lights should still allow walking.
  const targets=[meadow,...friends.map(([item])=>item)]
  animate.hit=ray=>{
    const hit=ray.intersectObjects(targets,false)[0]
    return !!hit&&hit.object!==meadow
  }
  return animate
}
