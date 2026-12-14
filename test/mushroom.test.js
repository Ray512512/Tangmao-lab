import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,validate,redeemInvitation,invitationCost} from '../src/game.js'
import {createMushroomGame,mushroomColors,mushroomLevels} from '../src/mushroom.js'

const reload=s=>validate(JSON.parse(JSON.stringify(s)))
function seeded(){
  let seed=17
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
function complete(game){
  for(let tick=0;tick<game.seconds*2&&game.status==='playing';tick++){
    const i=game.holes.findIndex(Boolean)
    if(i!==-1){
      const {id,points}=game.holes[i]
      assert.equal(game.hit(i,id),points)
      assert.equal(game.hit(i,id),0)
    }
    game.update(.5)
  }
  assert.equal(game.status,'won')
  assert.equal(game.score,game.target)
}

test('old saves start at stage one with no tickets, while invalid progress is rejected',()=>{
  const s=newGame()
  const old=structuredClone(s)
  delete old.mushroom
  assert.deepEqual(reload(old),s)
  assert.deepEqual(s.mushroom,{level:1,tickets:0,invitation:false})
  for(const mushroom of [null,{},[],false])assert.throws(()=>reload({...s,mushroom}))
  for(const [key,values] of Object.entries({
    level:[undefined,null,0,7,2.5,'1'],tickets:[undefined,null,-1,1.5,'2'],invitation:[undefined,null,1,'false']
  }))for(const value of values)assert.throws(()=>reload({...s,mushroom:{...s.mushroom,[key]:value}}))
})

test('all six stages offer enough taps across all nine holes and five colors, even with fixed randomness',()=>{
  assert.equal(mushroomLevels.length,6)
  assert.deepEqual(mushroomColors,['red','yellow','blue','purple','green'])
  for(const random of [()=>0,()=>1,seeded()]){
    const s=newGame()
    let previous=0
    for(const spec of mushroomLevels){
      s.mushroom.level=spec.level
      const game=createMushroomGame(s,random)
      assert.equal(game.holes.length,9)
      assert.equal(game.holes.filter(Boolean).length,2)
      assert.ok(game.target/game.seconds>previous)
      previous=game.target/game.seconds
      const seen=new Map(),places=new Set(),colors=new Set()
      for(let i=0;i<game.seconds*100;i++){
        assert.ok(game.holes.some(Boolean))
        game.holes.forEach((item,hole)=>{
          if(!item)return
          if(!seen.has(item.id))seen.set(item.id,{hole,ticks:0})
          const entry=seen.get(item.id)
          assert.equal(entry.hole,hole)
          assert.equal(item.points,10)
          entry.ticks++
          places.add(hole)
          colors.add(item.color)
        })
        game.update(.01)
      }
      assert.equal(seen.size,spec.count)
      assert.ok([...seen.values()].every(v=>v.ticks>=160))
      assert.equal(places.size,9)
      assert.deepEqual(colors,new Set(mushroomColors))
      assert.ok(seen.size*10>game.target)
      assert.equal(game.status,'lost')
      assert.equal(game.remaining,0)
      assert.equal(s.mushroom.level,spec.level)
      complete(createMushroomGame(s,random))
    }
  }
})

test('bad taps, expired mushrooms, repeats and clicks after the deadline never score',()=>{
  const s=newGame()
  const game=createMushroomGame(s,()=>0)
  const i=game.holes.findIndex(Boolean)
  const {id}=game.holes[i]
  for(const index of [-1,9,1.1,null,String(i)])assert.equal(game.hit(index,id),0)
  assert.equal(game.hit(i),0)
  assert.equal(game.hit(i,id+1),0)
  assert.equal(game.score,0)
  assert.equal(game.hit(i,id),10)
  assert.equal(game.hit(i,id),0)
  game.update(16)
  assert.ok(game.holes[i])
  assert.notEqual(game.holes[i].id,id)
  assert.equal(game.hit(i,id),0)
  const j=game.holes.findIndex(Boolean)
  const expired=game.holes[j].id
  game.update(game.remaining)
  assert.equal(game.status,'lost')
  assert.equal(game.hit(j,expired),0)
  assert.equal(game.score,10)
  assert.deepEqual(s.mushroom,{level:1,tickets:0,invitation:false})
})

test('irregular frame times produce identical mushrooms, scores and expiration boundaries',()=>{
  for(const {level} of mushroomLevels){
    const a=newGame(),b=newGame()
    a.mushroom.level=b.mushroom.level=level
    const fast=createMushroomGame(a,seeded()),slow=createMushroomGame(b,seeded())
    for(const dt of [NaN,Infinity,0,-1])fast.update(dt)
    for(let t=0;t<fast.seconds;t++){
      for(let i=0;i<60;i++)fast.update(1/60)
      slow.update(1)
      assert.deepEqual(fast.holes,slow.holes)
      assert.equal(fast.remaining,slow.remaining)
      assert.equal(fast.status,slow.status)
      if(t%5===0){
        const j=fast.holes.findIndex(Boolean)
        const id=fast.holes[j].id
        assert.equal(fast.hit(j,id),slow.hit(j,id))
      }
    }
    assert.equal(fast.status,'lost')
    assert.equal(fast.score,slow.score)
    assert.deepEqual(a.mushroom,b.mushroom)
  }
})

test('each full run grants exactly one ticket, a loss retries the same level, and no coins change hands',()=>{
  let s=newGame()
  const before=structuredClone(s)
  for(let run=0;run<10;run++){
    for(let level=1;level<=6;level++){
      assert.equal(s.mushroom.level,level)
      const stale=createMushroomGame(s)
      const j=stale.holes.findIndex(Boolean)
      const lost=createMushroomGame(s)
      lost.update(99)
      assert.equal(lost.status,'lost')
      assert.equal(lost.ticket,0)
      assert.equal(s.mushroom.level,level)
      const game=createMushroomGame(s)
      assert.equal(stale.hit(j,stale.holes[j].id),0)
      complete(game)
      const ticket=Number(level===6)
      assert.equal(game.ticket,ticket)
      game.update(500)
      assert.equal(game.hit(0,1),0)
      assert.deepEqual(s.mushroom,{level:ticket?1:level+1,tickets:run+ticket,invitation:false})
      s=reload(s)
    }
  }
  assert.deepEqual(s,{...before,mushroom:{level:1,tickets:10,invitation:false}})
  assert.equal(redeemInvitation(s),true)
  assert.deepEqual(reload(s).mushroom,{level:1,tickets:0,invitation:true})
})

test('only one invitation can be redeemed and all excess tickets are kept',()=>{
  const s=newGame()
  assert.equal(invitationCost,10)
  s.mushroom={level:4,tickets:9,invitation:false}
  assert.equal(redeemInvitation(s),false)
  assert.equal(s.mushroom.tickets,9)
  s.mushroom.tickets=23
  assert.equal(redeemInvitation(s),true)
  const restored=reload(s)
  assert.equal(redeemInvitation(restored),false)
  assert.deepEqual(restored.mushroom,{level:4,tickets:13,invitation:true})
  assert.deepEqual(restored,s)
})
