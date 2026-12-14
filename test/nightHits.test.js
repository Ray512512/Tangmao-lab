import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildFarm} from '../src/farm.js'
import {buildHarbor} from '../src/harbor.js'
import {lighthouseSite} from '../src/terrain.js'
import {makeNightSignal} from '../src/daylight.js'
import {lines} from '../src/sound.js'

test('the two night secrets speak on the third consecutive tap, in either order',()=>{
  const tap=makeNightSignal()
  for(const [id,phrase] of [['scarecrow','啊，我才不是什么外星人！'],['lighthouse','传说这个灯塔联络着外星人哦。']]){
    for(const t of [10,145,240])assert.equal(tap(id,false,t),'')
    assert.equal(tap(id,true,300),'')
    assert.equal(tap(id,true,600),'')
    assert.equal(tap(id,true,950),phrase)
    assert.deepEqual(lines(phrase),[phrase])
    assert.equal(tap(id,true,1200),'')
  }
})

test('waiting, walking, changing targets, sunrise or leaving the island resets the counter',()=>{
  for(const interrupt of [f=>f('walk',true,500),f=>f('scarecrow',true,500),f=>f('lighthouse',false,500),f=>f(),null]){
    const tap=makeNightSignal()
    tap('lighthouse',true,0)
    tap('lighthouse',true,200)
    interrupt?.(tap)
    const next=interrupt?620:1200
    assert.equal(tap('lighthouse',true,next),'')
    assert.equal(tap('lighthouse',true,next+110),'')
    assert.ok(tap('lighthouse',true,next+240))
  }
})

// Same orthographic sight line as the island's walking camera.
function aim(x,y,z){
  const direction=new T.Vector3(0,-Math.sin(.634),-Math.cos(.634))
  const origin=new T.Vector3(x,y,z).addScaledVector(direction,-27)
  return new T.Raycaster(origin,direction)
}

test('the lighthouse accepts its roof, lantern, tower and door but not the halo or shore',()=>{
  const scene=new T.Scene(),harbor=buildHarbor(scene)
  harbor(1,false,false,1)
  scene.updateMatrixWorld()
  const [x,z]=lighthouseSite
  for(const y of [3.56,3.03,1.5,.3])assert.ok(harbor.hitLighthouse(aim(x,y,z)))
  for(const [dx,y] of [[1.21,3],[.79,3.53],[.88,1.5],[1.34,.22],[0,4.63]]){
    assert.equal(harbor.hitLighthouse(aim(x+dx,y,z)),false)
  }
})

test('the scarecrow, surrounding sunflowers and crop beds have separate touch targets',()=>{
  const scene=new T.Scene(),farm=buildFarm(scene)
  farm(['corn','berry','carrot'].map(kind=>({kind,end:1})),1)
  scene.updateMatrixWorld()
  for(const [dx,y] of [[0,2.38],[0,1.87],[0,1.11],[.55,1.43],[-.55,1.4]]){
    const ray=aim(15.69+dx,y,-10.04)
    assert.ok(farm.hitScarecrow(ray))
    assert.equal(farm.hit(ray),false)
  }
  for(const [dx,y] of [[.78,2.18],[.67,.61],[1.25,1.64],[-1.24,1.4]]){
    const ray=aim(15.69+dx,y,-10.04)
    assert.equal(farm.hitScarecrow(ray),false)
    assert.equal(farm.hit(ray),false)
  }
  for(const x of [12,14,16]){
    const ray=aim(x,.25,-6.6)
    assert.ok(farm.hit(ray))
    assert.equal(farm.hitScarecrow(ray),false)
  }
})
