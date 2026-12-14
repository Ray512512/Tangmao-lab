import * as T from 'three'
import {group,mesh,ball,box,cyl,stick,batch,TAU,randomSequence} from './shapes.js'

const {PI,sin,cos}=Math
const sides=[-1,1],ivory=0xfff6cb,white=0xfffdfa,ink=0x292041,plum=0x342456
const ochre=0xe3942f,sand=0xffd08a,lemon=0xffed78,gold=0xffbf26,coral=0xfe5058
const blush=0xff8a9b,rose=0xec4771,pink=0xfda9ca,lilac=0xbb80ff
const pine=0x017e91,jade=0x09b99d,lime=0x98ee74,mint=0x3ee2ca
const blue=0x3279dd,navy=0x314663,aqua=0x53faff,sky=0x9efbff
const oak=0xb76134,maple=0xd4823b,bark=0x67334a

// Coordinates in percent of the full viewport, shared with the touch layer.
export function oceanSpots(w,h){
  if(w/h>=1.08)return [[18,46],[50,41],[82,46]]
  if(w/h>=.59)return [[26,30],[74,44],[32,66]]
  return [[28,22],[72,43],[28,65]]
}

function hoop(g,c,x,y,z,r,t){
  return mesh(g,new T.TorusGeometry(r,t,6,19),c,x,y,z)
}
function curve(g,c,r,points){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  mesh(g,new T.TubeGeometry(line,12,r,6),c)
}
function star(g,x,y,z,r,c=gold){
  const a=group(g,x,y,z)
  a.scale.setScalar(r)
  a.rotation.z=.24
  const profile=new T.Shape()
  for(let j=0;j<10;j++){
    const w=j%2?.456:.91,u=j*PI/5
    if(j)profile.lineTo(w*sin(u),w*cos(u))
    else profile.moveTo(0,w)
    if(j%2===0){
      for(const q of [.42,.62])ball(a,ivory,sin(u)*q,cos(u)*q,.183,.048,.048,.035,6)
    }
  }
  profile.closePath()
  mesh(a,new T.ExtrudeGeometry(profile,{depth:.09,bevelSize:.093,bevelThickness:.087,bevelSegments:2}),c)
  return a
}
function face(g,x,y,z,s){
  const f=group(g,x,y,z)
  f.scale.setScalar(s)
  for(const side of sides){
    ball(f,ink,side*.197,.05,-.025,.065,.085,.051,9)
    ball(f,white,side*.197-.014,.078,.02,.022,.023,.013,7)
    ball(f,blush,side*.315,-.052,-.069,.086,.05,.034,8).rotation.y=.57*side
  }
  curve(f,ink,.021,[[-.073,-.028,.005],[0,-.081,.003],[.073,-.028,.005]])
}

function weed(g,x,y,z,h,c=jade,seed=91){
  const rng=randomSequence(seed),plant=group(g,x,y,z)
  plant.scale.setScalar(h)
  for(let i=-2;i<=2;i++){
    const len=.59+(2-Math.abs(i))*.157+.14*rng(),bend=rng()*TAU
    const a=group(plant,i*.052,0,0)
    a.rotation.set((rng()-.5)*.52,rng()*.65-.31,-i*.244)
    const geo=new T.SphereGeometry(1,7,9),p=geo.attributes.position
    for(let j=0;j<p.count;j++){
      const u=(p.getY(j)+1)/2
      p.setXYZ(j,.102*p.getX(j)+.065*sin(u*7+bend)*u,len*u,.042*p.getZ(j)+.073*u*u)
    }
    geo.computeVertexNormals()
    mesh(a,geo,i===0?lime:i%2?c:mint)
  }
}

// Branches grow from a common fork. Tiny rounded buds keep the silhouette
// readable even at the edge of a portrait tablet.
function fan(g,x,y,z,h,c,seed=143){
  const rng=randomSequence(seed),plant=group(g,x,y,z)
  plant.scale.setScalar(h)
  function branch(a,angle,len,r,n){
    const b=[a[0]+sin(angle)*len,a[1]+cos(angle)*len,a[2]+(rng()-.5)*.14]
    stick(plant,c,a,b,r,r*.76,7)
    ball(plant,c,...b,r*.815,r*.829,r*.809,7)
    if(n){
      branch(b,angle*.68+rng()*.6-.3,len*.84,r*.79,n-1)
      const side=b[0]<0?-1:1
      branch(b,angle*.5+side*(.54+rng()*.54),len*.74,r*.74,n-1)
    }else{
      ball(plant,c===coral?0xff9287:ivory,...b,r*.74,r*.912,r*.765,7)
    }
  }
  for(const side of sides)branch([0,0,0],side*.31,.341,.093,3)
}

function sponges(g,x,z,h,c){
  for(let j=-1;j<=1;j++){
    const unit=group(g,x+j*h*.246,.16,z+.12*cos(j*3))
    unit.scale.setScalar(h)
    unit.rotation.set(.09,.04,-j*.28)
    const top=j?j<0?.574:.717:.95
    cyl(unit,c,0,top*.5,0,.146,.079,top,9)
    cyl(unit,bark,0,top,0,.109,.119,.019,9)
    hoop(unit,lemon,0,top+.017,0,.132,.033).rotation.x=-PI/2
  }
}

function reef(g,type){
  const rng=randomSequence(87+type)
  const base=type===3?0x6373bd:type===2?0x389fae:0x28bcaa
  ball(g,0x275678,0,-.205,0,2.357,.614,1.365,19)
  ball(g,base,0,-.03,0,2.467,.55,1.417,20)
  ball(g,type===3?0xa09dec:0xffd794,0,.188,0,2.28,.364,1.26,20)
  for(let j=0;j<23;j++){
    const a=j*TAU/23,x=2.069*sin(a),z=1.162*cos(a),r=.184+rng()*.25
    ball(g,[base,0x4c84bd,0x538ec0,0x579cb0][j%4],x,.009,z,r,r*(.69+rng()*.35),r*.817,8)
    if(j%3===1)ball(g,type===3?lilac:lime,x,.184,z+.078,r*.65,r*.406,r*.609,7)
  }
}

function pearlGarden(g){
  reef(g,1)
  fan(g,-1.675,.278,-.441,1.84,coral)
  fan(g,1.726,.225,-.469,1.54,rose,476)
  weed(g,1.477,.238,-.747,2.45,jade)
  weed(g,-1.317,.245,-.771,2.04,jade,144)
  sponges(g,-1.617,.469,1.06,0xff8f42)
  sponges(g,1.623,.536,.79,0xfb799a)
  const shell=group(g,0,.404,0)
  shell.rotation.set(-.13,-.134,0)
  // A scalloped fan of paired layers, radiating from one real hinge.
  const lid=group(shell,0,.298,-.605)
  lid.rotation.x=-.364
  for(let i=-4;i<=4;i++){
    const lobe=group(lid)
    lobe.rotation.z=i*.276
    const h=1.272-.136*Math.abs(i)
    ball(lobe,rose,0,h,0,.385,h,.207,10)
    ball(lobe,blush,0,h,.052,.371,h-.054,.234,10)
    ball(lobe,pink,0,h-.043,.118,.324,h-.134,.201,10)
    ball(lobe,ivory,0,h-.081,.181,.194,h-.179,.153,10)
    ball(lobe,white,0,2*h-.379,.273,.063,.074,.068,7)
    const lower=group(shell,0,.197,-.376)
    lower.rotation.y=.33*i
    const length=.839-.03*Math.abs(i)
    ball(lower,rose,0,.035,length,.421,.225,length,10)
    ball(lower,blush,0,.137,length,.376,.209,length+.034,10)
    ball(lower,ivory,0,.21,length,.328,.189,length-.03,9)
  }
  ball(shell,0xffb291,0,.432,.366,1.104,.177,.742,18)
  const pearl=group(shell,0,1.193,.49)
  pearl.rotation.x=-.168
  const orb=ball(pearl,white,0,0,0,.664,.664,.664,26)
  orb.geometry=orb.geometry.clone()
  const p=orb.geometry.attributes.position,colors=[]
  const low=new T.Color(0xb39dfa),high=new T.Color(0xfffff5)
  for(let i=0;i<p.count;i++){
    const u=.5+.5*p.getY(i)
    colors.push(...low.clone().lerp(high,Math.min(1,.13+1.23*u)).toArray())
  }
  orb.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  face(pearl,0,-.023,.653,1.14)
  ball(pearl,white,-.204,.333,.537,.129,.074,.045,10).rotation.set(-.485,-.269,.217)
  star(shell,.944,.567,1.114,.364,gold)
}

function port(g,x,y,z,r){
  cyl(g,navy,x,y,z,r,r,.093,18).rotation.x=PI/2
  hoop(g,gold,x,y,z+.058,r,.058)
  ball(g,sky,x-.049,y+.074,z+.044,.076,.041,.017,7).rotation.z=.47
}

function wreck(g){
  reef(g,2)
  ball(g,0xce986d,0,.473,-.026,1.644,.116,.887,14)
  const boat=group(g,-.1,.297,-.085)
  boat.rotation.set(.024,-.293,-.176)
  // Planks curve upward at the bow and narrow into the broken keel.
  for(let i=0;i<6;i++){
    const w=1.387+i*.125
    const board=box(boat,[bark,oak,maple,oak,0xa45432,ochre][i],0,.134+i*.179,0,2*w,.197,1.25+i*.079,.072)
    board.geometry=board.geometry.clone()
    const p=board.geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),u=x/w
      p.setXYZ(j,x,p.getY(j)+.316*u*u,p.getZ(j)*(1-.824*Math.abs(u)**3))
    }
    board.geometry.computeVertexNormals()
  }
  for(let j=-1;j<=1;j++)port(boat,j*.793,.681+.069*Math.abs(j),.798-.041*Math.abs(j),.187)
  for(const side of sides){
    for(let j=0;j<3;j++){
      const x=side*(1.25+.257*j)
      box(boat,oak,x,1.345+.062*j,0,.124,.659,.179,.035).rotation.z=-side*.23
    }
    curve(boat,bark,.073,[[side*1.17,1.56,0],[side*1.61,1.677,0],[side*1.986,1.784,0]])
  }
  const mast=group(boat,-.403,1.017,-.109)
  mast.rotation.z=.132
  cyl(mast,bark,0,1.213,0,.073,.108,2.77)
  stick(mast,maple,[-1.091,1.914,.055],[1.196,1.914,.055],.062,.065)
  for(const side of sides){
    curve(mast,ochre,.022,[[side*.747,1.912,.08],[side*1.18,.643,.064],[side*1.62,.203,-.254]])
  }
  // A bowed sail with a ragged lower edge and narrow red seams.
  for(let i=-3;i<=3;i++){
    const cloth=new T.PlaneGeometry(.269,1,1,6),p=cloth.attributes.position
    const short=i===1?.41:i===3?.281:0
    for(let j=0;j<p.count;j++){
      const v=.5-p.getY(j),x=p.getX(j)+.268*i
      p.setXYZ(j,x*(1-.112*v),1.89-v*(1.154-short)+.172*x*x*v,.157+.313*sin(PI*v))
    }
    cloth.computeVertexNormals()
    mesh(mast,cloth,Math.abs(i)===2?coral:ivory)
  }
  const flag=new T.Shape()
  flag.moveTo(0,0);flag.lineTo(.956,-.153);flag.lineTo(.676,-.29);flag.lineTo(.942,-.491);flag.lineTo(0,-.398)
  mesh(mast,new T.ExtrudeGeometry(flag,{depth:.051,bevelEnabled:false}),coral,0,2.627,.034)
  ball(mast,gold,0,2.667,0,.111)
  star(mast,.34,2.416,.096,.134)
  fan(g,-1.876,.26,.568,.988,rose,223)
  weed(g,1.691,.186,.518,1.213)
  star(g,-1.241,.632,1.039,.372,coral)
  sponges(g,1.079,.868,.65,0xff8645)
  for(let i=0;i<8;i++){
    const x=.26*cos(i*3.779)+i*.11-.65
    cyl(g,i%2?lemon:gold,x,.552+i*.021,.772+.172*sin(i),.169,.167,.073,10)
  }
}

function jewel(g,x,y,z,h,r,a,c){
  const unit=group(g,x,y,z)
  unit.rotation.set(.014,.23+a,a)
  const b=cyl(unit,c,0,h*.339,0,r,r*.837,h*.696,6)
  const cap=cyl(unit,white,0,h*.841,0,0,r,h*.316,6)
  const top=new T.Color(c).lerp(new T.Color(white),.53)
  cap.material=new T.MeshBasicMaterial({color:top})
  for(const obj of [b,cap]){
    obj.geometry=obj.geometry.toNonIndexed()
    obj.geometry.computeVertexNormals()
  }
}

function grotto(g){
  reef(g,3)
  const rng=randomSequence(224)
  ball(g,plum,0,1.202,-.556,1.63,1.491,.545,16)
  ball(g,0x302064,0,1.136,-.224,1.277,1.361,.411,15)
  for(let j=0;j<11;j++){
    const a=(j-5)*.308
    const rock=mesh(g,new T.DodecahedronGeometry(.553+rng()*.227),[0x6353ac,0x536abb,0x6064ae,0x3c5093][j%4],
      1.691*sin(a),.575+1.897*cos(a),-.193)
    rock.scale.set(.92,1.024,1.21)
    rock.rotation.set(rng(),rng(),rng())
  }
  for(const s of sides){
    jewel(g,1.536*s,.866,-.282,2.357,.327,-s*.24,s<0?lilac:mint)
    jewel(g,1.635*s,.184,.458,1.692,.343,-s*.411,s<0?aqua:0xd390ff)
    jewel(g,1.428*s,.318,.654,1.113,.231,s*.041,s<0?mint:0x778bff)
    sponges(g,s*1.028,.957,.612,s<0?lilac:0x62c6ff)
  }
  jewel(g,-.114,2.384,-.345,1.302,.362,.22,0xabc4ff)
  jewel(g,0,.487,.056,1.782,.441,-.028,aqua)
  jewel(g,-.31,.427,.282,1.117,.292,.636,lilac)
  jewel(g,.373,.467,.181,1.165,.31,-.481,0x4aafff)
  jewel(g,.051,.425,.466,.764,.24,-.308,0xc782fb)
  star(g,-.677,2.68,.451,.246,lemon)
}

const palette=[
  [0x79fff2,0x139dda,0x164e97,0xf4cf98],
  [0x9dfff1,0x11b6c9,0x0777a0,0xffce90],
  [0x71dae4,0x2379a9,0x1a376a,0xe79966],
  [0x86ccff,0x5343b8,0x221751,0x7569c1]
]

// The surface, light shafts, distant ridges and moving bands of sand light
// share one fullscreen pass. All colours are mixed in linear space.
function current(scene){
  const uniforms={clock:{value:0},aspect:{value:1}}
  for(const name of ['surface','middle','deep','floorColor'])uniforms[name]={value:new T.Color()}
  const mat=new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=vec4(position.xy,0.99,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float clock,aspect;
      uniform vec3 surface,middle,deep,floorColor;
      void main(){
        float x=(v.x-.5)*aspect, y=v.y, t=clock*.44;
        vec3 col=mix(deep,middle,smoothstep(.04,.86,y));
        col=mix(col,surface,pow(y,4.3));
        float angle=(x+.22)/(1.52-y);
        float shafts=.5+.5*sin(angle*32.+1.1*sin(angle*17.+t)+t*.29);
        float flicker=sin(angle*71.+t*.71)+.72*cos(angle*55.-t);
        float rays=.23*pow(shafts,5.)+.23*pow(shafts,12.)+.04*flicker;
        float sun=exp(-4.*length(vec2(x+.22,1.-y)));
        col+=(surface+vec3(.21))*(rays+.57*sun)*(.04+.73*y*y);
        float swell=sin(x*17.+t)*.019+sin(x*46.+t*.63)*.007;
        float skin=sin((1.-y)*128.+swell*93.+t);
        col+=surface*smoothstep(.74,1.,y)*(.17*skin+.075*cos(43.*x+skin*2.1-t));
        float reef=.358+.046*sin(x*7.6)+.036*sin(19.*x)+.018*sin(43.*x);
        vec3 distant=mix(deep,middle,.19*smoothstep(.21,.43,y));
        col=mix(col,distant,1.-smoothstep(reef,reef+.006,y));
        float ridge=.282+.034*cos(x*13.)+.018*sin(x*43.)+.008*cos(x*79.);
        col=mix(col,deep*.84,1.-smoothstep(ridge,ridge+.005,y));
        float bed=.196+.043*cos(x*6.78)+.013*sin(17.*x);
        float wave=y*94.+x*7.+3.*sin(9.*x+.61*t)+2.*sin(5.*y+7.*x-t);
        vec3 bottom=mix(floorColor,middle,smoothstep(.01,.32,y)*.73);
        bottom*=.68+.16*sin(7.*x)+.04*cos(wave)+.089*pow(.5+.5*sin(wave*1.67),7.);
        col=mix(col,bottom,1.-smoothstep(bed,bed+.004,y));
        col*=1.-.17*pow(abs(v.x*2.-1.),3.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const water=mesh(scene,new T.PlaneGeometry(2,2),mat)
  water.frustumCulled=false
  water.renderOrder=-100
  return (t,aspect,level)=>{
    uniforms.clock.value=t
    uniforms.aspect.value=aspect
    const colors=palette[level]
    uniforms.surface.value.set(colors[0])
    uniforms.middle.value.set(colors[1])
    uniforms.deep.value.set(colors[2])
    uniforms.floorColor.value.set(colors[3])
  }
}

function fish(c,fin){
  const g=group()
  ball(g,c,0,0,0,.388,.246,.145,11)
  for(const i of [-1,1]){
    ball(g,fin,-.399,i*.069,0,.161,.089,.047,8).rotation.z=-i*.491
    ball(g,ivory,i*.109,0,0,.061,.244-.019*i,.148,9).rotation.z=-.13
    ball(g,fin,-.061,i*.2,0,.158,.077,.058,8).rotation.z=i*.184
    ball(g,ink,.244,.056,.111*i,.043,.05,.029,8)
    ball(g,white,.257,.071,.138*i,.013,.014,.01,6)
  }
  return batch(g)
}

function jelly(c){
  const g=group()
  ball(g,c,0,.078,0,.508,.397,.441,13)
  for(let j=0;j<9;j++){
    const a=j*TAU/9
    ball(g,pink,.384*sin(a),-.118,.361*cos(a),.135,.129,.116,8)
  }
  for(let j=-2;j<=2;j++){
    const x=j*.145
    curve(g,j%2?pink:sky,.039,[[x,-.137,0],[x-.051,-.408,.044],[x+.034,-.636,0],[x-.033,-.84+.123*Math.abs(j),0]])
  }
  ball(g,white,-.133,.356,.261,.102,.039,.026,7).rotation.set(-.804,-.2,.265)
  face(g,0,.139,.431,.927)
  return batch(g)
}

function wildlife(scene){
  const troops=[fish(0xff8735,coral),fish(0xffd435,0xff9428),fish(0x47d5e5,blue)].map((f,i)=>{
    const school=new T.InstancedMesh(f.geometry,f.material,3+i)
    school.instanceMatrix.setUsage(T.DynamicDrawUsage)
    school.frustumCulled=false
    scene.add(school)
    return school
  })
  const bells=[jelly(0xd199ff),jelly(0xff88cb)]
  scene.add(...bells)
  const m=new T.Object3D()
  return (t,w,level)=>{
    for(const [i,school] of troops.entries()){
      const sign=i===1?-1:1,d=w+7
      const x=sign*((t*(.69+.153*i)+d*(.24+.213*i))%d-d*.5)
      for(let j=0;j<school.count;j++){
        const wav=t*.94+i*8+j*1.761
        m.position.set(x-sign*(.84*Math.ceil(j/2)+.1*sin(wav)),
          [3.34,-2.56,4.32][i]+.29*sin(wav)+.49*(j%2)-.106*j,-2.95-.126*j)
        m.scale.setScalar((i===2?.603:1)*(.83-.065*j)*Math.min(w/10,1))
        m.rotation.set(0,(sign===1?0:PI)+.31*sin(wav*6),.124*cos(wav),'YXZ')
        m.updateMatrix()
        school.setMatrixAt(j,m.matrix)
      }
      school.instanceMatrix.needsUpdate=true
    }
    for(let j=0;j<2;j++){
      const bell=bells[j],q=t*2.38+j*2.7
      const s=(j===0?.924:.69)*(level===3?1.29:1)*Math.min(1,w/10)
      bell.position.set(w*(j===0?.397:-.402)+.222*sin(.75*t+j),
        (j===0?3.38:3.95)+.47*sin(q*.47)+(w<12?.725:0),-1.4)
      bell.rotation.z=.152*sin(q*.4)
      bell.scale.set(s*(1+.042*sin(q)),s*(1-.13*sin(q)),s)
    }
  }
}

function foreground(type){
  const g=group(),rng=randomSequence(456+type)
  const c=[pine,jade,0x2a8293,0x5864b4][type]
  for(let i=-3;i<=3;i++){
    const r=.368+.49*rng()
    ball(g,i%2?c:navy,i*.53,.095,0,r,r*.899,r*.83,8)
  }
  if(type===3){
    for(let i=-3;i<=3;i++)jewel(g,i*.477,.34,.163,.73+rng()*2.13,.34,-i*.161,[lilac,blue,mint][(i+3)%3])
  }else if(type===2){
    const chest=group(g,.128,.46,.08)
    chest.rotation.set(.13,-.254,.094)
    box(chest,bark,0,.488,0,2.08,1.039,1.227,.107)
    for(let j=0;j<4;j++)box(chest,oak,0,.152+.248*j,.628,1.99,.215,.054,.021)
    for(const s of sides)box(chest,gold,s*.74,.496,0,.162,1.081,1.346,.054)
    const lid=group(chest,0,.987,-.558)
    lid.rotation.x=-1.118
    box(lid,oak,0,.24,.616,2.158,.59,1.348,.221)
    for(const s of sides)box(lid,gold,s*.74,.228,.633,.163,.641,1.373,.071)
    for(let i=0;i<26;i++)cyl(chest,i%2?lemon:gold,rng()*1.679-.839,1.04+.183*rng(),.443*rng(),.204,.217,.09,11)
    box(chest,gold,0,.704,.693,.369,.443,.157,.051)
    ball(chest,bark,0,.732,.776,.075,.105,.019,8)
  }else{
    weed(g,.294,.109,-.59,3.584,c,52)
    fan(g,-.731,.21,-.188,2.201,coral)
    fan(g,1.268,.19,-.29,1.466,lilac,37)
  }
  weed(g,-1.292,.251,-.018,1.358,pine)
  sponges(g,1.251,.722,.99,0xff9329)
  star(g,-.655,.483,.816,.451,coral)
  return batch(g)
}

// A single instanced plane layer for bubbles and a second for moving glints.
// Tiny procedural textures also work when there is no DOM canvas available.
function flecks(scene,stars){
  const n=64,data=new Uint8Array(n*n*4),count=stars?23:56
  for(let i=0;i<n*n;i++){
    const x=(i%n-31.5)/32,y=(Math.floor(i/n)-31.5)/32,d=Math.hypot(x,y)
    const rim=Math.exp(-((d-.834)**2)*540)
    const highlight=Math.exp(-(((x+.378)*.77)**2+(y-.541)**2)*55)
    const ray=Math.exp(-Math.abs(x*y)*98)*Math.max(0,1-d)**.61
    const a=stars?ray+Math.exp(-d*d*9)*.77:rim*.484+highlight+.182*Math.exp(-d*d*2)
    data.set([stars?255:184,255,stars?191:255,Math.round(Math.min(1,a)*255)],i*4)
  }
  const map=new T.DataTexture(data,n,n)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const layer=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,count)
  layer.frustumCulled=false
  layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
  layer.renderOrder=stars?2:1
  scene.add(layer)
  const m=new T.Object3D(),rng=randomSequence(stars?842:113)
  const rows=Array.from({length:count},()=>[rng(),rng(),rng()])
  return (t,w,objects)=>{
    for(let j=0;j<count;j++){
      const [a,b,c]=rows[j]
      if(stars){
        const hero=objects[j%3],wave=sin(t*(1.85+b)+j*2.213)
        m.position.set(hero.position.x+(a-.5)*3.87*hero.scale.x,
          hero.position.y+(.481+2.657*b+.124*wave)*hero.scale.y,3.93)
        m.scale.setScalar(hero.visible?(.18+.544*c)*Math.max(0,wave)**2*hero.scale.x:0)
        m.rotation.z=t*.367+j
      }else{
        const u=(b+t*(.029+.045*c))%1
        m.position.set((a-.5)*w+.179*sin(2*t+32*b),u*12.6-6.3,j%3===0?3.574:-1.44)
        m.scale.setScalar((.044+.291*c*c)*Math.min(w/9,1))
      }
      m.updateMatrix()
      layer.setMatrixAt(j,m.matrix)
    }
    layer.instanceMatrix.needsUpdate=true
  }
}

// Broad glows surround the crystals. The small glints always track their
// faceted tips even when the map rearranges itself in portrait orientation.
function lightPools(heroes,decor){
  const n=32,data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const x=(i%n-15.5)/16,y=(Math.floor(i/n)-15.5)/16,d=x*x+y*y
    data.set([255,255,255,Math.round(255*Math.max(0,1-d)**3)],i*4)
  }
  const map=new T.DataTexture(data,n,n)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  const quad=new T.PlaneGeometry(1,1)
  const lamps=[]
  function glow(g,c,x,y,z,size,opacity){
    const material=new T.MeshBasicMaterial({color:c,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const halo=mesh(g,quad,material,x,y,z)
    halo.renderOrder=1
    halo.scale.setScalar(size)
    lamps.push({material,opacity})
  }
  glow(heroes[0],0xffcaff,-.05,1.77,1.53,2.76,.16)
  glow(heroes[1],gold,-.182,.545,1.16,1.93,.24)
  glow(heroes[2],aqua,0,1.628,1.173,3.183,.62)
  glow(heroes[2],lilac,-.39,3.108,.78,2.154,.42)
  for(const s of sides){
    glow(heroes[2],s<0?aqua:0xffb4ff,s*2.08,1.59,1.127,1.926,.48)
    glow(heroes[2],s<0?lilac:aqua,s*1.947,2.776,.74,1.558,.47)
  }
  glow(decor[2],gold,.12,1.699,1.29,3.81,.324)
  glow(decor[3],lilac,-.46,1.418,1.147,4.901,.518)
  return t=>lamps.forEach(({material,opacity},j)=>{
    material.opacity=opacity*(.844+.156*sin(t*2.394+1.3*j))
  })
}

export function makeOceanWorld(){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,6,-6,.1,60)
  camera.position.z=24
  const sun=new T.DirectionalLight(0xfff9dd,2.328)
  sun.position.set(-4,9,6)
  const rim=new T.DirectionalLight(0x99ffff,1.383)
  rim.position.set(4,4,-6)
  scene.add(sun,rim,new T.HemisphereLight(0xf4ffff,0xc4abff,1.73))
  const water=current(scene),swim=wildlife(scene)
  const bubble=flecks(scene,false),sparkle=flecks(scene,true)
  const heroes=[pearlGarden,wreck,grotto].map(build=>{
    const g=group()
    build(g)
    const hero=batch(g)
    scene.add(hero)
    return hero
  })
  const borders=[0,1,2,3].map(foreground)
  const glow=lightPools(heroes,borders)
  const right=borders[0].clone()
  scene.add(...borders,right)
  const loose=group(),rng=randomSequence(913)
  for(let j=0;j<33;j++){
    const x=rng()*24-12,y=rng()*1.28-5.926
    const s=.051+rng()*.124
    if(j%7===1)star(loose,x,y,.33,.297,coral)
    else ball(loose,[0xf3ab89,0xffbf7f,0xffebb4][j%3],x,y,.23,s,.59*s,s*.51,7)
  }
  const gravel=batch(loose)
  scene.add(gravel)
  let prev=0
  function draw(renderer,t,w,h,level=0){
    const aspect=w/h,width=aspect*12,portrait=aspect<1.08
    if(width!==prev){
      prev=width
      camera.left=-width/2
      camera.right=width/2
      camera.updateProjectionMatrix()
    }
    const points=oceanSpots(w,h)
    for(let i=0;i<heroes.length;i++){
      const hero=heroes[i]
      hero.visible=!level||level===i+1
      const [x,y]=points[i]
      const s=level?Math.min(1.67,width*.091):Math.min(1.195,width/(portrait?10.94:17.81))
      hero.scale.setScalar(s)
      hero.position.set((level?(i===1?.366:-.363):x/100-.5)*width,
        (level?-1.05:(.5-y/100)*12)-(i===0?1.23:1.39)*s,0)
      hero.rotation.set(.219+.012*sin(t*.75+i),.028*sin(t*.673+i),0)
    }
    for(let j=0;j<borders.length;j++)borders[j].visible=j===level
    const left=borders[level]
    const scale=Math.min(1.37,width*.089)
    left.position.set((level===1||level===3?.414:-.432)*width,-6.19,3)
    left.rotation.z=.038*sin(t*.81)
    left.scale.setScalar(scale*(level?1.38:1))
    right.visible=!level
    right.position.set(.479*width,-6.28,3.26)
    right.rotation.y=2.96
    right.rotation.z=.043*sin(t*.79+1)
    right.scale.setScalar(scale*.813)
    glow(t)
    water(t,aspect,level)
    swim(t,width,level)
    bubble(t,width,heroes)
    sparkle(t,width,heroes)
    renderer.render(scene,camera)
  }
  function dispose(){
    const resources=new Set()
    scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose()
      if(o.isMesh){
        resources.add(o.geometry)
        resources.add(o.material)
        if(o.material.map)resources.add(o.material.map)
      }
    })
    for(const resource of resources)resource.dispose()
    scene.clear()
  }
  return {draw,dispose}
}
