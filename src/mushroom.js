export const mushroomColors=['red','yellow','blue','purple','green']
export const mushroomLevels=[
  [60,12],[80,15],[100,18],[120,20],[150,24],[180,30]
].map(([target,count],i)=>({level:i+1,seconds:24,target,count}))

// Every bag visits each hole or color once. At a refill, skip the last
// three draws so even a constant random source cannot cover a live mushroom.
function drawFrom(values,random){
  let bag=[]
  const recent=[]
  return ()=>{
    if(!bag.length)bag=values.slice()
    const choices=bag.filter(value=>!recent.includes(value))
    const pick=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))]
    bag.splice(bag.indexOf(pick),1)
    recent.push(pick)
    if(recent.length>3)recent.shift()
    return pick
  }
}

// Only the latest session for this save may advance the stage or award a ticket.
const active=new WeakMap()
export function createMushroomGame(s,random=Math.random){
  const progress=s.mushroom
  const {level,seconds,target,count}=mushroomLevels[progress.level-1]
  const holes=Array(9).fill(null)
  const game={level,seconds,remaining:seconds,target,score:0,holes,status:'playing',ticket:0,update,hit,extend}
  active.set(s,game)
  const hole=drawFrom([...holes.keys()],random)
  const color=drawFrom(mushroomColors,random)
  // Two mushrooms start in view, then one joins per beat. Each lasts two
  // beats, including the last one, independent of taps or rendering speed.
  let deadline=seconds*1000
  const beat=n=>Math.round(n*deadline/count)
  const events=Array.from({length:count},(_,n)=>{
    const start=Math.max(0,n-1)
    return {start:beat(start),end:beat(start+2),index:hole(),mushroom:{id:n+1,color:color(),points:10}}
  })
  let elapsed=0,next=0,oldest=0

  function extend(){
    if(!playing()||deadline!==seconds*1000)return false
    // The extra five seconds also have fresh mushrooms to tap.
    const extra=Math.max(2,Math.round(count*5/seconds))
    for(let n=0;n<extra;n++){
      const start=deadline+n*5000/extra
      events.push({start,end:Math.min(deadline+5000,start+10000/extra),index:hole(),
        mushroom:{id:count+n+1,color:color(),points:10}})
    }
    game.remaining+=5
    deadline+=5000
    return true
  }
  function sync(ms){
    while(oldest<events.length&&events[oldest].end<=ms){
      holes[events[oldest++].index]=null
    }
    while(next<events.length&&events[next].start<=ms){
      const event=events[next++]
      if(event.end>ms)holes[event.index]=event.mushroom
    }
  }
  function playing(){
    return game.status==='playing'&&active.get(s)===game&&s.mushroom===progress&&progress.level===level
  }
  function finish(status){
    game.status=status
    active.delete(s)
    holes.fill(null)
    if(status==='lost')return
    if(level===mushroomLevels.length){
      progress.level=1
      progress.tickets++
      game.ticket=1
    }else progress.level++
  }
  function update(dt){
    if(!playing()||!Number.isFinite(dt)||dt<=0)return
    elapsed=Math.min(deadline,elapsed+dt*1000)
    const ms=Math.floor(elapsed+1e-7)
    game.remaining=(deadline-ms)/1000
    if(ms>=deadline)finish('lost')
    else sync(ms)
  }
  function hit(index,id){
    if(!playing()||!Number.isInteger(index)||index<0||index>=holes.length)return 0
    const mushroom=holes[index]
    if(!mushroom||id!==mushroom.id)return 0
    holes[index]=null
    game.score+=mushroom.points
    if(game.score>=target)finish('won')
    return mushroom.points
  }
  sync(0)
  return game
}
