const phaseMs=90*60*1000
// Sleeping only shifts the island's light cycle. The calendar and timers
// keep using real local time, including while the game is closed.
export function islandTime(now=Date.now(),morningAt=0){
  const date=new Date(now)
  const start=morningAt||date.setHours(0,0,0,0)
  const phase=Math.floor((now-start)/phaseMs)
  const next=new Date(start+(phase+1)*phaseMs)
  const pad=n=>String(n).padStart(2,'0')
  return {night:phase%2!==0,changeAt:pad(next.getHours())+':'+pad(next.getMinutes())}
}
export function sleepUntilMorning(s,now=Date.now()){
  if(!islandTime(now,s.morningAt).night)return false
  s.morningAt=now
  return true
}
const asleep={
  store:'商店已经休息啦，天亮再来吧！',
  elf:'绿树叶已经休息啦，天亮再来吧！',
  library:'绿树叶家已经休息啦，天亮再来吧！',
  captain:'海盗爷爷已经休息啦，天亮再来吧！',
  mermaid:'美人鱼已经休息啦，天亮再来吧！'
}
export function closedForNight(id,night){
  return night&&Object.hasOwn(asleep,id)?asleep[id]:''
}

const signals={
  lighthouse:'传说这个灯塔联络着外星人哦。',
  scarecrow:'啊，我才不是什么外星人！'
}

// Both clues work independently. A tap elsewhere breaks the sequence.
export function makeNightSignal(){
  let last='',at=0,count=0
  return (id,night,now=performance.now())=>{
    if(!night||!Object.hasOwn(signals,id)){
      last='';count=0
      return ''
    }
    count=last===id&&now-at<=900?count+1:1
    last=id;at=now
    if(count<3)return ''
    count=0
    return signals[id]
  }
}
