import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,validate,today,dailyStatus,mushroomLeft,startGroveRound,redeemInvitation
} from '../src/game.js'
import {createMushroomGame} from '../src/mushroom.js'
import {grovePanel} from '../src/mushroomPlay.js'
import {sleepUntilMorning} from '../src/daylight.js'

const reload=s=>validate(JSON.parse(JSON.stringify(s)))
const has=(view,action)=>view.html.includes('data-act="'+action+'"')
const tomorrow='今天已经玩了两次，明天再来采蘑菇吧！'

function win(s){
  const g=createMushroomGame(s,()=>.25)
  for(let n=0;n<g.seconds*2&&g.status==='playing';n++){
    g.holes.forEach((m,i)=>{if(m)g.hit(i,m.id)})
    g.update(.5)
  }
  assert.equal(g.status,'won')
  return g
}

test('older saves keep the current mushroom stage, tickets and invitation and get two rounds',()=>{
  const old=newGame()
  old.mushroom={level:4,tickets:7,invitation:true}
  delete old.mushroomDay
  const s=reload(old)
  assert.deepEqual(s.mushroom,old.mushroom)
  assert.deepEqual(s.mushroomDay,{date:today(),count:0})
  assert.equal(mushroomLeft(s),2)
  for(const mushroomDay of [null,[],{},false,{date:'2027-2-29',count:1},
    ...[-1,0.5,3,'2',null].map(count=>({date:today(),count}))]){
    assert.throws(()=>reload({...s,mushroomDay}))
  }
})

test('only a confirmed start spends one round, including after an exit or reload',()=>{
  const s=newGame(),before=structuredClone(s)
  for(let n=0;n<3;n++){
    const panel=grovePanel(s,'mushrooms')
    assert.ok(has(panel,'startGrove')&&has(panel,'exit'))
    assert.ok(panel.html.includes('今天还剩 2 / 2 轮'))
  }
  assert.deepEqual(s,before)
  assert.ok(startGroveRound(s))
  const saved=reload(s)
  assert.equal(mushroomLeft(saved),1)
  assert.ok(startGroveRound(saved))
  assert.equal(mushroomLeft(saved),0)
  assert.equal(startGroveRound(saved),false)
  assert.deepEqual(saved,{...before,mushroomDay:{date:today(),count:2}})
  const exhausted=grovePanel(reload(saved),'mushrooms')
  assert.ok(!has(exhausted,'startGrove')&&has(exhausted,'exit'))
  assert.ok(exhausted.html.includes('明天再来'))
  assert.equal(exhausted.read,tomorrow)
})

test('retries use a new round at the same stage and an outdated win cannot give a free retry',()=>{
  const s=newGame()
  startGroveRound(s)
  const won=win(s)
  assert.ok(startGroveRound(s,won))
  assert.equal(mushroomLeft(s),1)
  const lost=createMushroomGame(s)
  lost.update(25)
  assert.equal(lost.status,'lost')
  assert.equal(startGroveRound(s,won),false)
  const retry=grovePanel(s,'mushroomResult',lost)
  assert.ok(has(retry,'startGrove')&&retry.html.includes('再试一次'))
  assert.ok(startGroveRound(s,lost))
  assert.equal(mushroomLeft(s),0)
  const final=createMushroomGame(s)
  final.update(25)
  assert.equal(startGroveRound(s,final),false)
  const view=grovePanel(s,'mushroomResult',final)
  assert.equal(view.read,tomorrow)
  assert.ok(!has(view,'startGrove')&&has(view,'exit'))
  assert.equal(reload(s).mushroom.level,2)
})

test('two six-stage runs cost two rounds and still award a ticket at night on the last round',()=>{
  const s=newGame()
  let previous=null
  for(let run=1;run<=2;run++){
    for(let level=1;level<=6;level++){
      assert.equal(s.mushroom.level,level)
      assert.ok(startGroveRound(s,previous))
      assert.equal(mushroomLeft(s),2-run)
      previous=win(s)
      const panel=grovePanel(s,'mushroomResult',previous)
      assert.ok(panel.html.includes('今天还剩 '+(2-run)+' / 2 轮'))
      if(level<6){
        assert.ok(has(panel,'startGrove'))
        assert.ok(panel.html.includes('下一关不扣次数')&&!panel.html.includes('明天再来'))
      }else{
        assert.equal(s.mushroom.tickets,run)
        assert.ok(has(panel,'findLeaf')&&!has(panel,'startGrove'))
        const night=grovePanel(s,'mushroomResult',previous,true)
        assert.ok(!has(night,'findLeaf')&&has(night,'exit'))
        assert.ok(night.read.includes('白天再找绿树叶，换邀请函吧！'))
        assert.equal(night.read.includes(tomorrow),run===2)
      }
    }
  }
  assert.equal(startGroveRound(s,previous),false)
  assert.equal(reload(s).mushroom.tickets,2)
  assert.equal(dailyStatus(s).games,0)
})

test('real midnight refreshes the allowance without interrupting an ongoing run, sleeping does not',t=>{
  let now=new Date(2026,11,31,23,59,59).getTime()
  t.mock.method(Date,'now',()=>now)
  const s=newGame()
  startGroveRound(s)
  startGroveRound(s)
  const previous=win(s)
  assert.ok(sleepUntilMorning(s))
  assert.equal(mushroomLeft(s),0)
  now+=1000
  assert.ok(startGroveRound(s,previous))
  assert.deepEqual(s.mushroomDay,{date:'2027-1-1',count:0})
  assert.equal(mushroomLeft(s),2)
  assert.equal(s.mushroom.level,2)
  const saved=reload(s)
  assert.ok(startGroveRound(saved))
  assert.equal(mushroomLeft(saved),1)
})

test('the daily cap does not prevent exchanging existing tickets',()=>{
  const s=newGame()
  s.mushroom.tickets=10
  startGroveRound(s)
  startGroveRound(s)
  const view=grovePanel(s,'exchange')
  assert.ok(has(view,'redeem')&&!view.html.includes('明天再来'))
  assert.ok(redeemInvitation(s))
  assert.equal(mushroomLeft(s),0)
})
