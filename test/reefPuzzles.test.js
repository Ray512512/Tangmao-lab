import test from 'node:test'
import assert from 'node:assert/strict'
import {createPuzzle,playPuzzle,puzzleHint,resetPuzzle} from '../src/reefPuzzles.js'

function solve(p,limit){
  const start=p.moves
  while(!p.solved){
    assert.ok(p.moves-start<limit,'hints must make progress')
    const {index,value}=puzzleHint(p)
    assert.ok(playPuzzle(p,index,value))
    assert.equal(p.cells[index],value)
  }
  assert.equal(puzzleHint(p),null)
  return p.moves-start
}

for(const id of [1,2,3])test('reef '+id+' ignores invalid moves, hints without playing and resets independently',()=>{
  const p=createPuzzle(id),initial=structuredClone(p)
  assert.equal(p.moves,0)
  assert.equal(p.solved,false)
  assert.ok(puzzleHint(p))
  for(const i of [-1,.5,p.cells.length,NaN,'1'])assert.equal(playPuzzle(p,i,1),false)
  assert.deepEqual(p,initial)
  solve(p,40)
  const finished=structuredClone(p)
  assert.equal(playPuzzle(p,1,1),false)
  assert.deepEqual(p,finished)
  assert.deepEqual(createPuzzle(id),initial)
  resetPuzzle(p)
  assert.deepEqual(p,initial)
})

test('the pearl board has exactly one solution with four symbols per row, column and box',()=>{
  const p=createPuzzle(1),answers=[]
  assert.equal(p.size,4)
  assert.deepEqual(p.fixed,p.cells.map(Boolean))
  const cells=p.cells.slice()
  function search(i){
    if(i===16){answers.push(cells.slice());return}
    const clue=cells[i]
    for(let symbol=1;symbol<=4;symbol++){
      if(clue&&symbol!==clue)continue
      const conflict=cells.some((v,j)=>j<i&&v===symbol&&
        (j%4===i%4 || Math.floor(j/4)===Math.floor(i/4) || (i&10)===(j&10)))
      if(!conflict){cells[i]=symbol;search(i+1)}
    }
    cells[i]=clue
  }
  search(0)
  assert.equal(answers.length,1)
  assert.equal(solve(p,16),cells.filter(v=>!v).length)
  assert.deepEqual(p.cells,answers[0])
})

test('clues cannot be erased and a misplaced shell can be corrected without restarting',()=>{
  const p=createPuzzle(1)
  for(let i=0;i<16;i++)if(p.fixed[i])assert.equal(playPuzzle(p,i,0),false)
  const hint=puzzleHint(p)
  for(const v of [-1,0,2.5,5,'3'])assert.equal(playPuzzle(p,hint.index,v),false)
  const wrong=hint.value%4+1
  assert.ok(playPuzzle(p,hint.index,wrong))
  assert.equal(playPuzzle(p,hint.index,wrong),false)
  assert.deepEqual(puzzleHint(p),hint)
  assert.ok(playPuzzle(p,hint.index,0))
  assert.equal(p.cells[hint.index],0)
  assert.equal(p.moves,2)
  solve(p,16)
})

// Flood-fill reciprocal openings independently of the rotation hints.
function checkWater({lit,cells,inlet,outlet,size,solved}){
  const wet=cells.map(()=>false)
  const queue=cells[inlet]&8?[inlet]:[]
  for(const i of queue){
    if(wet[i])continue
    wet[i]=true
    for(const [a,b,step] of [[1,4,-size],[4,1,size],[8,2,-1],[2,8,1]]){
      const j=i+step
      if(j<0||j>=cells.length||Math.abs(i%size-j%size)>1)continue
      if((cells[i]&a)&&(cells[j]&b))queue.push(j)
    }
  }
  assert.deepEqual(lit,wet)
  assert.equal(solved,wet[outlet]&&!!(cells[outlet]&2))
}

test('clockwise pipe turns show water from the inlet only, including after losing a connection',()=>{
  const p=createPuzzle(2)
  assert.equal(p.inlet%p.size,0)
  assert.equal(p.outlet%p.size,p.size-1)
  checkWater(p)
  const initial=p.cells.slice()
  for(let i=0;i<initial.length;i++){
    for(let n=0;n<4;n++){
      const before=p.cells[i]
      assert.ok(playPuzzle(p,i))
      assert.equal(p.cells[i],(before%8)*2+Math.floor(before/8))
      checkWater(p)
    }
    assert.deepEqual(p.cells,initial)
  }
  solve(p,32)
  checkWater(p)
})

test('pipe hints recover from scrambled pieces and connect both sides without moving decoys',()=>{
  let seed=174
  for(let trial=0;trial<64;trial++){
    const p=createPuzzle(2)
    for(let i=0;i<p.cells.length;i++){
      seed=(seed*16807)%2147483647
      for(let k=0;k<seed%4;k++)playPuzzle(p,i)
    }
    checkWater(p)
    const before=p.cells.slice()
    solve(p,48)
    checkWater(p)
    p.lit.forEach((wet,i)=>{if(!wet)assert.equal(p.cells[i],before[i])})
  }
})

test('all 512 crystal patterns get a shortest next tap and never toggle across a row edge',()=>{
  const p=createPuzzle(3),distance=new Map()
  const key=cells=>cells.map(Number).join('')
  function tap(cells,i){
    cells[i]=!cells[i]
    if(i>=3)cells[i-3]=!cells[i-3]
    if(i<6)cells[i+3]=!cells[i+3]
    if(i%3!==0)cells[i-1]=!cells[i-1]
    if(i%3!==2)cells[i+1]=!cells[i+1]
  }
  // Every pair of identical taps cancels, and taps commute. Trying each subset
  // once from all lit therefore covers every possible minimum-length solution.
  for(let mask=0;mask<512;mask++){
    const cells=Array(9).fill(true)
    let count=0
    for(let i=0;i<9;i++)if(mask&(1<<i)){tap(cells,i);count++}
    const id=key(cells)
    distance.set(id,Math.min(distance.get(id)??Infinity,count))
  }
  assert.equal(distance.size,512)
  const minimum=distance.get(key(p.cells))
  assert.ok(minimum>=5)
  assert.equal(solve(p,9),minimum)
  for(const [pattern,steps] of distance){
    const q=createPuzzle(3)
    q.cells=Array.from(pattern,v=>v==='1')
    q.lit=q.cells
    q.solved=steps===0
    if(q.solved){assert.equal(puzzleHint(q),null);continue}
    const {index}=puzzleHint(q)
    const expected=q.cells.slice()
    tap(expected,index)
    assert.ok(playPuzzle(q,index))
    assert.deepEqual(q.cells,expected)
    assert.deepEqual(q.lit,expected)
    assert.equal(distance.get(key(q.cells)),steps-1)
    assert.equal(q.solved,steps===1)
  }
})
