import test from 'node:test'
import assert from 'node:assert/strict'
import {createRoamer} from '../src/roaming.js'
import {pathTo,places,region,walkable} from '../src/journey.js'
import {shore,coastLimit} from '../src/terrain.js'

function seeded(){
  let x=17
  return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}

test('the first encounter lasts twenty seconds beside the forest entrance',()=>{
  for(const roll of [0,1]){
    const npc=createRoamer(()=>roll)
    const {x,z}=npc
    assert.equal(region(x,z),'woods')
    assert.ok(Math.hypot(x+10.5,z+17.95)<1)
    assert.ok(Math.hypot(x+12.4,z+20.25)>2.6)
    for(const dt of [0,-1,Infinity,NaN])npc.update(dt)
    for(let i=0;i<200;i++)npc.update(.1)
    assert.equal(npc.walking,false)
    assert.equal(npc.yaw,0)
    assert.deepEqual([npc.x,npc.z],[x,z])
    npc.update(.05)
    assert.equal(npc.walking,true)
    assert.ok(Math.hypot(npc.x-x,npc.z-z)>0)
    assert.ok(Math.abs(npc.yaw-Math.atan2(npc.x-x,npc.z-z))<1e-9)
  }
})

test('all fifteen possible resting spots are open, approachable and clear of map landings',()=>{
  const stops=new Map()
  for(const roll of [0,1]){
    const npc=createRoamer(()=>roll)
    for(let n=0;n<1600;n++){
      if(!npc.walking)stops.set([npc.x,npc.z].join(','),[npc.x,npc.z])
      npc.update(.1)
    }
  }
  const totals={}
  for(const [x,z] of stops.values()){
    const area=region(x,z)
    totals[area]=(totals[area]||0)+1
    const landing=places[area].land
    assert.deepEqual(pathTo(...landing,x,z).at(-1),[x,z])
    assert.ok(Math.hypot(x-landing[0],z-landing[1])>1.3)
    for(let n=0;n<16;n++){
      const a=n*Math.PI/8
      assert.ok(walkable(x+.6*Math.cos(a),z+.6*Math.sin(a)),area+' has a tight resting spot')
    }
  }
  assert.deepEqual(totals,{woods:3,fountain:2,pool:2,garden:2,beach:2,plaza:2,harbor:2})
})

test('thirty minutes of walking avoids obstacles, water, doorways and the mist bridge',()=>{
  const random=seeded(),npc=createRoamer(random)
  const home=[npc.x,npc.z]
  let time=0,restTime=0,rests=0,returns=0
  while(time<1800){
    const dt=.014+random()*.058
    const {x,z,walking}=npc
    npc.update(dt)
    time+=dt
    assert.ok(Math.hypot(npc.x-x,npc.z-z)<=dt*2.35+1e-9,'sudden jump')
    assert.ok(Number.isFinite(npc.yaw))
    assert.ok(walkable(npc.x,npc.z))
    assert.notEqual(region(npc.x,npc.z),'mist')
    assert.ok(shore(npc.x,npc.z)<coastLimit(npc.x,npc.z)-.6)
    assert.ok(Math.hypot(npc.x+12.25,npc.z+18.7)>1.5)
    if(!npc.walking){
      assert.equal(npc.yaw,0)
      restTime+=dt
      if(walking){
        rests++
        if(npc.x===home[0]&&npc.z===home[1])returns++
      }
    }
  }
  assert.ok(returns>=10)
  assert.ok(rests>=80)
  assert.ok(restTime>600&&restTime<1400)
})

test('motion and rests use elapsed play time regardless of frame rate',()=>{
  const fast=createRoamer(seeded()),slow=createRoamer(seeded())
  for(let second=0;second<300;second++){
    for(let frame=0;frame<60;frame++)fast.update(1/60)
    slow.update(1)
    assert.equal(fast.walking,slow.walking)
    assert.ok(Math.hypot(fast.x-slow.x,fast.z-slow.z)<1e-8)
    assert.ok(Math.abs(fast.yaw-slow.yaw)<1e-8)
  }
})
