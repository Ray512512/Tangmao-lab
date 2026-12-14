import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeHeartCue} from '../src/heart.js'

test('heart first appears at five minutes, leaves after 15 seconds or a tap, and repeats',()=>{
  const cue=makeHeartCue(200)
  assert.equal(cue.visible(200,true),false)
  assert.equal(cue.visible(300199,true),false)
  assert.equal(cue.visible(300200,true),true)
  assert.equal(cue.visible(315199,true),true)
  assert.equal(cue.visible(315200,true),false)
  assert.equal(cue.visible(600200,true),true)
  cue.dismiss()
  assert.equal(cue.visible(600201,true),false)
  assert.equal(cue.visible(900200,true),true)
})

test('the reminder ignores background time and waits for a stationary outdoor pet',()=>{
  const cue=makeHeartCue(0)
  cue.pause(200000)
  assert.equal(cue.visible(350000,true),false)
  cue.resume(500000)
  assert.equal(cue.visible(599999,true),false)
  assert.equal(cue.visible(600000,false),false)
  assert.equal(cue.visible(1100000,true),true)
  assert.equal(cue.visible(1100001,false),false)
  assert.equal(cue.visible(1115000,true),false)
  assert.equal(cue.visible(1399999,true),false)
  assert.equal(cue.visible(1400000,true),true)
})
