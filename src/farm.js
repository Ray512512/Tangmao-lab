import * as T from 'three'
import {makeCrop} from './island.js'
import {group,ball,cyl,box,stick,mesh,batch,randomSequence,TAU} from './shapes.js'

const pale=0xffedb8, cream=0xfff8de, oak=0xa9582d, wood=0xce7a3d, honey=0xfcb85e
const teal=0x20b3aa, darkTeal=0x157e81, red=0xf5523b, lemon=0xffcf2a
const sides=[-1,1]
const beds=[12,14,16]
export const scarecrowSite=[15.69,-10.04]

function ring(parent,x,y,z,color,radius,r,n=18){
  return mesh(parent,new T.TorusGeometry(radius,r,6,n),color,x,y,z)
}

function mill(root){
  const tower=group(root,10.7,0,-10.5)
  tower.rotation.y=.155
  cyl(tower,0xfbe3ae,0,1.597,0,.842,1.12,3.19,24)
  cyl(tower,oak,0,.132,0,1.144,1.173,.264,24)
  for(let j=0;j<16;j++){
    const a=TAU*j/16
    box(tower,j%2?wood:0xe4904e,1.109*Math.sin(a),.15,1.109*Math.cos(a),.443,.259,.176,.035).rotation.y=a
  }
  for(const h of [.35,1.744,2.812]){
    const r=1.156-.087*h
    cyl(tower,h===1.744?wood:pale,0,h,0,r,r+.012,.098,24)
  }
  // Arched little plank door and portholes inset into the tapered tower.
  const door=group(tower,0,0,1.076)
  door.rotation.x=-.091
  for(const [z,r,c] of [[0,.494,oak],[.04,.439,cream],[.08,.385,teal]]){
    box(door,c,0,.521,z,r*2,.925,.137,.042)
    cyl(door,c,0,.97,z,r,r,.133,20).rotation.x=Math.PI/2
  }
  for(let i=-2;i<=2;i++){
    const h=.86+Math.sqrt(.385**2-(i*.143)**2)
    box(door,darkTeal,i*.143,.102+h/2,.151,.012,h,.009)
  }
  for(const h of [.302,.839])box(door,0x71d8c5,0,h,.165,.718,.087,.052,.015)
  box(door,0x71d8c5,0,.568,.166,.786,.08,.053,.016).rotation.z=.68
  ball(door,lemon,.273,.649,.211,.062)
  box(tower,0xdfac75,0,.064,1.317,1.129,.124,.461,.048)
  for(const a of [-1.22,0,1.22]){
    const p=group(tower,0,a===0?2.314:1.201,0)
    p.rotation.y=a
    const z=a===0?.935:1.025
    cyl(p,0x6bcbda,0,0,z,.208,.208,.096,18).rotation.x=Math.PI/2
    ring(p,0,0,z+.02,wood,.24,.066)
    ring(p,0,0,z+.069,cream,.208,.027)
    box(p,cream,0,0,z+.076,.036,.414,.023)
    box(p,cream,0,0,z+.078,.411,.035,.026)
  }
  // Rows of rounded, red, overlapping shingles.
  cyl(tower,oak,0,3.05,0,1.118,1.05,.261,24)
  cyl(tower,cream,0,3.144,0,1.244,1.22,.133,24)
  for(let j=0;j<4;j++){
    const r=1.29-.304*j, y=3.212+.285*j
    cyl(tower,j%2?0xff714c:red,0,y+.14,0,r-.392,r,.326,24)
    cyl(tower,j%2?0xff9370:0xff7b59,0,y-.022,0,r,r-.061,.053,24)
  }
  ball(tower,lemon,0,4.392,0,.161,.177,.161,12)
  cyl(tower,oak,0,3.058,1.239,.189,.185,.662,16).rotation.x=Math.PI/2
  const wheel=group()
  for(let i=0;i<4;i++){
    const arm=group(wheel)
    arm.rotation.z=i*TAU/4
    box(arm,oak,0,1.006,0,.097,1.856,.129,.043)
    box(arm,wood,-.393,1.223,-.011,.069,1.359,.075,.022)
    box(arm,pale,-.202,1.238,-.021,.382,1.293,.046,.019)
    for(let j=0;j<4;j++){
      const y=.746+j*.301
      box(arm,cream,-.199,y,.016,.358,.284,.061,.021)
    }
    for(let j=0;j<5;j++)box(arm,0xe9974f,-.189,.595+j*.301,.051,.461,.057,.066,.018)
    box(arm,teal,-.194,1.871,.047,.475,.158,.094,.034)
  }
  cyl(wheel,wood,0,0,.058,.336,.34,.245,20).rotation.x=Math.PI/2
  cyl(wheel,honey,0,0,.183,.271,.271,.073,20).rotation.x=Math.PI/2
  ball(wheel,red,0,0,.217,.183,.183,.114,14)
  const rotor=batch(wheel)
  rotor.position.set(0,3.058,1.552)
  const pivot=group()
  pivot.position.copy(tower.position)
  pivot.rotation.copy(tower.rotation)
  pivot.add(rotor)
  return {pivot,rotor}
}

function scarecrow(){
  const figure=group(null,scarecrowSite[0],0,scarecrowSite[1])
  figure.rotation.y=-.164
  cyl(figure,oak,0,.858,0,.066,.083,1.716,8)
  stick(figure,wood,[-.945,1.329,0],[.949,1.524,0],.057,.059)
  const coat=group(figure,0,1.21,0)
  coat.rotation.z=.103
  cyl(coat,teal,0,-.002,0,.245,.393,.603,12)
  for(const s of sides){
    const sleeve=group(coat,s*.471,.197,0)
    sleeve.rotation.z=s*Math.PI/2
    cyl(sleeve,teal,0,0,0,.125,.173,.529,10)
    cyl(sleeve,0x88e2cd,0,-.242,0,.172,.171,.121,10)
    for(let j=-1;j<=1;j++)box(sleeve,lemon,.079*j,-.385,0,.046,.226,.073,.018).rotation.z=.218*j
  }
  for(const y of [-.196,.015])ball(coat,honey,0,y,.335-y*.125,.048)
  box(coat,pale,.223,-.116,.281,.134,.147,.048,.017).rotation.z=-.276
  ring(coat,0,.295,0,red,.268,.101).rotation.x=Math.PI/2
  box(coat,red,.155,.158,.292,.187,.352,.118,.045).rotation.z=.42
  const head=group(figure,0,1.942,0)
  head.rotation.z=-.124
  ball(head,0xffdb97,0,0,0,.477,.457,.433,16)
  for(const s of sides){
    ball(head,0x462421,s*.162,.061,.407,.048,.067,.031)
    ball(head,0xff8962,s*.261,-.052,.358,.079,.043,.027)
  }
  cyl(head,0xff823a,0,-.014,.467,.014,.067,.179,9).rotation.x=Math.PI/2
  const smile = new T.QuadraticBezierCurve3(new T.Vector3(-.157,-.072,.404),
    new T.Vector3(0,-.234,.399),new T.Vector3(.157,-.072,.404))
  mesh(head,new T.TubeGeometry(smile,10,.016,5),0x71442b)
  const hat=group(head,0,.318,0)
  hat.rotation.z=.246
  cyl(hat,0xffcb57,0,0,0,.657,.63,.082,22)
  cyl(hat,0xf5ab34,0,.146,0,.251,.433,.339,20)
  cyl(hat,red,0,.091,0,.396,.444,.126,20)
  ball(hat,0xffdc78,0,.285,0,.29,.105,.29,12)
  sunflower(hat,.269,.137,.318,.50)
  return batch(figure)
}

function sunflower(root,x,y,z,size){
  const blossom=group(root,x,y,z)
  blossom.scale.setScalar(size)
  blossom.rotation.x=-.49
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    ball(blossom,i%2?0xffad18:0xffd420,.19*Math.sin(a),.19*Math.cos(a),0,.073,.134,.058,6).rotation.z=-a
  }
  ball(blossom,0xa1562c,0,0,.056,.15,.15,.087,9)
}
function flowers(root,x,z,n,r){
  for(let i=0;i<n;i++){
    const stem=group(root,x+.51*i,0,z+r()*.305)
    stem.rotation.y=r()-.5
    const h=.803+r()*.562
    cyl(stem,0x509936,0,h/2,0,.024,.045,h,6)
    for(const s of sides){
      ball(stem,s===1?0x70bd28:0x3d9d32,.163*s,.416+.151*s,0,.119,.247,.089,7).rotation.z=-.87*s
    }
    sunflower(stem,0,h,.032,.804+r()*.321)
  }
}

function fence(root,x,z,n,step,rotation=0){
  const g=group(root,x,0,z)
  g.rotation.y=rotation
  for(let i=0;i<=n;i++){
    box(g,wood,i*step,.437,0,.211,.872,.208,.051)
    box(g,honey,i*step,.87,0,.241,.126,.237,.043)
    for(const y of [.27,.627])ball(g,oak,i*step,y,.121,.041,.041,.026,6)
  }
  for(const y of [.27,.627])box(g,0xe9954e,n*step/2,y,-.07,n*step,.156,.128,.031)
}

function hay(root,x,y,z,yaw){
  const bale=group(root,x,y+.31,z)
  bale.rotation.y=yaw
  box(bale,0xf7b330,0,0,0,1.18,.62,.808,.096)
  for(const s of sides)box(bale,oak,.342*s,0,0,.089,.641,.834,.043)
  for(let j=0;j<4;j++){
    box(bale,0xffce43,0,j*.131-.17,.406,1.1,.057,.033,.013)
    box(bale,0xffda64,0,.313,j*.174-.258,1.07,.031,.092,.015)
  }
}
function crates(root,x,z){
  for(let k=0;k<2;k++){
    const bin=group(root,x+.144*k,0,z-k*1.022)
    bin.rotation.y=-.308+k*.481
    box(bin,oak,0,.157,0,1.211,.303,.856,.051)
    for(const s of sides) {
      box(bin,wood,s*.551,.287,0,.114,.406,.862,.032)
      for(const y of [.13,.374])box(bin,honey,0,y,s*.427,1.245,.205,.071,.024)
      for(const y of [.13,.374])ball(bin,oak,s*.537,y,.465,.027,.031,.017,6)
    }
    for(let i=0;i<6;i++){
      const xx=(i%3-1)*.334,zz=i<3?.163:-.161
      ball(bin,k?0xff9411:0xf84332,xx,.479,zz,.18,.187,.179,9)
      ball(bin,0x5ebc2a,xx+.071,.662,zz,.122,.042,.065,7).rotation.z=.367
    }
  }
}
function waterCan(root){
  const can=group(root,10.34,0,-4.72)
  can.rotation.y=2.715
  cyl(can,teal,0,.319,0,.334,.392,.628,16)
  cyl(can,0x81e8dd,0,.631,0,.371,.371,.096,16)
  cyl(can,darkTeal,0,.683,0,.272,.272,.017,16)
  ring(can,.354,.374,0,teal,.251,.066)
  stick(can,teal,[-.212,.185,0],[-.729,.641,0],.138,.069)
  stick(can,honey,[-.706,.625,0],[-.846,.746,0],.088,.184)
}
function soil(root,x,r){
  const bed=group(root,x,0,-6.6)
  box(bed,0x9d5431,0,.091,0,1.779,.189,3.288,.081)
  box(bed,0xb76a38,0,.168,0,1.66,.159,3.151,.075)
  for(const s of sides){
    box(bed,wood,.842*s,.147,0,.119,.22,3.326,.041)
    box(bed,honey,0,.144,1.587*s,1.785,.218,.139,.045)
    for(const side of sides)cyl(bed,oak,.785*s,.26,1.594*side,.039,.039,.027,6)
    ball(bed,0xc37b43,0,.232,.733*s,.642,.092,.606,12)
    for(let j=0;j<9;j++){
      const z=-1.293+j*.305+r()*.072
      const dirt=ball(bed,j%2?0x934e28:0xeda860,s*(.5+r()*.207),.255,z,.024+r()*.069,.04,.058,6)
      dirt.rotation.y=r()*TAU
    }
  }
}

export function buildFarm(scene){
  const root=group(),r=randomSequence(316)
  const {pivot,rotor}=mill(root)
  const figure=scarecrow()
  const field=group()
  beds.forEach(x=>soil(field,x,r))
  const soilModel=batch(field)
  scene.add(soilModel)
  fence(root,12.54,-11.67,5,1.182)
  fence(root,18.45,-10.55,4,1.112,-Math.PI/2)
  fence(root,9.099,-8.712,3,1.159,-Math.PI/2)
  flowers(root,12.408,-11.124,5,r)
  flowers(root,16.746,-11.067,4,r)
  flowers(root,9.295,-6.777,3,r)
  hay(root,17.872,0,-7.381,-.299)
  hay(root,17.744,0,-8.414,.13)
  hay(root,17.781,.641,-7.958,.208)
  hay(root,9.819,0,-7.811,.095)
  crates(root,17.88,-4.83)
  waterCan(root)
  const ground=batch(root)
  ground.name='farm'
  scene.add(ground,pivot,figure)

  // Each crop/stage has a single shared geometry even across multiple rows.
  const plants=new Map(),placed=[null,null,null],keys=['','','']
  function updateFarm(plots,t){
    rotor.rotation.z=.35+t*.441
    const now=Date.now()
    for(let j=0;j<3;j++){
      const plot=plots[j]
      const stage=plot?.end?(plot.end<=now?2:1):0
      const key=plot?plot.kind+stage:''
      if(keys[j]===key)continue
      if(placed[j])scene.remove(placed[j])
      keys[j]=key
      placed[j]=null
      if(!key)continue
      if(!plants.has(key))plants.set(key,makeCrop(plot.kind,stage))
      const plant=plants.get(key).clone()
      plant.scale.set(1.684,1.53,1.705)
      plant.position.set(beds[j],.038,-6.527)
      scene.add(plant)
      placed[j]=plant
    }
  }
  updateFarm.hit=ray=>{
    const hit=ray.intersectObjects([ground,figure,soilModel,...placed.filter(Boolean)],false)[0]
    return !!hit&&hit.object!==ground&&hit.object!==figure
  }
  updateFarm.hitScarecrow=ray=>ray.intersectObject(figure,false).length>0
  return updateFarm
}
