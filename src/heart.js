const interval=5*60*1000, duration=15*1000

// One timer for the current play session. A long activity can defer the
// reminder until the next quiet moment without queuing more than one.
export function makeHeartCue(start){
  let next=start+interval,until=-Infinity,paused=null
  return {
    visible(now,idle){
      if(!idle||paused!==null)return false
      if(now>=next){
        until=now+duration
        next=now+interval
      }
      return now<until
    },
    dismiss(){until=-Infinity},
    pause(now){
      if(paused===null)paused=now
    },
    resume(now){
      if(paused===null)return
      next+=now-paused
      until+=now-paused
      paused=null
    }
  }
}
