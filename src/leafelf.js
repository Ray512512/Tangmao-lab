import * as T from 'three'
import {batch,group,mesh,ball,cyl} from './shapes.js'

const sides=[-1,1]
const skin=0xffc08a, cream=0xfff6d6, gold=0xffbe25, chestnut=0x92462a
const fern=0x177b52, moss=0x32ad54, apple=0x75cb38, bud=0xb1e742, pine=0x115243
const ink=0x261521

// Rounded silhouettes, with extra taper at the tips of leaves and ears.
function turned(g,c,x,y,z,profile,depth=1){
  const shape=profile.map(([r,h])=>new T.Vector2(r,h))
  return mesh(g,new T.LatheGeometry(shape,14).scale(1,1,depth),c,x,y,z)
}
function seam(g,c,points,r){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  mesh(g,new T.TubeGeometry(path,10,r,6),c)
}
function leaf(g,c,x,y,z,length,width,lean,tilt){
  const part=group(g,x,y,z)
  part.rotation.set(tilt,0,lean,'ZXY')
  turned(part,c,0,0,0,[[0,0],[width*.67,.12*length],[width,.37*length],
    [.88*width,.58*length],[.59*width,.778*length],[0,length]],.395)
  seam(part,0xd4f56b,[[0,0,0],[0,.36*length,.39*width],[0,.77*length,.23*width]],.008)
}
function acorn(g,x,y,z,s){
  const a=group(g,x,y,z)
  a.scale.setScalar(s)
  a.rotation.z=-.32
  turned(a,0xff9c29,0,0,0,[[0,-1],[.54,-.76],[.76,-.39],[.78,.3],[0,.48]],.78)
  ball(a,chestnut,0,.39,0,.87,.504,.69)
  ball(a,0xc07539,0,.902,0,.116,.258,.124)
  ball(a,cream,-.333,-.092,.552,.118,.221,.07).rotation.z=-.173
}

function haircut(head){
  ball(head,fern,0,-.027,-.103,.47,.364,.369,20)
  // The bottom row of short curls continues round the back of his head.
  for(let i=-4;i<=4;i++){
    const a=i*.377
    const lock=group(head,-.408*Math.sin(a),.04,-.113-.324*Math.cos(a))
    lock.rotation.set(.23,a,.12,'YXZ')
    ball(lock,i%2?0x208c4a:fern,0,-.043,-.02,.138,.267,.107,13)
    ball(lock,i%2?moss:0x279d47,0,.128,-.078,.149,.23,.082,13)
  }
  ball(head,moss,0,.136,-.064,.505,.403,.458,24)
  for(const s of sides){
    ball(head,0x25974f,s*.406,.074,.159,.092,.191,.107,13).rotation.z=s*.34
    ball(head,0x39aa45,s*.401,.208,.138,.118,.183,.125,13).rotation.set(-.1,s*.52,s*.482)
    ball(head,0x55bb35,s*.319,.244,.247,.128,.188,.11,15).rotation.set(-.28,s*.56,s*.593)
  }
  // Soft side-swept fringe and a glint on the longest lock.
  ball(head,apple,-.151,.279,.288,.236,.145,.113,16).rotation.set(-.39,-.312,.479)
  ball(head,0x6cc337,.143,.256,.307,.19,.129,.107,16).rotation.set(-.477,.331,-.636)
  ball(head,0x8ad03e,-.058,.255,.348,.208,.098,.096,16).rotation.set(-.297,-.106,.716)
  ball(head,0xd2f36a,-.102,.307,.423,.054,.019,.013).rotation.z=.66
  ball(head,0xd2f36a,-.165,.266,.423,.016)
  acorn(head,.351,.208,.354,.086)
}

function faceModel(){
  const head=group(), eyes=group(), smile=group(), sprout=group()
  ball(head,skin,0,-.011,.029,.466,.408,.399,25)
  haircut(head)
  for(const s of sides){
    const ear=group(head,s*.403,-.135,.05)
    ear.rotation.z=-s*1.044
    turned(ear,skin,0,0,0,[[0,-.064],[.084,-.033],[.126,.07],[.11,.166],[.061,.261],[0,.356]],.62)
    turned(ear,0xf07c5c,0,.045,.057,[[0,0],[.066,.045],[.034,.154],[0,.229]],.31)
    ball(head,gold,s*.509,-.165,.104,.035)
    // Soft cheeks, three small freckles and curved brows.
    const cheek=group(head,s*.293,-.142,.311)
    cheek.rotation.set(.239,s*.619,0)
    ball(cheek,0xff8264,0,0,0,.082,.046,.017)
    for(const x of [-1,0,1])ball(cheek,0xffce90,x*.038,.007+Math.abs(x)*.011,.016,.01)
    ball(head,pine,s*.169,.081,.387,.066,.016,.015).rotation.set(0,s*.32,-s*.264)
    const eye=group(eyes,s*.169,0,0)
    eye.rotation.set(.095,s*.312,0)
    ball(eye,cream,0,-.007,-.008,.081,.103,.033,15)
    ball(eye,ink,0,0,0,.074,.095,.035,15)
    ball(eye,0x217557,0,-.018,.008,.061,.072,.03,14)
    ball(eye,0x1c1623,0,.009,.016,.056,.071,.024,13)
    ball(eye,0xffffff,-.019,.037,.04,.022,.025,.008)
    ball(eye,0xc1ffd1,.025,-.033,.037,.012,.012,.006)
    seam(smile,ink,[[s*.109,-.075,.431],[s*.168,-.029,.414],[s*.231,-.075,.386]],.016)
  }
  ball(head,0xe98857,0,-.129,.411,.031,.024,.024)
  seam(head,0x933631,[[-.066,-.181,.393],[0,-.208,.386],[.066,-.181,.393]],.013)
  ball(smile,0x8e2929,0,-.207,.396,.071,.057,.019).rotation.x=.397
  ball(smile,0xff805c,0,-.229,.399,.044,.023,.012).rotation.x=.397
  seam(sprout,fern,[[0,0,0],[.021,.113,.012],[-.027,.213,.024]],.023)
  leaf(sprout,bud,0,.156,.021,.293,.093,.955,.17)
  leaf(sprout,apple,.012,.137,.013,.26,.104,-1.28,.23)
  const model=batch(head),open=batch(eyes),happy=batch(smile),tuft=batch(sprout)
  open.position.set(0,-.049,.399)
  tuft.position.set(0,.452,-.021)
  model.add(open,happy,tuft)
  return {model,open,happy,tuft}
}

function tunic(){
  const b=group()
  turned(b,moss,0,0,0,[[0,-.01],[.247,.001],[.251,.051],[.211,.17],[.221,.327],[.19,.386],[0,.444]],.868)
  cyl(b,fern,0,.043,0,.251,.255,.054,19).scale.z=.866
  ball(b,skin,0,.448,0,.132,.123,.116)
  // A scarf, an acorn clasp and a tiny field bag.
  for(const s of sides){
    ball(b,gold,s*.098,.368,.108,.135,.062,.091).rotation.z=s*.383
    ball(b,apple,s*.153,.289,.133,.053,.088,.042).rotation.z=-s*.302
  }
  acorn(b,0,.302,.208,.07)
  seam(b,chestnut,[[-.171,.371,.126],[-.12,.286,.177],[.037,.17,.202],[.203,.065,.11]],.026)
  ball(b,chestnut,.199,.091,.097,.128,.119,.101)
  ball(b,0xe48230,.213,.097,.128,.126,.115,.091)
  ball(b,0xfca440,.209,.138,.153,.125,.075,.087)
  ball(b,cream,.219,.109,.238,.025)
  leaf(b,apple,-.046,.369,-.14,.302,.115,2.64,-.461)
  leaf(b,fern,.012,.391,-.153,.351,.135,-2.737,-.44)
  return batch(b)
}

function leg(){
  const g=group()
  ball(g,skin,0,-.181,0,.08,.19,.076)
  ball(g,pine,0,-.041,0,.11,.131,.114)
  cyl(g,cream,0,-.236,0,.091,.089,.097,14)
  ball(g,0x743e2b,0,-.383,.038,.119,.066,.162,13)
  ball(g,chestnut,0,-.344,.035,.12,.081,.153,13)
  ball(g,0xd87e32,0,-.332,.096,.114,.066,.101,13)
  cyl(g,0xb3662e,0,-.285,0,.116,.11,.077,14)
  ball(g,gold,0,-.287,.109,.036,.027,.023)
  return batch(g)
}

function arm(s){
  const a=group(), f=group()
  ball(a,skin,0,-.124,0,.068,.133,.069)
  ball(a,fern,0,-.071,0,.106,.114,.109)
  cyl(a,apple,0,-.125,0,.099,.092,.047,15)
  ball(f,skin,0,-.054,0,.068,.12,.071)
  ball(f,skin,0,-.159,0,.094,.113,.083)
  ball(f,skin,-s*.068,-.148,.031,.045,.056,.041)
  const upper=batch(a), lower=batch(f)
  lower.position.y=-.199
  upper.add(lower)
  return {upper,lower}
}

export function createElf(){
  const root=group(),body=tunic()
  const {model:head,open,happy,tuft}=faceModel()
  const legs=sides.map(leg),arms=sides.map(arm)
  root.add(body)
  root.scale.setScalar(.954)
  body.add(head)
  for(let i=0;i<2;i++){
    legs[i].position.set(sides[i]*.121,0,0)
    arms[i].upper.position.set(sides[i]*.212,.329,0)
    body.add(legs[i],arms[i].upper)
  }
  const aim=new T.Euler(),wave=new T.Quaternion()
  root.userData.update=(t,walking=false,greeting=0)=>{
    const {sin,cos}=Math,{smoothstep,lerp}=T.MathUtils
    const raise=smoothstep(greeting,0,.225)*(1-smoothstep(greeting,.78,1))
    const swish=sin((greeting-.18)*Math.PI*10)
    const stride=walking?sin(t*10.7)*(1-raise):0
    const bounce=raise*Math.max(0,cos((greeting-.24)*Math.PI*6))
    body.position.y=.449+.044*Math.abs(stride)+.103*bounce
    body.rotation.set(0,.118*stride,.027*stride+.043*raise)
    head.position.y=.851+.014*sin(t*3.16)
    head.rotation.set(-.402+.022*cos(t*3.16)-bounce*.08,.077*sin(t*1.72)-.062*stride,.045*sin(t*1.57)+raise*(.138+.028*swish))
    tuft.rotation.z=.101*sin(t*3.16)+.147*stride+.226*raise*swish
    tuft.rotation.x=.12*cos(t*4.1)-bounce*.266
    const smile=greeting>.151&&greeting<.802
    happy.visible=smile
    open.visible=!smile
    open.scale.y=1-.953*Math.max(0,1-Math.abs(t%3.81-2.73)*10)
    for(let i=0;i<2;i++){
      const s=sides[i],{upper,lower}=arms[i]
      legs[i].rotation.x=s*stride*.61
      const swing=-.13-s*stride*.69,z=s*(.366+.038*cos(t*3.16))
      upper.rotation.set(swing,0,z)
      lower.quaternion.identity()
      if(s<0)upper.rotation.z-=raise*.37
      else if(raise){
        upper.rotation.set(lerp(swing,-2.243,raise),0,lerp(z,1.121,raise))
        // Aim the forearm relative to the body while the shoulder lifts.
        wave.copy(upper.quaternion).invert()
        lower.quaternion.setFromEuler(aim.set(-3.016,0,.751+.476*swish))
        wave.multiply(lower.quaternion)
        lower.quaternion.identity().slerp(wave,raise)
      }
    }
  }
  root.userData.update(0)
  return root
}
