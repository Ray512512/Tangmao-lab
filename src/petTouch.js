// Resolve one gesture once, even on tablets that never synthesize dblclick.
// A moving pet can step out from under the second tap, so allow a little drift.
export function petTouch(single,double,delay=380){
  let first=null,timer
  function cancel(){
    clearTimeout(timer)
    first=null
  }
  function finish(){
    const tap=first
    cancel()
    if(tap)single(tap)
  }
  function press(tap){
    if(first&&first.id===tap.id&&first.place===tap.place){
      cancel()
      double(tap)
      return
    }
    finish()
    first=tap
    timer=setTimeout(finish,delay)
  }
  function nearby(x,y,place){
    if(!first||first.place!==place||!(Math.hypot(x-first.x,y-first.y)<=34))return false
    press({...first,x,y})
    return true
  }
  return {press,nearby,cancel}
}
