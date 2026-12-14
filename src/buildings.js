import * as THREE from 'three'
import { mesh as part, group, box, ball, cyl } from './shapes.js'

// Both houses use the same wooden fittings, stamped paw prints and rolled roof tiles.
const cream = '#fff2ca', plaster = '#ffe2a8', lightWood = '#efa860'
const wood = '#b2653e', bark = '#86432e', caramel = '#d58342'
const aqua = '#34c2bb', teal = '#197f83', glass = '#ffbe52', sun = '#ffcf36'

function bead(parent, color, x, y, z, w, h = w, d = w, n = 8) {
  return ball(parent, color, x, y, z, w, h, d, n)
}

function round(parent, color, x, y, z, r, h, n = 16, base = r) {
  return cyl(parent, color, x, y, z, r, base, h, n)
}

function disk(parent, c, x, y, z, r, d) {
  const face = round(parent, c, x, y, z, r, d, 28)
  face.rotation.x = Math.PI / 2
  return face
}

function ring(parent, c, x, y, z, r, tube) {
  const geo = new THREE.TorusGeometry(r, tube, 7, 28)
  return part(parent, geo, c, x, y, z)
}

function relief(parent, c, x, y, z, shape, depth, bevel = 0) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 8, bevelEnabled: !!bevel, bevelSegments: 2,
    bevelSize: bevel, bevelThickness: bevel,
  })
  return part(parent, geo, c, x, y, z)
}

function paw(parent, x, y, z, radius, color) {
  const stamp = group(parent, x, y, z)
  stamp.scale.setScalar(radius)
  bead(stamp, color, 0, -.32, 0, .62, .47, .15, 12)
  for (const s of [-1,1]) {
    bead(stamp, color, .66*s, .19, 0, .21, .27, .13).rotation.z = -.44*s
    bead(stamp, color, .245*s, .58, 0, .215, .28, .13).rotation.z = -.15*s
  }
}

// A curved sheet sampled over a grid. Down-slope crossed with across-slope points out.
function sheet(parent, color, cols, rows, sample) {
  const pos = [], uv = [], index = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const p = sample(i / cols, j / rows, i, j)
      pos.push(...p)
      uv.push(i / cols, j / rows)
      const k = j * (cols + 1) + i
      if (i && j) index.push(k-cols-2, k-1, k, k-cols-2, k, k-cols-1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return part(parent, geo, color)
}

// Rolled ceramic rows overlap slightly. The lower lip of each tile flares away
// from the roof surface and the broad centre bows up to catch the sunlight.
function shingles(parent, project, colors, rows, columns) {
  const span = [0,.018,.085,.5,.915,.982,1]
  const bevel = [-.065,.052,.085,.103,.085,.052,-.065]
  sheet(parent, colors[0], 2, 20, (u,v) => project(u, v, 0))
  for (let j = 0; j < rows; j++) {
    const count = typeof columns === 'function' ? columns(j) : columns
    for (let i = 0; i < count; i++) {
      const color = colors[1 + (i*7 + j*5 + i*j) % (colors.length-1)]
      sheet(parent, color, 6, 6, (a,b,iu,iv) => {
        const u = span[iu], v = span[iv]
        const bulge = 4*u*(1-u)
        const across = (i + .5 + (u-.5) * (1 - .07*(2*v-1)**8)) / count
        const down = (j + v * (1 + .085*bulge)) / rows
        const lift = Math.min(bevel[iu], bevel[iv]) + .034*bulge + .058*v
        return project(across, down, lift)
      })
    }
  }
}

function gable(parent) {
  const z0 = -1.95, z1 = 1.47
  const height = t => 4.04 - 2.03 * (3*t*t - 2*t*t*t)
  const pitch = (t, lift) => {
    const angle = Math.atan(2.03 * 6*t*(1-t) / 2.38)
    return [2.38*t + lift*Math.sin(angle), height(t) + lift*Math.cos(angle)]
  }
  // The plaster wall extends all the way under the curved gable.
  const wall = new THREE.Shape()
  wall.moveTo(-2.02, .12)
  for (let i = -17; i <= 17; i++) wall.lineTo(2.38*i/20, height(Math.abs(i/20))-.07)
  wall.lineTo(2.02, .12)
  relief(parent, plaster, 0, 0, -1.57, wall, 2.65, .045)

  const barge = new THREE.Shape()
  for (let i = -20; i <= 20; i++) {
    const [x,y] = pitch(Math.abs(i/20), -.026)
    if (i===-20) barge.moveTo(-x,y)
    else barge.lineTo(Math.sign(i)*x,y)
  }
  for (let i = 20; i >= -20; i--) {
    const [x,y] = pitch(Math.abs(i/20), -.215)
    barge.lineTo(Math.sign(i)*x,y)
  }
  relief(parent, cream, 0, 0, z0+.04, barge, z1-z0-.071, .035)
  for (const s of [-1,1]) {
    shingles(parent, (u,v,h) => {
      const [x,y] = pitch(v,h)
      return [s*x, y, z0 + (z1-z0)*(s === 1 ? 1-u : u)]
    }, ['#ac4435','#ef5342','#fa6149','#ff7357','#f95d4b','#ff7357','#ff8161'], 6, 6)
    box(parent, wood, s*2.12, 1.86, -.23, .19, .16, 3.12, .055)
    for (const z of [-1.51,1.01]) {
      box(parent, wood, s*2.075, 1.69, z, .46, .14, .16, .042).rotation.z = s*.93
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = z0 + (i+.5)*(z1-z0)/6
    round(parent, i%2 ? '#ff7958' : '#f5664f', 0, 4.12, z, .185, .573, 14).rotation.x = Math.PI/2
  }
  bead(parent, '#ff8a62', 0, 4.12, z1, .184,.184,.058,12)
  // Staggered chimney courses and three little cotton puffs.
  const chimney = group(parent, -1.38, 3.48, -.73)
  box(chimney, wood, 0, 0, 0, .53, 1.69, .51, .045)
  for (let i = 0; i < 4; i++) {
    const y = .04 + i*.198
    box(chimney, i%2 ? '#d98451' : '#d5764d', 0, y, 0, .56,.193,.54,.024)
    box(chimney, '#ec9e66', i%2 ? -.13 : .13, y, .266, .273,.182,.044,.018)
  }
  box(chimney, cream, 0,.84,0, .71,.23,.69,.065)
  box(chimney, bark, 0,.956,0, .43,.025,.40,.01)
  for (const [x,y,r] of [[0,1.06,.115],[-.09,1.3,.168],[-.26,1.56,.107]]) {
    bead(chimney, '#fff7e6', x,y,0,r,r*.95,r,12)
  }
}

function door(parent) {
  function arch(c, w, z, bevel) {
    const shape = new THREE.Shape()
    shape.moveTo(-w,.22)
    shape.lineTo(-w,1.40)
    shape.absarc(0,1.40,w,Math.PI,0,true)
    shape.lineTo(w,.22)
    relief(parent, c, 0,0,z,shape,.08,bevel)
  }
  arch(wood,.674,1.11,.046)
  arch(cream,.615,1.19,.035)
  arch(teal,.538,1.24,.022)
  arch(aqua,.491,1.283,.024)
  for (let i = -2; i <= 2; i++) {
    const x = i*.178, h = 1.14 + Math.sqrt(.49**2-x*x)
    box(parent, '#29a8a6', x,.24+h/2,1.387, .014,h,.009)
  }
  disk(parent, teal, 0,1.401,1.393, .322,.043)
  ring(parent, '#ffdb66', 0,1.401,1.435,.294,.034)
  paw(parent, 0,1.40,1.452,.24,cream)
  disk(parent, wood,.336,.87,1.411,.102,.045)
  bead(parent, sun,.336,.87,1.486,.093,.093,.092,12)
  // Limestone steps and a woven doormat.
  box(parent,'#cea074',0,.068,1.54,1.90,.136,.83,.058)
  box(parent,'#ffd9a3',0,.17,1.414,1.63,.151,.66,.046)
  box(parent,wood,0,.255,1.549,.98,.028,.336,.013)
  box(parent,lightWood,0,.27,1.549,.89,.014,.264)
}

function flowerBox(parent, x) {
  const planter = group(parent,x,.671,1.307)
  box(planter,wood,0,-.083,0,.931,.29,.366,.046)
  box(planter,lightWood,0,.002,0,1.019,.124,.421,.031)
  for (const i of [-1,1]) box(planter,caramel,i*.298,-.099,.194,.063,.206,.043,.011)
  for (let i = 0; i < 5; i++) {
    bead(planter,i%2?'#54ac58':'#86c953',(i-2)*.196,.086,.033,.161,.124,.141)
  }
  for (let i = -1; i <= 1; i++) {
    const flower = group(planter,i*.32,.177+(i===0 ? .069 : 0),.157)
    flower.rotation.x = -.44
    const color = [cream,'#ff635f','#ffec5e'][i+1]
    for (let p = 0; p < 5; p++) {
      const a = p*Math.PI*2/5
      bead(flower, color, Math.sin(a)*.075,Math.cos(a)*.075,0,.06,.075,.042).rotation.z = -a
    }
    bead(flower, i===1?'#ff9732':'#ffbf2a',0,0,.036,.057,.057,.035)
  }
}

export function cottage() {
  const house = new THREE.Group()
  house.name = 'cottage'
  gable(house)
  box(house, wood,0,.176,-.24,4.21,.335,2.815,.088)
  for (let i = -3; i <= 3; i++) {
    box(house,i%2?'#d49361':'#ecae71',i*.602,.189,1.13,.595,.34,.175,.047)
  }
  // Round loft window with inset glass and a gold crossbar.
  disk(house, wood,0,2.843,1.156,.527,.107)
  disk(house, glass,0,2.843,1.216,.414,.070)
  ring(house, cream,0,2.843,1.235,.447,.079)
  box(house, cream,0,2.843,1.269,.758,.068,.068,.019)
  box(house, cream,0,2.843,1.269,.068,.758,.067,.019)
  for (const s of [-1,1]) {
    const x = s*1.361
    box(house, lightWood,1.982*s,1.191,1.079,.142,1.78,.166,.034)
    box(house, wood,x,1.30,1.15,.908,1.003,.104,.049)
    box(house, cream,x,1.305,1.216,.839,.917,.105,.048)
    box(house, glass,x,1.305,1.27,.683,.755,.047,.02)
    box(house, cream,x,1.305,1.31,.047,.774,.056,.018)
    box(house, cream,x,1.366,1.31,.717,.055,.053,.017)
    for (const side of [-1,1]) {
      const sx = x+side*.494
      box(house,teal,sx,1.273,1.22,.156,.957,.134,.037)
      for(let k=0;k<4;k++) box(house,aqua,sx,.983+k*.21,1.297,.153,.196,.043,.016)
    }
    box(house,wood,x,1.796,1.236,1.043,.103,.218,.031)
    flowerBox(house, x)
  }
  door(house)
  return house
}

function marketRoof(parent) {
  const turquoise = ['#106c77','#18abac','#27bcba','#38c9c0','#2abfbc','#44d2c5']
  const y = v => 3.69 - 1.10*v*(1.6-.60*v)
  const w = v => 1.04 + 1.31*v
  const d = v => .02 + 1.63*v
  const centerZ = -.323
  box(parent,wood,0,2.43,centerZ,4.40,.234,3.082,.09)
  box(parent,cream,0,2.535,centerZ,4.69,.226,3.302,.089)
  for (const s of [-1,1]) {
    shingles(parent, (u,v,h) =>
      [s*(2*u-1)*w(v),y(v)+h,centerZ+s*d(v)], turquoise, 4, row => 5+row)
    shingles(parent, (u,v,h) =>
      [s*w(v),y(v)+h,centerZ-s*(2*u-1)*d(v)], turquoise, 4, row => 2+row)
    for (const end of [-1,1]) {
      const points = []
      for (let i=0; i<=6; i++) {
        const t = i/6
        points.push(new THREE.Vector3(s*w(t), y(t)+.119, centerZ+end*d(t)))
      }
      const rib = new THREE.CatmullRomCurve3(points)
      part(parent, new THREE.TubeGeometry(rib, 10, .114, 8, false), '#49d7c6')
      bead(parent,'#49d7c6',s*w(1),y(1)+.119,centerZ+end*d(1),.116)
    }
  }
  box(parent, '#30c9bb',0,3.762,centerZ,2.36,.287,.345,.14)
  for (const s of [-1,1]) box(parent,'#72e7c9',s*1.056,3.761,centerZ,.163,.334,.374,.077)
}

// Plaster portraits of the island's first two companions flank a paw-print bag.
function mascot(parent,x,cat){
  const g=group(parent,x,.106,.168)
  g.rotation.z=cat ? -.103 : .128
  const fur=cat ? '#ff9d36' : '#322638',ink='#251327'
  bead(g,fur,0,0,0,.466,.394,.237,16)
  for(const s of [-1,1]){
    if(cat){
      const ear=new THREE.Shape()
      ear.moveTo(-.139,0)
      ear.lineTo(.139,0)
      ear.lineTo(.072*s,.272)
      ear.closePath()
      const outer=relief(g,fur,s*.261,.226,-.092,ear,.153,.049)
      outer.rotation.z=-.193*s
      bead(g,'#ff8980',s*.311,.334,.084,.078,.119,.04).rotation.z=-.456*s
      for(const y of [-.044,.041])
        box(g,'#a74429',s*.408,y,.167,.247,.018,.019).rotation.z=s*y*3
    }else{
      bead(g,ink,s*.419,.044,-.028,.163,.296,.122,13).rotation.z=s*.341
      bead(g,'#ffb22f',s*.172,.187,.195,.079,.052,.043)
    }
    const eye=s*.174
    bead(g,cat ? ink : '#100b18',eye,.015,.219,.061,.085,.051,11)
    bead(g,'#ffffff',eye-.017,.041,.265,.022)
    bead(g,'#ff918b',s*.283,-.088,.174,.063,.041,.034)
    bead(g,cat?cream:'#ffce83',s*.079,-.112,.198,.147,.119,.076,11)
  }
  bead(g,ink,0,-.056,.278,.067,.046,.037)
  bead(g,'#ff7495',0,-.212,.202,.056,.074,.036)
  if(cat)for(let j=-1;j<=1;j++){
    bead(g,'#d66321',.112*j,.278,.157,.035,.104-.019*Math.abs(j),.033).rotation.z=.192*j
  }
}
function marketSign(parent){
  const g=group(parent,0,3.477,1.183)
  g.rotation.x=-.502
  for(const s of [-1,1])box(g,wood,.791*s,-.504,-.158,.133,.759,.133,.038)
  for(const [c,w,h,z] of [[teal,3.204,1.202,-.138],[sun,3.08,1.111,-.04],[cream,2.972,1.004,.033]]){
    const x=(w-h)*.5,r=h*.5-.023,plaque=new THREE.Shape()
    plaque.moveTo(-x,-r)
    plaque.lineTo(x,-r)
    plaque.absarc(x,0,r,-Math.PI/2,Math.PI/2,false)
    plaque.lineTo(-x,r)
    plaque.absarc(-x,0,r,Math.PI/2,Math.PI*1.5,false)
    plaque.closePath()
    relief(g,c,0,0,z-.062,plaque,.128,.023)
  }
  mascot(g,-.878,false)
  mascot(g,.878,true)
  ring(g,wood,0,.164,.156,.167,.044)
  const bag=new THREE.Shape()
  bag.moveTo(-.222,.102)
  bag.lineTo(.222,.102)
  bag.lineTo(.279,-.302)
  bag.lineTo(-.279,-.302)
  bag.closePath()
  relief(g,'#f96759',0,0,.135,bag,.093,.048)
  paw(g,0,-.111,.285,.197,cream)
}

function awning(parent,s){
  const w=.282
  for(let i=-2;i<=2;i++){
    const c=i%2 ? cream : '#ffb726'
    const x=1.489*s+i*w
    sheet(parent,c,5,5,(u,v)=>[
      x+w*(u-.5),2.567-.208*v*(1.41-.41*v)+.072*u*(1-u),1.132+.588*v,
    ])
    const scallop=new THREE.Shape()
    scallop.moveTo(-.124,.006)
    scallop.lineTo(.124,.006)
    scallop.lineTo(.124,-.07)
    scallop.bezierCurveTo(.124,-.236,-.124,-.236,-.124,-.07)
    scallop.closePath()
    relief(parent,c,x,2.352,1.716,scallop,.033,.017)
  }
  box(parent,lightWood,s*2.058,2.058,1.342,.092,.102,.801,.025).rotation.x=-.41
}

function storeDoor(parent){
  const g=group(parent)
  function arch(color,r,z){
    const s=new THREE.Shape()
    s.moveTo(-r,.215)
    s.lineTo(-r,1.418)
    s.absarc(0,1.418,r,Math.PI,0,true)
    s.lineTo(r,.215)
    s.closePath()
    relief(g,color,0,0,z,s,.105,.027)
  }
  arch(teal,.763,1.12)
  arch(cream,.698,1.204)
  arch('#9f3f47',.587,1.267)
  arch('#fa655c',.541,1.308)
  for(let i=-2;i<=2;i++){
    const x=i*.197,h=1.147+Math.sqrt(.527**2-x*x)
    box(g,'#e34951',x,.255+h*.5,1.444,.016,h,.012)
  }
  disk(g,'#247e8a',0,1.427,1.458,.351,.043)
  ring(g,'#ffcf53',0,1.427,1.498,.331,.046)
  paw(g,0,1.426,1.537,.246,cream)
  disk(g,bark,.343,.813,1.462,.132,.042)
  bead(g,sun,.343,.813,1.545,.114,.114,.103,11)
  for(const y of [.616,1.122])box(g,sun,-.481,y,1.468,.186,.065,.041,.017)
  box(g,wood,0,.074,1.578,2.112,.148,.836,.057)
  box(g,lightWood,0,.183,1.538,1.768,.102,.723,.047)
  box(g,teal,0,.246,1.685,1.31,.033,.446,.012)
  box(g,aqua,0,.266,1.685,1.223,.019,.362,.009)
  const stamp=group(g,0,.285,1.685)
  stamp.rotation.x=-Math.PI/2
  paw(stamp,0,0,0,.172,cream)
}

function can(g,x,y,z,c){
  const tin=group(g,x,y,z)
  round(tin,c,0,0,0,.193,.255,14)
  for(const h of [-.111,.111])round(tin,cream,0,h,0,.206,.034,14)
  bead(tin,cream,0,0,.184,.079,.047,.029)
  bead(tin,cream,-.064,0,.183,.037,.064,.019)
}

function display(parent,side){
  const x=1.389*side
  const frame=group(parent,x,0,1.139)
  box(frame,teal,0,1.27,.038,1.094,1.905,.164,.069)
  box(frame,'#89deda',0,1.284,.129,.981,1.719,.039,.018)
  box(frame,aqua,0,.378,.212,1.148,.464,.451,.073)
  box(frame,teal,0,.378,.443,.967,.282,.036,.016)
  for(let j=-1;j<=1;j++)bead(frame,cream,j*.258,.378,.466,.044)
  box(frame,lightWood,0,.635,.272,1.201,.119,.642,.051)
  box(frame,wood,0,1.213,.283,1.111,.091,.521,.041)
  if(side<0){
    can(frame,-.228,.831,.337,'#fe6c61')
    can(frame,.228,.831,.337,'#43aca9')
    can(frame,-.02,1.071,.294,'#f9982a')
    // Plush bear on the top shelf.
    const bear=group(frame,-.019,1.493,.324)
    bead(bear,'#ef963c',0,-.063,0,.203,.218,.172)
    bead(bear,'#ffb756',0,.171,.03,.271,.217,.179,13)
    for(const s of [-1,1]){
      bead(bear,'#ef963c',s*.207,.317,.024,.096)
      bead(bear,bark,s*.104,.199,.198,.033)
      bead(bear,'#ef963c',s*.268,-.066,.08,.092,.112,.091)
    }
    bead(bear,cream,0,.121,.202,.098,.071,.041)
    bead(bear,bark,0,.142,.243,.034)
  }else{
    const duck=group(frame,-.189,.842,.353)
    duck.rotation.y=-.603
    bead(duck,'#ffb218',0,0,0,.202,.145,.201)
    bead(duck,sun,0,.166,.033,.139,.131,.133)
    bead(duck,'#ff7228',0,.152,.172,.087,.052,.075)
    for(const s of [-1,1])bead(duck,bark,.064*s,.201,.136,.024)
    const toy=group(frame,.26,.883,.338)
    toy.rotation.z=-.48
    bead(toy,'#ff5765',0,0,0,.189)
    bead(toy,cream,0,0,0,.196,.126,.196)
    bead(toy,'#46a7eb',0,0,0,.201,.079,.201)
    const shirt=group(frame,0,1.626,.279)
    ring(shirt,wood,0,.27,0,.075,.019)
    for(const s of [-1,1]){
      box(shirt,wood,.164*s,.119,0,.386,.043,.052,.021).rotation.z=-.468*s
      box(shirt,'#ff738b',.266*s,.059,.025,.214,.256,.151,.061).rotation.z=.566*s
    }
    box(shirt,'#ff778f',0,-.061,.048,.471,.474,.156,.069)
    box(shirt,cream,0,-.253,.107,.455,.056,.052,.018)
    paw(shirt,0,.008,.157,.131,cream)
  }
}

export function shop(){
  const market=new THREE.Group()
  market.name='shop'
  marketRoof(market)
  marketSign(market)
  box(market,0xffe8a1,0,1.274,-.296,4.024,2.418,2.876,.083)
  box(market,teal,0,.111,-.066,4.176,.221,3.175,.076)
  for(const s of [-1,1]){
    box(market,teal,s*1.99,1.244,1.07,.192,2.337,.269,.075)
    box(market,aqua,s*1.99,1.246,1.21,.124,2.321,.102,.042)
    box(market,teal,2.015*s,1.24,-1.514,.155,2.36,.205,.055)
    box(market,wood,2.001*s,1.34,-.411,.125,1.437,1.488,.044)
    box(market,aqua,2.083*s,1.34,-.411,.073,1.314,1.308,.034)
    for(let i=-2;i<=2;i++)box(market,teal,2.126*s,1.34+i*.235,-.411,.024,.065,1.261,.011)
    display(market,s)
    awning(market,s)
  }
  storeDoor(market)
  return market
}
