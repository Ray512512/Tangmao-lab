import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster} from 'three'
import {places,treeSites,pathTo,walkable,region} from '../src/journey.js'
import {westBridge} from '../src/terrain.js'
import {woodTree} from '../src/forest.js'
import {gladeSite,gladeLand,buildGlade} from '../src/mushroomGlade.js'
import {atlas,alignLand,alignNeighbors} from '../src/atlas.js'
import {grovePanel} from '../src/mushroomPlay.js'
import {newGame} from '../src/game.js'

const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const has=(html,action)=>html.includes('data-act="'+action+'"')

test('wood tree is north of the west bridge and mushroom family is left of the library',()=>{
  assert.deepEqual(treeSites.wood.tree,woodTree)
  assert.ok(woodTree[1]<westBridge.z && woodTree[0]>westBridge.x)
  assert.ok(distance(woodTree,[-17.37,-18.59])<3,'next to the western fir')
  assert.ok(woodTree[0]<gladeSite[0] && gladeSite[0]<places.woods.point[0])
  for(const [site,land] of [[woodTree,treeSites.wood.land],[gladeSite,gladeLand]]){
    assert.equal(region(...site),'woods')
    assert.equal(region(...land),'woods')
    assert.equal(walkable(...site),false,'avoid walking through the model')
    assert.ok(walkable(...land) && land[1]>site[1] && distance(site,land)<3)
  }
})

test('every map stop can reach both woodland interactions without crossing scenery',()=>{
  for(const [name,{land}] of Object.entries(places)){
    for(const goal of [treeSites.wood.land,gladeLand]){
      const route=pathTo(...land,...goal)
      assert.deepEqual(route.at(-1),goal,name+' must reach '+goal)
      let [x,z]=land
      for(const [u,v] of route){
        const n=Math.ceil(Math.hypot(u-x,v-z)*40)
        for(let i=1;i<=n;i++){
          assert.ok(walkable(x+(u-x)*i/n,z+(v-z)*i/n),name+' to '+goal)
        }
        x=u
        z=v
      }
    }
  }
})

test('the former woodland sites and the road through the previous mushroom site are clear',()=>{
  for(const point of [[-6.52,-16.58],[-16.94,-13.49]]){
    assert.ok(walkable(...point))
    assert.deepEqual(pathTo(...places.woods.land,...point).at(-1),point)
  }
  assert.deepEqual(pathTo(-6.52,-14,-6.52,-20),[[-6.52,-20]],'no detour around the old NPC')
})

test('only the visible mushroom family accepts taps, including during a hop',()=>{
  const scene=new Group(),glade=buildGlade(scene)
  const direction=new Vector3(0,-Math.sin(.634),-Math.cos(.634))
  function tap(x,y,z){
    const origin=new Vector3(gladeSite[0]+x,y,gladeSite[1]+z).addScaledVector(direction,-27)
    return glade.hit(new Raycaster(origin,direction))
  }
  for(const t of [0,.257,.64,1.32,3.613]){
    glade(t)
    scene.updateMatrixWorld()
    assert.ok(tap(0,1.5,-.158)&&tap(0,.75,.15),'purple cap and face')
    assert.ok(tap(-.928,.98,.347)&&tap(.963,1.037,.302),'yellow and blue caps')
    assert.equal(tap(.42,2.63,-.158),t===.257,'upper rim follows the jumping mushroom')
    for(const p of [
      [-1.324,.291,.56],[-.628,.291,.858],[.777,.291,.811],[1.226,.291,.606], // flowers
      [.159,.36,1.15],[-1.46,.112,.331],[0,.09,.832], // basket and grass
      [-1.42,2.195,-.04],[-1.26,1.5,0],[-4,0,3] // former hit box and forest floor
    ])assert.equal(tap(...p),false,'no interaction at '+p)
  }
})

test('the elf disappears at night, and reaching the forest never adds a mushroom shortcut',()=>{
  const s=newGame()
  const district={dataset:{},style:{},querySelectorAll:()=>[]}
  const person={style:{}},land={querySelector:selector=>selector==='.roaming-elf'?person:{style:{}}}
  const [x,z]=places.woods.land
  for(const night of [false,true,false]){
    const map=atlas(s,night)
    assert.equal(has(map,'seekElf'),!night)
    assert.ok(has(map,'go:woods'))
    alignNeighbors(land,(x,y,z)=>[x,z],{x,z},night?null:{x,y:0,z})
    assert.equal(person.hidden,night)
    alignLand(district,{x,z},s,false,night)
    assert.ok(!has(district.innerHTML,'mushrooms'))
    assert.ok(!has(map,'mushrooms'))
    assert.ok(has(grovePanel(s,'mushrooms',null,night).html,'startGrove'))
    const result=grovePanel(s,'mushroomResult',{ticket:true},night).html
    assert.equal(has(result,'findLeaf'),!night)
    assert.ok(has(result,'exit'))
  }
})
