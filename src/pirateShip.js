import * as T from 'three'
import {group,mesh,ball,box,cyl,stick,batch,TAU} from './shapes.js'
import {captainSite} from './terrain.js'

export {captainSite}
export const shipSite=[-23.45,5.3]
export const shipDeck=1.10
const {sin,cos,PI}=Math
const sides=[-1,1]
const milk=0xfff6db,snow=0xfffdf3,silver=0xdadcd6,cheek=0xff826c,skin=0xffba83
const dark=0x271c32,navy=0x183450,indigo=0x295083,turquoise=0x16bda8,sea=0x117d83
const red=0xca293a,scarlet=0xff4b42,orange=0xff812e,gold=0xffc333,brass=0xd47b20,lemon=0xffe56d
const wood=0xa8582e,walnut=0x763d26,umber=0x492328,oak=0xd27a3b,honey=0xf2ad57,rope=0xffdfa2
const bead=(g,c,x,y,z,r,h=r,d=r,n=8)=>ball(g,c,x,y,z,r,h,d,n)
function cord(g,c,pts,r=.02,n=10){
  const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
  return mesh(g,new T.TubeGeometry(path,n,r,6),c)
}
function hoop(g,c,x,y,z,r,tube,flat=false){
  const o=mesh(g,new T.TorusGeometry(r,tube,6,20),c,x,y,z)
  if(flat)o.rotation.x=PI/2
  return o
}
function medal(g,c,x,y,z,r,d=.032){
  const o=cyl(g,c,x,y,z,r,r,d,20)
  o.rotation.x=PI/2
  return o
}
function paw(parent,x,y,z,s,c){
  const g=group(parent,x,y,z)
  g.scale.setScalar(s)
  bead(g,c,0,-.315,0,.607,.451,.11,11)
  for(const sign of sides){
    bead(g,c,.658*sign,.148,0,.205,.295,.084).rotation.z=-.48*sign
    bead(g,c,.265*sign,.545,0,.221,.305,.083).rotation.z=-.168*sign
  }
}
function bicorne(head){
  const g=group(head,0,.231,-.027)
  g.rotation.z=-.04
  ball(g,navy,0,.056,-.046,.666,.457,.59,18)
  ball(g,red,0,-.023,.061,.641,.105,.557,17)
  const hat=new T.Shape()
  hat.moveTo(-.547,.023)
  hat.bezierCurveTo(-.701,.045,-.907,.179,-.908,.347)
  hat.bezierCurveTo(-.895,.437,-.76,.303,-.607,.333)
  hat.bezierCurveTo(-.438,.369,-.372,.689,0,.689)
  hat.bezierCurveTo(.372,.689,.438,.369,.607,.333)
  hat.bezierCurveTo(.76,.303,.895,.437,.908,.347)
  hat.bezierCurveTo(.907,.179,.701,.045,.547,.023)
  hat.quadraticCurveTo(0,.115,-.547,.023)
  const relief=(c,z,k,b)=>{
    const geo=new T.ExtrudeGeometry(hat,{depth:.051,bevelSegments:2,bevelThickness:b,bevelSize:b,curveSegments:7})
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-.215*(k*p.getX(i))**2)
    geo.computeVertexNormals()
    const o=mesh(g,geo,c,0,.31*(1-k),z)
    o.scale.set(k,k,1)
  }
  relief(brass,.438,1.018,.044)
  relief(gold,.479,1,.037)
  relief(navy,.547,.912,.018)
  medal(g,brass,0,.37,.612,.252)
  medal(g,red,0,.37,.63,.221)
  hoop(g,lemon,0,.37,.657,.226,.014)
  paw(g,0,.374,.66,.206,milk)
  for(const s of sides){
    bead(g,gold,s*.515,.201,.559,.044,.044,.039)
    bead(g,gold,s*.649,.215,.526,.032)
  }
  const plume=group(g,.526,.236,.163)
  plume.rotation.z=-.691
  ball(plume,turquoise,0,.297,.01,.142,.381,.065,13)
  ball(plume,0x77ebbf,-.053,.346,.053,.066,.28,.026,11)
  cord(plume,0xd3ffbc,[[0,-.036,.048],[-.011,.31,.076],[0,.642,.026]],.014)
  bead(plume,gold,.014,.017,.081,.086)
}
function grandfather(){
  const head=group(),eyes=group()
  // Soft silvery curls behind the cheeks, and a thick white moustache.
  ball(head,silver,0,-.018,-.071,.629,.561,.518,19)
  ball(head,skin,0,.009,.047,.603,.516,.502,22)
  ball(head,milk,0,-.31,.254,.513,.307,.313,16)
  for(let j=-3;j<=3;j++){
    const x=j*.128,y=-.436+.014*j*j,z=.368-.012*j*j
    bead(head,j%2?milk:snow,x,y,z,.158,.198,.147,11)
  }
  for(const s of sides){
    ball(head,skin,s*.59,-.068,.073,.121,.16,.128,11)
    bead(head,cheek,s*.628,-.078,.164,.063,.094,.026)
    hoop(head,gold,s*.631,-.207,.169,.074,.023)
    for(let i=0;i<3;i++)bead(head,milk,s*(.531-.042*i),.057-.119*i,.184,.106,.123,.123,10)
    bead(head,cheek,.356*s,-.134,.427,.094,.061,.034,10).rotation.y=s*.61
    const eye=group(eyes,.221*s,0,.51)
    eye.rotation.y=s*.29
    bead(eye,milk,0,0,-.018,.089,.117,.055,13)
    bead(eye,dark,0,0,.006,.076,.1,.049,14)
    bead(eye,wood,0,-.04,.03,.047,.048,.017,11)
    bead(eye,snow,-.023,.033,.053,.022,.029,.013)
    bead(eye,rope,.021,-.047,.045,.015)
    bead(head,snow,s*.218,.119,.495,.121,.045,.038,11).rotation.set(0,s*.37,-s*.224)
    bead(head,snow,s*.174,-.221,.545,.237,.097,.081,15).rotation.z=-s*.273
    bead(head,snow,s*.34,-.215,.499,.116,.059,.065,10).rotation.z=s*.467
  }
  ball(head,0xf5885b,0,-.132,.558,.134,.111,.113,14)
  bead(head,0xffd595,-.036,-.102,.661,.029,.012,.008)
  bead(head,0x722937,0,-.3,.547,.125,.105,.041,12)
  bead(head,0xff7167,0,-.349,.58,.078,.039,.018)
  bicorne(head)
  const face=batch(head),blink=batch(eyes)
  blink.position.y=-.009
  face.add(blink)
  return {face,blink}
}

function captain(scene){
  const person=group(scene,captainSite[0],.113,captainSite[1])
  person.rotation.y=-.157
  const body=group()
  for(const s of sides){
    const boot=group(body,.179*s,0,0)
    boot.rotation.y=s*.163
    ball(boot,umber,0,.069,.045,.156,.075,.225,12)
    ball(boot,walnut,0,.121,.059,.155,.108,.206,12)
    cyl(boot,wood,0,.206,0,.164,.143,.126,12)
    cyl(boot,brass,0,.247,0,.164,.167,.034,12)
    box(boot,gold,0,.193,.161,.088,.067,.033,.014)
    ball(boot,navy,0,.331,0,.149,.171,.162,12)
  }
  cyl(body,indigo,0,.689,0,.368,.412,.646,18).scale.z=.84
  cyl(body,red,0,.426,0,.431,.427,.085,18).scale.z=.84
  cyl(body,lemon,0,.375,0,.429,.424,.036,18).scale.z=.84
  cyl(body,umber,0,.549,0,.418,.429,.106,18).scale.z=.845
  box(body,gold,0,.541,.363,.195,.129,.046,.019)
  box(body,walnut,0,.54,.391,.113,.063,.026,.01)
  for(const s of sides){
    box(body,red,s*.113,.798,.292,.107,.341,.051,.022).rotation.z=-.305*s
    for(const y of [.679,.813,.945])bead(body,gold,s*.226,y,.271,.032)
    ball(body,brass,s*.367,.961,.014,.197,.079,.186,11)
    for(let j=-1;j<=1;j++)bead(body,lemon,s*.476,.912,.092*j,.046,.072,.048)
  }
  ball(body,indigo,.467,.766,.039,.149,.229,.15,12).rotation.z=.394
  cyl(body,gold,.515,.663,.1,.147,.141,.069,11)
  ball(body,skin,.499,.634,.226,.134,.131,.146,12)
  // A rolled-up chart tied with coral ribbon.
  const roll=group(body,.512,.66,.315)
  roll.rotation.z=.646
  cyl(roll,rope,0,0,0,.089,.089,.586,14)
  cyl(roll,walnut,0,.295,0,.064,.064,.012,12)
  cyl(roll,scarlet,0,0,0,.096,.096,.096,14)
  bead(roll,gold,0,0,.096,.049)
  const arm=group()
  ball(arm,indigo,-.096,.006,0,.231,.141,.149,12)
  const cuff=group(arm,-.28,.036,.015)
  cuff.rotation.z=1.082
  cyl(cuff,red,0,0,0,.151,.151,.102,12)
  cyl(cuff,gold,0,.059,0,.158,.148,.039,12)
  ball(arm,skin,-.463,.149,.039,.148,.162,.131,12)
  bead(arm,skin,-.369,.219,.11,.069,.076,.064)
  const {face,blink}=grandfather(),wave=batch(arm)
  person.add(batch(body),face,wave)
  face.position.y=1.429
  wave.position.set(-.426,.864,.092)
  return (t,night)=>{
    person.visible=!night
    if(night)return
    const greeting=Math.max(0,sin(t*1.457))**2
    face.rotation.set(-.474+.037*cos(t*1.7),.056*sin(t*1.65),.056*sin(t*2.03))
    face.position.y=1.429+.017*cos(t*2.04)
    blink.scale.y=1-.94*Math.max(0,cos(2.25*t))**148
    wave.rotation.z=.671-greeting*(1.166+.294*sin(t*13))+.07*cos(t*2.783)
  }
}

// A small parametric surface shared by the planking, sails and bunting.
function panel(g,c,w,h,sample,back=false){
  const points=[],faces=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const n=points.length/3
    points.push(...sample(i/w,j/h))
    if(i<w&&j<h)faces.push(n,n+1,n+w+1,n+w+1,n+1,n+w+2)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(back?faces.reverse():faces)
  geo.computeVertexNormals()
  return mesh(g,geo,c)
}
function hull(g){
  // Each strake follows the sweep of the bow and the raised quarterdeck.
  const point=(a,[y,scale,rise])=>{
    const x=cos(a),z=sin(a)
    return [x*2.64*scale,y+rise*x**4,z*1.16*scale*(1+x*.09)]
  }
  const courses=[
    [umber,-.29,.69,0],[walnut,.038,.85,.03],[wood,.15,.9,.06],[scarlet,.32,.94,.095],
    [brass,.33,.962,.095],[gold,.406,.966,.111],[navy,.407,.956,.111],
    [indigo,.862,1,.247],[brass,.892,1.023,.26],[gold,.966,1.023,.271],
    [walnut,.969,1,.271],[wood,1.087,1,.304],[brass,1.095,1.019,.305],
    [gold,1.162,1.019,.326],[lemon,1.191,1,.337],[honey,1.191,.944,.337],
    [walnut,shipDeck-.01,.932,0]
  ]
  for(let i=1;i<courses.length;i++){
    const [c,...lo]=courses[i-1],hi=courses[i].slice(1)
    panel(g,c,40,1,(u,v)=>point(u*TAU,v?hi:lo),true)
  }
  const deck=new T.Shape()
  for(let i=0;i<=40;i++){
    const [x,,z]=point(i*TAU/40,[0,.977,0])
    if(i===0)deck.moveTo(x,z)
    else deck.lineTo(x,z)
  }
  mesh(g,new T.ShapeGeometry(deck),honey,0,shipDeck,0).rotation.x=-PI/2
  for(let j=-7;j<=7;j++){
    const x=j*.284,u=x/2.64,d=(1-u**2)**.5*2.14*(1+u*.09)
    box(g,oak,x,shipDeck,.0,.017,.012,d)
  }
  for(const sign of sides){
    for(const p of [-.63,-.271,.22,.599]){
      const q=Math.sqrt(1-p*p)
      const port=group(g,p*2.59,.637+.19*p**4,sign*q*1.142*(1+p*.09))
      port.rotation.set(-.103*sign,(sign<0?PI:0)+sign*p*.485,0,'YXZ')
      medal(port,umber,0,0,0,.215,.088)
      medal(port,0x0b414d,0,0,.057,.173)
      medal(port,0x19bfcb,0,-.024,.077,.136)
      hoop(port,gold,0,0,.077,.179,.037)
      bead(port,0x99ffea,-.051,.044,.098,.042,.068,.012).rotation.z=-.648
    }
    const life=group(g,1.154,1.012,1.082*sign)
    life.rotation.set(-.17*sign,.148*sign,0)
    hoop(life,scarlet,0,0,0,.192,.058)
    for(let i=0;i<4;i++){
      const ring=mesh(life,new T.TorusGeometry(.192,.066,6,4,.641),milk)
      ring.rotation.z=i*PI/2+.32
    }
    cord(g,rope,[[-2.73,1.516,0],[-2.08,1.09,.81*sign],[-1.34,1.32,.941*sign]],.023)
    for(const x of [-1.35,1.25]){
      cyl(g,wood,x,1.207,sign*(x>0?1.005:.904),.061,.07,.337,8)
      bead(g,gold,x,1.392,sign*(x>0?1.005:.904),.081)
    }
  }
  // A duck guides the ship from its perch above the bowsprit.
  stick(g,oak,[-1.98,1.255,0],[-3.057,1.666,0],.106,.067)
  bead(g,gold,-3.052,1.662,0,.104)
  const duck=group(g,-2.57,1.641,.023)
  duck.rotation.y=-.868
  ball(duck,gold,0,.051,0,.245,.201,.317,13)
  ball(duck,lemon,0,.296,.152,.23,.234,.217,14)
  ball(duck,orange,0,.253,.353,.142,.054,.125,11)
  for(const s of sides){
    bead(duck,dark,.123*s,.324,.33,.035,.048,.036)
    bead(duck,milk,.195*s,.105,-.039,.091,.053,.189).rotation.x=.47
  }
  cyl(duck,red,0,.526,.137,.104,.123,.091)
  bead(duck,scarlet,0,.572,.137,.143,.069,.138)
  bead(duck,gold,0,.651,.121,.033)
}
function cabin(g){
  const home=group(g,1.8,shipDeck,-.026)
  box(home,walnut,0,.518,0,1.179,1.016,1.396,.086)
  for(let i=0;i<6;i++)box(home,i%2?oak:wood,0,.103+i*.164,0,1.194,.151,1.4)
  for(const sign of sides){
    for(const x of [-.546,.546]){
      box(home,walnut,x,.538,.672*sign,.123,1.056,.115,.026)
      box(home,brass,x,.957,.68*sign,.141,.122,.124)
    }
    const end=group(home,.603*sign,.482,0)
    end.rotation.y=sign*PI/2
    box(end,umber,0,0,0,.552,.945,.061,.03)
    box(end,sea,0,0,.033,.483,.865,.053,.03)
    medal(end,navy,0,.15,.069,.141)
    hoop(end,gold,0,.15,.088,.139,.021)
    bead(end,gold,.164,-.129,.079,.038)
    for(const x of [-.222,.222]){
      const window=group(home,x,.589,.704*sign)
      if(sign<0)window.rotation.y=PI
      box(window,umber,0,0,0,.428,.562,.091,.042)
      box(window,lemon,0,.002,.049,.361,.485,.042,.021)
      box(window,orange,0,-.164,.069,.362,.144,.013)
      box(window,walnut,0,0,.086,.036,.492,.034)
      box(window,walnut,0,.027,.086,.355,.043,.033)
    }
  }
  box(home,gold,0,.271,0,1.235,.068,1.53,.029)
  box(home,brass,0,1.042,0,1.356,.114,1.664,.049)
  box(home,sea,0,1.131,0,1.428,.162,1.718,.068)
  for(let j=-4;j<=4;j++){
    const angle=j*.294
    box(home,j%2?turquoise:0x24cfb8,0,1.048+.369*cos(angle),.854*sin(angle),1.39,.125,.293,.048).rotation.x=Math.atan(.44*Math.tan(angle))
  }
  box(home,lemon,0,1.493,0,1.419,.096,.134,.036)
}
function rigging(g){
  const x=-.136,z=-.58
  cyl(g,walnut,x,2.964,z,.067,.119,3.746,12)
  for(const y of [1.18,2.17,4.335,4.71])cyl(g,gold,x,y,z,.126,.134,.088,12)
  for(const y of [2.33,4.224]){
    const r=y>3?1.414:1.251
    stick(g,wood,[x-r,y,z],[x+r,y,z],.066,.066)
    for(const s of sides)bead(g,gold,x+s*r,y,z,.094)
  }
  // Square topsail. The seams and red borders share the curved cloth surface.
  const sail=(u,v)=>{
    const k=2*u-1,w=sin(PI*v)
    return [x+k*(1.146+.179*v-.135*w),2.36+1.839*v-(.235-.211*v)*(1-k*k),z+.43*w+.11*(1-k*k)+.024]
  }
  const seam=[0,.063,.082,.917,.936,1]
  for(let i=0;i<5;i++){
    const c=[scarlet,gold,milk,gold,scarlet][i]
    const cloth=(u,v)=>sail(seam[i]+u*(seam[i+1]-seam[i]),v)
    panel(g,c,i===2?12:2,10,cloth)
    panel(g,c,i===2?12:2,10,cloth,true)
  }
  for(const u of [.024,.291,.684,.976]){
    const [a,b,d]=sail(u,1)
    stick(g,rope,[a,b-.071,d+.052],[a,b+.065,z-.021],.034)
  }
  const crest=group(g,x,3.208,.025)
  medal(crest,gold,0,0,0,.599)
  medal(crest,navy,0,0,.021,.548)
  hoop(crest,brass,0,0,.008,.592,.019)
  paw(crest,0,.002,.049,.471,lemon)
  // Triangular fore sail with candy stripes.
  const jib=(u,v)=>{
    const w=sin(PI*v)
    return [-2.841+u*1.358+v*(1.396-u*1.316)+.095*w,1.666+u*.192*(1-v)+v*2.477-.119*sin(PI*u)*(1-v),-.118-.392*v+.185*w+.11*sin(PI*u)*(1-v)]
  }
  for(let i=0;i<7;i++){
    const cloth=(u,v)=>jib(u,(i+v)/7)
    for(const back of [false,true])panel(g,i%2?milk:scarlet,6,2,cloth,back)
  }
  cord(g,rope,[[-2.957,1.634,-.005],[-2.227,2.935,-.262],[-1.53,4.21,z]],.021)
  cord(g,rope,[[-1.512,1.102,.14],[-1.483,1.858,-.11],[-1.45,3.008,-.204],[-1.445,4.199,z]],.016)
  // Lookout basket, yard and the crew's string of signal flags.
  cyl(g,wood,x,4.441,z,.269,.167,.257,11)
  cyl(g,gold,x,4.566,z,.288,.284,.059,11)
  cyl(g,oak,x,4.73,z,.042,.059,.566)
  bead(g,gold,x,5.019,z,.089)
  const rear=[2.172,3.039,-.29],high=[1.25,4.213,z]
  stick(g,walnut,[rear[0],2.36,rear[2]],rear,.065,.046)
  bead(g,gold,...rear,.089)
  const line=u=>high.map((n,i)=>n+(rear[i]-n)*u-(i===1?.254*sin(PI*u):0))
  cord(g,rope,[high,line(.5),rear],.018)
  for(let i=0;i<4;i++){
    const u=.066+i*.217
    for(const back of [false,true]){
      panel(g,[scarlet,turquoise,lemon,scarlet][i],1,1,(a,b)=>{
        const [x,y,z]=line(u+.193*(a*(1-b)+.5*b))
        return [x,y-.329*b,z+.064*b]
      },back)
    }
  }
}
// Set each pennant on its own pivot so the cloth catches the wind.
function pennant(ship,x,y,z,c,k){
  const cloth=group()
  const wave=(u,v)=>[u*(1.067-.241*(1-Math.abs(v*2-1))*u**4),v*.498-.054*u+.036*sin(5*u),.08*sin(TAU*u)]
  for(const back of [false,true])panel(cloth,c,10,2,wave,back)
  paw(cloth,.334,.246,.101,.236,milk)
  const flag=batch(cloth)
  flag.position.set(x,y,z)
  flag.scale.setScalar(k)
  ship.add(flag)
  return flag
}

export function buildPirateShip(scene){
  const greet=captain(scene),ship=group(scene),fixed=group()
  hull(fixed)
  cabin(fixed)
  rigging(fixed)
  ship.add(batch(fixed))
  const top=pennant(ship,-.136,4.523,-.58,navy,1.1)
  const rear=pennant(ship,2.17,2.712,-.29,scarlet,.636)
  // The origin is on the waterline. Riding characters stand at local y=shipDeck.
  function animate(t,fishing=false,night=false){
    greet(t,night)
    ship.visible=!fishing
    ship.position.set(shipSite[0],-.31+.048*sin(t*1.85),shipSite[1]+.032*sin(t*.81))
    ship.rotation.set(.027*sin(t*1.31),.14+.017*sin(t*.86),.023*cos(t*1.48),'YXZ')
    top.rotation.set(.163*sin(t*4.98),-.17+.212*sin(t*3.42),.053*sin(t*3.614))
    rear.rotation.set(.174*cos(t*5.1),-.19+.172*sin(t*3.42),.066*cos(t*3.61))
  }
  animate.ship=ship
  animate(0)
  return animate
}
