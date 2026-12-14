import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4} from 'three'
import {buildGulls} from '../src/gulls.js'

test('dusk hides perched and flying gulls, including their shadows, until dawn',()=>{
  const scene=new Scene(),update=buildGulls(scene)
  const flock=scene.getObjectByName('island-gulls')
  function visibleCasters(){
    const parts=[]
    scene.traverseVisible(node=>{if(node.castShadow)parts.push(node)})
    return parts
  }
  const casters=visibleCasters()
  assert.ok(casters.length>0)
  const matrix=new Matrix4()
  const height=()=>{flock.children[0].getMatrixAt(0,matrix);return matrix.elements[13]}
  const y=height()
  // Startle one gull into flight while the others are still on the ground.
  const visitor={x:matrix.elements[12],z:matrix.elements[14]}
  update(.1,.1,visitor,null)
  assert.ok(height()>y)
  const versions=()=>casters.map(part=>part.instanceMatrix.version)
  const before=versions()
  update.setNight(true)
  assert.deepEqual(visibleCasters(),[])
  update(1,.1,visitor,null)
  update(2,.1,null,null)
  assert.deepEqual(versions(),before)
  update.setNight(false)
  update(3,.1,visitor,null)
  assert.deepEqual(visibleCasters(),casters)
  assert.deepEqual(versions(),before.map(n=>n+1))
})
