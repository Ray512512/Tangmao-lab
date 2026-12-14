import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'
import {petTouch} from '../src/petTouch.js'

const dog={place:'home',id:'dog',x:110,y:210}
function collect(){
  const taps=[]
  const gestures=petTouch(p=>taps.push('pat '+p.id),p=>taps.push('toys '+p.id),15)
  return {gestures,taps}
}
test('one tap pets once, a double tap only opens the toys',async()=>{
  const {gestures:g,taps}=collect()
  g.press(dog)
  await pause(25)
  g.press(dog)
  g.press(dog)
  await pause(25)
  assert.deepEqual(taps,['pat dog','toys dog'])
})
test('tapping two different pets or places never selects a toy',async()=>{
  const {gestures:g,taps}=collect()
  g.press(dog)
  g.press({...dog,id:'cat'})
  g.press({...dog,id:'cat',place:''})
  await pause(25)
  assert.deepEqual(taps,['pat dog','pat cat','pat cat'])
})
test('tolerate movement between taps and cancel pending taps on navigation',async()=>{
  const {gestures:g,taps}=collect()
  g.press(dog)
  assert.equal(g.nearby(115,220,'store'),false)
  assert.equal(g.nearby(205,215,'home'),false)
  assert.equal(g.nearby(115,220,'home'),true)
  g.press(dog)
  g.cancel()
  await pause(25)
  assert.deepEqual(taps,['toys dog'])
})
