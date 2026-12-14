import * as T from 'three'
import {group,mesh,ball,box,stick,batch,TAU} from './shapes.js'

export const mermaidSite=[-5.2,-38.22]
export const mermaidLand=[-4.18,-35.26]

const {sin,cos,PI}=Math,sides=[-1,1]
const peach=0xffbf94,rose=0xff827c,ink=0x281936,cream=0xfffae9,pearl=0xffeff8
const honey=0xffc02e,gold=0xffe45b,sun=0xff9226,coral=0xff5360
const mint=0x74f6d6,jade=0x20c9ba,sea=0x1198a5,ocean=0x236bb2
const plum=0x893daf,iris=0xb765df,lilac=0xe68df0,pink=0xffa1c6
const dot=(g,c,x,y,z,r,h=r,d=r,n=8)=>ball(g,c,x,y,z,r,h,d,n)

// A tapering sweep for curls, fins and the long, curved mermaid tail.
function curl(g,c,points,radii,n=14,around=8,tip=c){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const geo=new T.TubeGeometry(curve,n,1,around)
  const p=geo.attributes.position,center=new T.Vector3(),v=new T.Vector3()
  const color=new T.Color(c),end=new T.Color(tip),rgb=[]
  for(let j=0;j<=n;j++){
    const u=j/n,t=u*(radii.length-1),i=Math.min(radii.length-2,Math.floor(t))
    const radius=T.MathUtils.lerp(radii[i],radii[i+1],t-i)
    curve.getPointAt(u,center)
    const shade=color.clone().lerp(end,u)
    for(let k=0;k<=around;k++){
      const idx=j*(around+1)+k
      v.fromBufferAttribute(p,idx).sub(center).multiplyScalar(radius).add(center)
      p.setXYZ(idx,...v.toArray())
      rgb.push(shade.r,shade.g,shade.b)
    }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  return mesh(g,geo,0xffffff)
}
function cord(g,c,points,r=.017,n=8){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return mesh(g,new T.TubeGeometry(curve,n,r,5),c)
}
function starfish(g,x,y,z,size,c=coral){
  const star=group(g,x,y,z)
  star.scale.setScalar(size)
  const path=new T.Shape()
  const ray=(i,r)=>[sin(i*TAU/5)*r,cos(i*TAU/5)*r]
  path.moveTo(...ray(-.5,.408))
  for(let i=0;i<5;i++){
    path.bezierCurveTo(...ray(-.171+i,1.149),...ray(.171+i,1.149),...ray(i+.5,.408))
    const [x,y]=ray(i,.582)
    dot(star,cream,x,y,.237,.066)
  }
  mesh(star,new T.ExtrudeGeometry(path,{depth:.15,bevelSize:.084,bevelThickness:.083,bevelSegments:2,curveSegments:5}),c)
  dot(star,honey,0,0,.231,.249,.249,.136,11)
  return star
}
function tiara(head){
  const g=group(head,0,.546,.311)
  g.rotation.x=-.081
  const crown=new T.Shape()
  crown.moveTo(-.29,0)
  crown.lineTo(-.362,.314)
  crown.quadraticCurveTo(-.122,.051,0,.442)
  crown.quadraticCurveTo(.122,.051,.362,.314)
  crown.lineTo(.29,0)
  crown.closePath()
  const geo=new T.ExtrudeGeometry(crown,{depth:.054,bevelSize:.024,bevelThickness:.02,bevelSegments:2,curveSegments:7})
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-1.27*p.getX(i)**2)
  geo.computeVertexNormals()
  mesh(g,geo,honey)
  for(const s of sides){
    dot(g,gold,s*.359,.313,-.124,.057)
    dot(g,cream,s*.172,.143,.034,.042)
  }
  dot(g,gold,0,.437,.03,.069)
  dot(g,cream,0,.462,.082,.022)
  dot(g,0xc26e1e,0,.194,.081,.112,.139,.048,12)
  dot(g,jade,0,.196,.108,.086,.113,.061,13)
  dot(g,cream,-.018,.239,.161,.024)
  for(let i=-3;i<=3;i++)dot(g,cream,i*.091,.038,.109-.011*i*i,.05,.051,.051,9)
}
function makeHead(){
  const head=group(),eyes=group(),mouth=group()
  ball(head,plum,0,.053,-.073,.732,.672,.64,21)
  ball(head,peach,0,-.033,.086,.631,.561,.548,22)
  for(const s of sides){
    ball(head,peach,.612*s,-.096,.082,.112,.136,.114,11)
    dot(head,rose,.652*s,-.1,.168,.052,.077,.031)
    dot(head,honey,.662*s,-.198,.17,.043)
    dot(head,cream,.669*s,-.253,.178,.059)
    dot(head,rose,.389*s,-.171,.49,.097,.061,.027,11).rotation.set(.218,.669*s,0)
    dot(head,0xffceb6,.394*s,-.156,.513,.024,.012,.012).rotation.y=.585*s
    const eye=group(eyes,.248*s,0,.592)
    eye.rotation.set(.106,s*.341,0)
    dot(eye,cream,0,-.011,-.011,.119,.152,.061,15)
    dot(eye,ink,0,0,.008,.105,.137,.064,16)
    dot(eye,sea,0,-.033,.038,.09,.097,.041,13)
    dot(eye,ink,0,.02,.052,.074,.091,.033,13)
    dot(eye,cream,-.031,.047,.086,.033,.039,.017)
    dot(eye,mint,s*.034,-.064,.079,.021,.022,.014)
    cord(eye,ink,[[.046*s,.095,.035],[.092*s,.085,.033],[.139*s,.115,.023]],.017,5)
    dot(head,0x8a446f,s*.252,.101,.567,.092,.024,.022,10).rotation.set(-.332,s*.363,-.216*s)
    const x=s*.588
    curl(head,iris,[[x*.6,.412,.208],[x,.166,.299],[x*1.01,-.108,.294],[x*.855,-.317,.342],[x,-.426,.262]],[.184,.139,.093,.057,.006],17,10,lilac)
  }
  ball(head,iris,0,.303,-.015,.704,.423,.581,19)
  ball(head,iris,-.174,.349,.443,.447,.185,.178,17).rotation.set(.03,-.316,.388,'YXZ')
  ball(head,iris,.349,.262,.376,.309,.174,.123,16).rotation.set(.03,.529,-.641,'YXZ')
  curl(head,lilac,[[.084,.549,.408],[-.158,.431,.617],[-.403,.329,.513],[-.526,.241,.42]],[.007,.042,.033,.002],14)
  dot(head,0xffcbec,-.245,.41,.625,.047,.023,.024).rotation.z=.415
  dot(head,0xee9269,0,-.17,.617,.049,.041,.036)
  dot(mouth,0x972f4a,0,0,0,.098,.104,.042,14)
  dot(mouth,rose,0,-.042,.033,.071,.048,.021,11)
  dot(mouth,cream,0,.063,.027,.061,.021,.011)
  tiara(head)
  starfish(head,.534,.225,.429,.219,honey).rotation.set(-.061,.424,-.308)
  for(const [x,y,z,r] of [[.595,.049,.413,.043],[.63,.118,.396,.052],[.384,.37,.48,.039]])dot(head,cream,x,y,z,r)
  const face=batch(head),gaze=batch(eyes),lips=batch(mouth)
  gaze.position.y=-.052
  lips.position.set(0,-.281,.571)
  lips.rotation.x=.412
  face.add(gaze,lips)
  return {face,gaze,lips}
}
function makeDress(){
  const g=group()
  for(const s of sides){
    const curlX=[[.35,2.45,-.26],[.65,1.755,-.301],[.607,1.28,-.286],[.888,.928,-.163],[1.045,1.043,-.012],[.986,1.122,.077]]
    curl(g,plum,curlX.map(([x,y,z])=>[x*s,y,z]),[.216,.315,.288,.239,.166,.101,.058,.006],20,11,lilac)
    curl(g,iris,[[.338*s,2.142,-.274],[.513*s,1.623,-.577],[.71*s,1.213,-.441],[1.011*s,1.172,-.328],[1.065*s,1.316,-.262]],[.197,.226,.164,.088,.003],14,9,pink)
  }
  // A high collar, sleeves and two tiers of petals cover the bodice and lap.
  ball(g,sea,0,1.382,0,.363,.538,.304,16)
  ball(g,jade,0,1.497,.08,.349,.369,.274,16)
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    const petal=group(g)
    petal.rotation.y=a
    dot(petal,i%2?ocean:sea,0,1.074,.259,.196,.159,.297,11).rotation.x=.417
    dot(petal,i%2?mint:0xa1ffed,0,1.143,.258,.178,.099,.268,11).rotation.x=.388
  }
  for(let i=-4;i<=4;i++)dot(g,cream,sin(i*.298)*.334,1.618-.118*cos(i*.298),.083+.278*cos(i*.298),.042)
  dot(g,honey,0,1.418,.356,.093,.114,.043,10)
  dot(g,coral,0,1.421,.375,.063,.085,.046,10)
  for(const s of sides){
    ball(g,lilac,.349*s,1.529,.043,.194,.191,.211,12)
    const dir=s<0?[s*.651,1.218,.455]:[.185,1.364,.449]
    const elbow=[s*.466,1.265,.197]
    stick(g,plum,[.344*s,1.501,.055],elbow,.141,.116,10)
    dot(g,iris,...elbow,.131,.124,.136,10)
    stick(g,iris,elbow,dir,.124,.102,11)
    dot(g,gold,...dir,.108,.122,.109)
    const hand=s<0?[-.763,1.235,.515]:[.097,1.423,.515]
    dot(g,peach,...hand,.137,.109,.105,12).rotation.z=.347*s
    dot(g,peach,hand[0]+.017,hand[1]+.073,hand[2]+.028,.067)
  }
  return batch(g)
}
function makeTail(root){
  const body=group(),fins=group()
  curl(body,ocean,[[0,0,0],[.154,-.038,.314],[.364,-.317,.612],[.699,-.578,.767],[1.145,-.631,.812],[1.376,-.462,.802]],[.274,.285,.26,.215,.157,.113,.094],23,14,jade)
  for(const [x,y,z,r] of [[.236,.084,.531,.143],[.449,-.075,.686,.141],[.685,-.308,.798,.118],[.944,-.412,.844,.087]]){
    const scale=group(body,x,y,z)
    scale.rotation.set(-.659,0,.646)
    cord(scale,mint,[[-r,.024,.018],[0,-r*.59,.113],[r,.036,.023]],r*.122,8)
    dot(scale,cream,0,-r*.251,.111,r*.152)
  }
  for(const s of sides){
    const fin=group(fins)
    fin.scale.y=.87
    const shape=new T.Shape()
    shape.moveTo(0,0)
    shape.bezierCurveTo(.007,.51*s,.339,.613*s,.787,.572*s)
    shape.bezierCurveTo(.528,.475*s,.574,.177*s,.367,.088*s)
    shape.quadraticCurveTo(.203,-.018*s,0,0)
    const geo=new T.ExtrudeGeometry(shape,{depth:.062,bevelSize:.029,bevelThickness:.036,bevelSegments:3,curveSegments:8})
    const p=geo.attributes.position,rgb=[]
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)
      const c=new T.Color(sea).lerp(new T.Color(mint),Math.max(0,u/.86))
      rgb.push(c.r,c.g,c.b)
      p.setZ(i,p.getZ(i)+.063*sin(7*u))
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.computeVertexNormals()
    mesh(fin,geo,0xffffff)
    cord(fin,mint,[[.064,.083*s,.126],[.187,.218*s,.154],[.372,.403*s,.122],[.609,.527*s,.03]],.022,10)
    dot(fin,cream,.378,.302*s,.138,.039)
  }
  dot(fins,jade,0,0,.012,.128,.131,.122,12)
  starfish(fins,.052,0,.153,.133,honey).rotation.z=.115
  const tail=batch(body),fluke=batch(fins)
  tail.position.set(.064,1.029,.301)
  fluke.position.set(1.368,-.456,.809)
  tail.add(fluke)
  root.add(tail)
  return t=>{
    tail.rotation.set(.056*sin(2*t),.079*sin(t*1.94+.4),.066*sin(t*2.14))
    fluke.rotation.set(-.364+.233*sin(t*2.04),.114*cos(t*2.17),.452+.334*sin(t*2.14-.55))
  }
}
function makeReef(){
  const reef=group(),slate=0x67699a,rock=0x8c91bb,sunlight=0xb7bcda
  ball(reef,slate,-.247,.174,.05,1.207,.702,.819,11)
  ball(reef,rock,-.27,.492,.001,1.119,.524,.721,10)
  ball(reef,sunlight,-.248,.742,.059,.889,.277,.632,12)
  for(const [x,y,z,r,c] of [[-1.21,.086,.377,.465,rock],[-.764,.183,.756,.482,slate],[-.387,.124,.952,.344,rock],[.756,.016,-.359,.733,slate],[1.152,.07,.229,.436,sunlight],[1.446,.028,.214,.343,rock],[-.927,.047,-.468,.662,slate],[-1.371,.119,.674,.281,sunlight]]){
    ball(reef,c,x,y,z,r,r*.731,r*.782,9)
  }
  // Branching sea fans among the tide pools, with small pearls and shells.
  for(const [x,z,s,c] of [[-1.473,.174,1.064,coral],[1.389,-.368,1.116,pink],[-.928,1.019,.463,honey]]){
    const fan=group(reef,x,0,z)
    fan.scale.setScalar(s)
    curl(fan,c,[[0,0,0],[.018,.418,.014],[-.046,.664,.032],[-.025,.938,.079]],[.111,.087,.064,.051],10)
    dot(fan,c,-.025,.938,.079,.051)
    for(const d of sides){
      const rise=d===1?.151:0
      const pts=[[.01,.289+rise,.018],[d*.213,.404+rise,.041],[d*.31,.492+rise,.013],[d*.318,.684+rise,-.03]]
      curl(fan,c,pts,[.081,.068,.052,.044],8)
      dot(fan,c,...pts[3],.044)
      cord(fan,c,[[d*.309,.518+rise,.02],[d*.46,.59+rise,.01],[d*.485,.657+rise,.03]],.038,6)
      dot(fan,c,d*.485,.657+rise,.03,.038)
    }
  }
  for(let i=0;i<5;i++){
    const shell=group(reef,-.657,.136,1.224)
    shell.rotation.set(-.348,0,(i-2)*.388)
    dot(shell,i%2?pink:pearl,0,.157,0,.074,.186,.062,9)
  }
  dot(reef,cream,-.657,.142,1.242,.097)
  starfish(reef,-1.233,.381,.744,.219).rotation.set(-.467,-.239,-.254)
  starfish(reef,.826,.368,-.176,.172,honey).rotation.set(-.747,0,.331)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    dot(reef,i%2?cream:mint,-.493+.164*cos(a),.58+.139*sin(a),.722,.038+i*.006)
  }
  return batch(reef)
}
function seaFoam(root){
  const foam=group()
  for(let j=0;j<7;j++){
    const a=j*TAU/7+.086
    const points=Array.from({length:7},(_,i)=>{
      const b=a+i*.096
      return [cos(b)*1.828,sin(3*b)*.009,sin(b)*1.17]
    })
    curl(foam,0xcfffff,points,[.001,.039,.028,.004],7,5)
    const x=1.876*cos(a-.176),z=1.153*sin(a-.176)
    dot(foam,cream,x,.038,z,.058,.025,.052)
    dot(foam,0xaffbff,x+.103,.024,z-.091,.031,.024,.027)
  }
  const wrap=batch(foam)
  wrap.castShadow=false
  root.add(wrap)
  return t=>{
    const pulse=sin(t*2.5)
    wrap.scale.set(1+.036*pulse,1,1+.061*pulse)
    wrap.rotation.y=.052*cos(2.5*t)
    wrap.position.y=.031+.017*pulse
  }
}
function music(root){
  const notes=[]
  const bloom=new T.PlaneGeometry(1.14,1.14)
  const halo=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 spot;
    void main(){spot=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 spot;
    void main(){
      float glow=1.-smoothstep(.008,.495,length(spot));
      gl_FragColor=vec4(1.,.873,.508,.544*glow*glow);
    }`
  })
  for(const [i,c] of [0xff669e,gold,0x88ffdf].entries()){
    const g=group()
    const stems=i===1?[-.134,.134]:[0]
    for(const x of stems){
      const y=.22*x
      dot(g,c,x-.072,y-.15,0,.121,.088,.049,12).rotation.z=.311
      stick(g,c,[x+.018,y-.164,0],[x+.018,y+.216,0],.036,.036)
      dot(g,cream,x-.097,y-.124,.046,.036,.016,.011)
    }
    if(i===1)box(g,c,.017,.206,0,.335,.092,.076,.021).rotation.z=.22
    else curl(g,c,[[.018,.191,0],[.084,.113,0],[.191,.092,0],[.21,.037,0]],[.054,.061,.043,.012],7,6)
    const note=batch(g)
    note.castShadow=false
    note.material.emissive.set(c)
    note.material.emissiveIntensity=.313
    mesh(note,bloom,halo,0,0,-.075)
    notes.push(note)
    root.add(note)
  }
  return t=>{
    notes.forEach((note,i)=>{
      const u=(t*.481+i/3)%1,s=i===1?-1:1
      note.position.set(s*(.791+.99*u+.169*sin(4.9*u+i)),1.848+u*1.694+.125*sin(8.561*u),.433-u*.236)
      note.rotation.set(-.511,0,.267*sin(4.1*t+i)-.158*s)
      note.scale.setScalar(sin(PI*u)**.56*(.877+.152*cos(t*4.427+i)))
    })
  }
}

export function buildMermaid(scene){
  const root=group(scene,mermaidSite[0],-.31,mermaidSite[1])
  const {face,gaze,lips}=makeHead(),dress=makeDress()
  root.add(makeReef())
  // Scale around her seat on the rock, leaving the reef and foam untouched.
  const size=.9
  const visitor=group(root,0,1.029*(1-size),.301*(1-size))
  visitor.scale.setScalar(size)
  visitor.add(dress,face)
  const swim=makeTail(visitor),foam=seaFoam(root),sing=music(visitor)
  function animate(t,night=false){
    visitor.visible=!night
    if(night){foam(t);return}
    const trill=sin(t*5.401),sway=sin(t*2.13)
    dress.rotation.z=.027*sway
    face.position.set(-.057*sway,2.215+.037*cos(t*2.13),.045)
    face.rotation.set(-.431+.058*trill,.108+.107*sin(1.565*t),.087*sway)
    gaze.scale.y=1-.962*Math.max(0,cos(t*1.909))**106
    lips.scale.set(.864+.142*trill,.698+.303*trill+.172*sin(t*9.527),1)
    swim(t)
    foam(t)
    sing(t)
  }
  animate(0)
  return animate
}
