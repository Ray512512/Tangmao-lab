import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { avatarIcon, normalizeAvatar, getAvatar, setAvatar, skins, hairs, eyeLabels, outfits } from '../src/avatar.js'
import { createPlayer } from '../src/characters.js'

test('appearance data uses only allowed choices and never includes user text in the portrait', () => {
  const defaults = {gender:'girl', skin:0, hair:0, eyes:0, outfit:0}
  assert.deepEqual(normalizeAvatar(null), defaults)
  const invalid = {gender:'other', skin:-1, hair:3, eyes:1.2, outfit:'2', name:'<test>'}
  assert.deepEqual(normalizeAvatar(invalid), defaults)
  assert.equal(avatarIcon(invalid), avatarIcon(defaults))
  const edited = {gender:'boy', skin:2, hair:1, eyes:1, outfit:2}
  try {
    setAvatar(edited)
    assert.equal(avatarIcon(), avatarIcon(edited))
    edited.outfit = 0
    assert.equal(getAvatar().outfit, 2)
    assert.ok(Object.isFrozen(getAvatar()))
  } finally {
    setAvatar(defaults)
  }
})

test('all 162 combinations have distinct HUD portraits', () => {
  const portraits = new Set()
  for (const gender of ['girl','boy']) {
    for (const skin of skins.keys()) for (const hair of hairs.keys()) {
      for (const eyes of eyeLabels.keys()) for (const outfit of outfits.keys()) {
        const svg = avatarIcon({gender, skin, hair, eyes, outfit})
        assert.ok(svg.includes(skins[skin]) && svg.includes(hairs[hair]) && svg.includes(outfits[outfit].color))
        assert.match(svg, /^<svg .*class="icon i-player".*<\/svg>$/)
        portraits.add(svg)
      }
    }
  }
  assert.equal(portraits.size, 162)
})

test('both models and all costumes keep the same rig for greetings, toys, fishing and prayer', () => {
  for (const gender of ['girl','boy']) {
    for (const outfit of outfits.keys()) {
      const player = createPlayer({gender, outfit, skin:outfit, hair:outfit, eyes:outfit})
      const rig = player.userData
      const bounds = new Box3().setFromObject(player, true)
      assert.ok(Math.abs(bounds.min.y) < .02)
      assert.ok(bounds.max.y > 1.85 && bounds.max.y < 2.2)
      const body = player.children[0]
      // Toy play reaches for the right arm by its position on the body.
      assert.ok(body.children.find(o => o.isGroup && o.position.x > 0 && o.position.y > 0))
      for (const animate of [
        () => rig.update(1,true,false),
        () => rig.wave(.5,1),
        () => rig.stroke(.6,.3,true,.4),
        () => assert.ok(rig.fish(1,1,0).isGroup),
        () => rig.pray(.5,1),
        () => rig.update(2.92,false,false)
      ]) {
        rig.update(0,false,false)
        animate()
        player.updateMatrixWorld(true)
        player.traverse(part => assert.ok(part.matrixWorld.elements.every(Number.isFinite)))
      }
    }
  }
})

