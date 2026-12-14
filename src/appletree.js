import * as T from 'three'
import {group,ball,cyl,mesh,stick,batch,TAU,contact} from './shapes.js'

export const appleTree=[9.71,-5.86]

const {sin,cos,PI}=Math
const bark=0x96502e, wood=0xb86b35, straw=0xf5ac49
const pine=0x267f48, grass=0x3eaa42, leaf=0x6cc637, lime=0x9bd632
const pink=0xffc7cc, cream=0xfff9e7

function flower(g,x,y,z,size,color){
  const f=group(g,x,y,z)
  f.rotation.x=-.605
  f.scale.setScalar(size)
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    ball(f,color,.551*sin(a),.551*cos(a),0,.33,.491,.235,7).rotation.z=-a
  }
  ball(f,0xffb81a,0,0,.128,.361,.361,.281,8)
}

function basket(g){
  const bin=group(g,-.133,0,.591)
  bin.rotation.y=.104
  bin.scale.z=.83
  cyl(bin,0xb96a2c,0,.163,0,.333,.242,.309,20)
  for(let j=0;j<5;j++){
    const rim=new T.TorusGeometry(.248+j*.022,.038,6,20)
    mesh(bin,rim,j%2?0xd48639:straw,0,.055+.067*j,0).rotation.x=PI/2
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    stick(bin,straw,[.23*sin(a),.033,.23*cos(a)],[.373*sin(a),.341,.373*cos(a)],.018)
    ball(bin,i%2?0xea4348:cream,.323*sin(a),.342,.323*cos(a),.077,.052,.073,7)
  }
  const handle=new T.TorusGeometry(.338,.034,6,20,PI)
  mesh(bin,handle,0xe29539,0,.327,-.008).scale.y=1.17
  flower(bin,0,.191,.359,.11,cream)
}

function trunk(){
  const g=group()
  cyl(g,bark,0,.689,0,.136,.234,1.385,12)
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    stick(g,j%2?wood:bark,[.359*cos(a),.02,.359*sin(a)],[0,.664,0],.09,.129)
  }
  for(const s of [-1,1])stick(g,wood,[0,.646,.048],[.579*s,1.454,.09],.124,.098)
  for(let i=0;i<7;i++){
    const a=i*2.4
    const sprig=ball(g,i%2?grass:leaf,.483+.137*sin(a),.101,.206+.133*cos(a),.089,.211,.08,7)
    sprig.rotation.set(.663,a,.034,'YXZ')
  }
  flower(g,.599,.356,.321,.133,cream)
  flower(g,.363,.247,.406,.092,pink)
  basket(g)
  return batch(g)
}

function canopy(){
  const g=group()
  ball(g,pine,0,1.645,.006,.998,.773,.938,14)
  for(let j=0;j<7;j++){
    const a=TAU*j/7
    ball(g,j%2?0x319b42:grass,.648*sin(a),1.629+.069*cos(3*a),.578*cos(a),.576,.555,.563,12)
  }
  for(let j=0;j<5;j++){
    const a=TAU*(j+.5)/5
    ball(g,j%2?leaf:0x60bb35,.505*sin(a),2.136+.032*sin(2*a),.432*cos(a),.597,.579,.583,12)
  }
  ball(g,lime,-.022,2.379,0,.728,.536,.682,15)
  for(let j=0;j<17;j++){
    const r=.244+.623*(j%5)/4,a=j*2.4
    const tip=ball(g,j%2?0x84d63e:0xbbe645,r*sin(a),2.916-r*r*.473,r*cos(a),.077,.037,.14,7)
    tip.rotation.set(.524*r,a+.18,.136,'YXZ')
  }
  for(const [x,y,z,r,c] of [[-.839,2.373,.55,.12,cream],[.649,2.413,.776,.119,pink],
    [.092,1.74,1.118,.102,cream],[-.267,1.628,1.093,.066,pink],[.888,1.524,.726,.087,cream]]){
    flower(g,x,y,z,r,c)
  }
  return batch(g)
}

function apple(){
  const g=group()
  // Rounded shoulders, recessed stem and warm highlights on the skin.
  const profile=[[0,-.269],[.125,-.302],[.214,-.273],[.293,-.188],[.349,-.035],
    [.354,.082],[.32,.182],[.267,.243],[.168,.279],[.086,.27],[0,.207]]
  const shape=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
  const colors=[]
  for(let i=0;i<shape.attributes.position.count;i++){
    const f=shape.attributes.position.getY(i)+.36
    colors.push(.71+f, .006+f*f*.099, .022+f*.044)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(g,shape,0xffffff)
  stick(g,0x713614,[0,.228,.014],[.031,.447,.013],.033,.026)
  ball(g,pine,.16,.375,.022,.181,.078,.064).rotation.z=.361
  ball(g,0xa8ee4a,.164,.394,.062,.173,.063,.055).rotation.z=.404
  ball(g,cream,-.157,.16,.292,.068,.039,.023).rotation.set(-.6,-.533,.763)
  ball(g,0xffcea1,-.239,.078,.267,.027)
  return batch(g)
}

export function buildAppleTree(scene){
  const [x,z]=appleTree
  const tree=group(scene,x,0,z),crown=canopy()
  tree.userData.tree='apple'
  tree.add(trunk(),crown)
  contact(tree,2.61,2.15,.357)
  const fruit=apple()
  const apples=[[.021,2.391,.923,-.128],[-.611,1.896,.952,.182],[.653,1.819,.936,-.12]].map(([u,v,w,tilt])=>{
    const model=fruit.clone()
    model.position.set(u,v,w)
    model.rotation.set(-.435,0,tilt)
    crown.add(model)
    return model
  })
  let previous=0,shaken=-1
  return function update(t,left){
    if(left<previous)shaken=t
    previous=left
    const age=t-shaken
    const sway=age<.61?sin(age*29)*(1-age/.61)**2:0
    crown.rotation.z=.067*sway
    for(let i=0;i<apples.length;i++){
      const model=apples[i]
      model.visible=i<left
      model.scale.setScalar(1+.021*sin(t*2.87+i*1.7)+.085*Math.abs(sway))
    }
  }
}
