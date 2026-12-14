import test from 'node:test'
import assert from 'node:assert/strict'
import {places, mathChest, region, pathTo, walkable} from '../src/journey.js'
import {trailStops} from '../src/starlight.js'
import {floorAt, shore, spring, center, captainSite} from '../src/terrain.js'

const destinations = Object.entries(places)

// The avatar walks continuously between waypoints. A route with only valid
// corners can still clip a tree, a wall or the inside of a bend along the coast.
function checkRoute(start, route, label) {
  assert.ok(route.length, label + ' has no route')
  let [x, z] = start
  for (const [u, v] of route) {
    assert.ok(Number.isFinite(u) && Number.isFinite(v), label + ' has a non-finite waypoint')
    assert.ok(walkable(u, v), label + ' has a blocked waypoint at ' + [u, v])
    const steps = Math.ceil(Math.hypot(u-x, v-z) / .025)
    for (let j = 1; j < steps; j++) {
      const px = x + (u-x)*j/steps, pz = z + (v-z)*j/steps
      if (!walkable(px, pz)) {
        assert.fail(label + ' crosses an obstacle at ' + [px.toFixed(3), pz.toFixed(3)] +
          ' on the segment from ' + [x,z] + ' to ' + [u,v])
      }
    }
    x = u
    z = v
  }
}

test('each map destination has a walkable landing in its own region', () => {
  for (const id of ['plaza','fountain','woods','garden','harbor','shipyard','pool','beach','mist']) {
    assert.ok(places[id], 'missing destination ' + id)
  }
  for (const [id, {land}] of destinations) {
    assert.ok(walkable(...land), id + ' has a blocked landing')
    assert.equal(region(...land), id)
  }
})

for (const [from, {land:start}] of destinations) {
  for (const [to, {land:end}] of destinations) {
    if (from === to) continue
    const label = from + ' → ' + to
    test('walk ' + label, () => {
      const route = pathTo(...start, ...end)
      assert.deepEqual(route.at(-1), end, label + ' must reach the exact landing')
      checkRoute(start, route, label)
    })
  }
}

test('the former plots by the house are open for walking while the main garden still has three beds', () => {
  for (const x of [3.47, 4.56, 5.65]) {
    const point = [x, 2.59]
    assert.equal(region(...point), 'plaza')
    assert.ok(walkable(...point))
    const route = pathTo(...places.plaza.land, ...point)
    assert.deepEqual(route.at(-1), point)
    checkRoute(places.plaza.land, route, 'former plot at ' + point)
  }
  for (const x of [12, 14, 16]) {
    assert.equal(region(x, -6.6), 'garden')
    assert.equal(walkable(x, -6.6), false)
  }
})

test('the mist bridge heads due west and stops all travel at the fog', () => {
  const z = center
  assert.equal(places.mist.icon,'lock')
  assert.ok(places.mist.land[0] < -29 && Math.abs(places.mist.land[1]-z) < .2)
  for (let x = -23; x >= -30; x -= .25) {
    assert.equal(region(x,z),'mist')
    assert.ok(walkable(x,z), 'bridge blocked too early at ' + x)
    assert.ok(floorAt(x,z) > 0, 'expected a raised deck')
  }
  for (const offset of [-1.5,1.5]) assert.equal(walkable(-30,z+offset), false)
  for (const x of [-30.5,-32,-34,-37]) {
    assert.ok(floorAt(x,z) > 0, 'the deck should continue visibly into the fog')
    assert.equal(walkable(x,z), false, 'must not walk into the fog')
    const start = places.plaza.land
    const route = pathTo(...start, x, z)
    checkRoute(start, route, 'bridge approach')
    const [u,v] = route.at(-1)
    assert.ok(Math.abs(v-z) < 1.2 && u <= -29.5 && u >= -30.25, 'stop at the west end of the open bridge')
  }
})

test('the shipyard replaces the old south bridge and keeps the fishing pier separate', () => {
  const [x,z]=places.shipyard.land
  assert.ok(Math.abs(places.shipyard.point[0]-places.harbor.point[0])>8)
  for(const point of [[-16.8,0],[-16.8,2],[-16.8,6],[x,z],[x+1.59,z+.192],[-19.85,5],[-15.13,5.5]]) {
    assert.equal(region(...point),'shipyard')
    assert.ok(floorAt(...point)>0)
    assert.ok(walkable(...point))
    const route=pathTo(...places.harbor.land,...point)
    assert.deepEqual(route.at(-1),point)
    checkRoute(places.harbor.land,route,'shipyard ' + point)
  }
  assert.equal(region(...captainSite),'shipyard')
  assert.equal(walkable(...captainSite),false)
  for(const water of [[-16.8,7.5],[-16.8,12],[-23.45,5.3],[-13.6,5.5]]) {
    assert.equal(walkable(...water),false)
    assert.ok(floorAt(...water)<0)
  }
  const route=pathTo(x,z,-23.45,5.3)
  checkRoute([x,z],route,'moored ship')
  assert.ok(route.at(-1)[0]<-19)
})

test('the two fishing piers remain open beyond the natural shoreline', () => {
  for (const end of [[-11,7.9],[-3.72,7.9]]) {
    assert.ok(shore(...end) > 0)
    assert.ok(floorAt(...end) > 0)
    const route = pathTo(...places.plaza.land,...end)
    assert.deepEqual(route.at(-1), end)
    checkRoute(places.plaza.land,route,'pier at ' + end)
  }
})

test('tapping a blocked landmark stops outside its footprint', () => {
  for (const target of [[-4.5,-3.3],mathChest,[14,-6.6],[-12.4,-20.25]]) {
    assert.equal(walkable(...target),false)
    const route=pathTo(...places.plaza.land,...target)
    checkRoute(places.plaza.land,route,'landmark at ' + target)
    const [x,z]=route.at(-1)
    assert.ok(Math.hypot(target[0]-x,target[1]-z) < 4, 'should approach the landmark')
  }
})

test('the expanded pool blocks walking through the water but has a reachable southern edge',()=>{
  for(const point of [[5,-21],[15,-21],[10,-24.9],[10,-17]])assert.equal(walkable(...point),false)
  const route=pathTo(...places.plaza.land,10,-20)
  checkRoute(places.plaza.land,route,'pool edge')
  const [x,z]=route.at(-1)
  assert.equal(x,10)
  assert.ok(z>=-16.36&&z< -15.86)
})

test('the expanded meadow covers at least seven times the original area', () => {
  // Measure the actual rippled coastline, independent of the camera zoom.
  const oldArea = Math.PI * 9.45 * 7.45
  const step = .25
  let grass = 0, accessible = 0
  for (let z = -39; z < 12; z += step) {
    for (let x = -30; x < 30; x += step) {
      if (shore(x,z) < 0) grass++
      if (walkable(x,z)) accessible++
    }
  }
  assert.ok( grass * step**2 >= 7 * oldArea, 'too little land')
  assert.ok( accessible * step**2 >= 7 * oldArea, 'too little accessible ground')
})

test('the fountain blocks the water but permits the walk from prayer to the hidden chest',()=>{
  assert.equal(walkable(...spring),false)
  let start=places.fountain.land
  for(const [j,[x,z]] of trailStops.entries()){
    const end=j===trailStops.length-1?[x+1.59,z+.55]:[x,z]
    const route=pathTo(...start,...end)
    assert.deepEqual(route.at(-1),end)
    checkRoute(start,route,'star butterfly '+j)
    start=end
  }
})
