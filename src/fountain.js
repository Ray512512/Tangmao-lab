import * as T from 'three'
import {group,mesh,ball,cyl,batch,TAU,randomSequence} from './shapes.js'

const {sin,cos,PI}=Math
const pearl=0xfffafa,stone=0xc7d8ec,ivory=0xfff3df,marble=0xedefff,shade=0x8aa8cd
const sun=0xffcd37,gold=0xe89a2b,light=0xffec8b,teal=0x138ea9
const waterY=.453, jets=6, spout=.682, reach=1.383

function bead(g,c,x,y,z,w,h=w,d=w,n=9){
  return ball(g,c,x,y,z,w,h,d,n)
}

function trim(g,c,y,r,d,n=34){
  const ring=mesh(g,new T.TorusGeometry(r,d,7,n),c,0,y,0)
  ring.rotation.x=PI/2
  return ring
}

function star(g,x,y,z,r,c=sun){
  const path=new T.Shape()
  for(let j=0;j<10;j++){
    const a=j*PI/5,w=r*(j%2?.499:1)
    if(j)path.lineTo(w*sin(a),w*cos(a))
    else path.moveTo(0,w)
  }
  path.closePath()
  return mesh(g,new T.ExtrudeGeometry(path,{depth:r*.125,bevelThickness:r*.189,bevelSize:r*.111,bevelSegments:2}),c,x,y,z)
}

// Taper a curved lock or feather along its own centre line.
function sweep(g,c,keys,r,end=.2,n=12){
  const curve=new T.CatmullRomCurve3(keys.map(v=>new T.Vector3(...v)))
  const tube=new T.TubeGeometry(curve,n,r,7)
  const pos=tube.attributes.position,point=new T.Vector3()
  for(let i=0;i<=n;i++){
    curve.getPointAt(i/n,point)
    const s=end+(1-end)*Math.pow(1-(i/n)**2,.734)
    for(let j=i*8;j<(i+1)*8;j++){
      pos.setXYZ(j,point.x+(pos.getX(j)-point.x)*s,point.y+(pos.getY(j)-point.y)*s,point.z+(pos.getZ(j)-point.z)*s)
    }
  }
  tube.computeVertexNormals()
  return mesh(g,tube,c)
}

function basin(g){
  cyl(g,shade,0,.096,0,1.834,1.896,.182,64)
  cyl(g,stone,0,.259,0,1.821,1.761,.283,64)
  trim(g,marble,.147,1.844,.057,62)
  trim(g,gold,.219,1.789,.027,62)
  trim(g,teal,.352,1.817,.039,62)
  trim(g,pearl,.449,1.779,.118,64)
  trim(g,light,.504,1.667,.027,64)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    const jewel=bead(g,i%3?marble:sun,1.79*sin(a),.292,1.79*cos(a),.062,.055,.036,6)
    jewel.rotation.y=a
  }
  // Fluted pedestal, partly submerged.
  cyl(g,shade,0,.527,0,.578,.672,.168,32)
  cyl(g,stone,0,.771,0,.431,.514,.458,32)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    bead(g,marble,.45*sin(a),.764,.45*cos(a),.082,.243,.082,7)
  }
  trim(g,ivory,.606,.565,.072)
  trim(g,gold,.981,.505,.037)
  cyl(g,marble,0,1.045,0,.62,.556,.126,36)
  trim(g,pearl,1.095,.587,.069)
  for(let i=0;i<jets;i++){
    const nozzle=group(g)
    nozzle.rotation.y=(i+.5)*TAU/jets
    bead(nozzle,gold,0,.843,.561,.102,.107,.171)
    bead(nozzle,sun,0,.853,spout,.089,.101,.081)
    bead(nozzle,teal,0,.924,spout,.064,.047,.064)
  }
}

function gown(g){
  const profile=[[.01,1.154],[.427,1.139],[.622,1.181],[.654,1.253],[.559,1.395],
    [.461,1.634],[.378,1.835],[.299,2.058],[.322,2.226],[.385,2.446],[.29,2.534],[.132,2.594]]
  const robe=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),64)
  const pos=robe.attributes.position,tints=[]
  for(let j=0;j<pos.count;j++){
    const y=pos.getY(j),a=Math.atan2(pos.getX(j),pos.getZ(j))
    const fold=cos(9*a+1.56*y),s=1+.111*fold*Math.max(0,2.206-y)
    pos.setXYZ(j,pos.getX(j)*s+.082*(2.2-y),y+.028*fold*(2.206-y),pos.getZ(j)*s*.859)
    const color=new T.Color(y<1.229?sun:pearl)
    color.multiplyScalar(.894+.101*fold)
    tints.push(...color.toArray())
  }
  robe.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  robe.computeVertexNormals()
  mesh(g,robe,0xffffff)
  trim(g,sun,2.065,.299,.043).scale.y=.874
  bead(g,teal,0,2.071,.282,.084,.119,.055)
  bead(g,ivory,0,2.617,0,.175,.204,.15)
  for(const s of [-1,1]){
    // Gathered sleeves and two hands cupping a little star.
    bead(g,marble,s*.361,2.412,0,.167,.164,.164)
    sweep(g,marble,[[s*.346,2.438,0],[s*.476,2.251,.181],[s*.394,2.183,.36]],.144,.797,8)
    sweep(g,ivory,[[s*.398,2.195,.349],[s*.289,2.249,.514],[s*.145,2.336,.589]],.096,.838,8)
    bead(g,sun,s*.243,2.274,.54,.108,.105,.091)
    bead(g,ivory,s*.137,2.314,.614,.135,.083,.109).rotation.z=-.317*s
  }
  star(g,0,2.502,.696,.24).rotation.set(-.528,0,-.083)
}

function wings(g){
  for(const s of [-1,1]){
    const wing=group(g,s*.282,2.078,-.236)
    wing.rotation.x=-.51
    for(let j=0;j<5;j++){
      const h=.892-.222*j, w=1.034-.094*j
      sweep(wing,j%2?marble:pearl,[[0,.07,0],[.271*s,.33-.098*j,0],
        [s*w*.762,h*.673-.061,0],[s*w,h,.019]],.141,.163)
    }
    for(let j=0;j<3;j++){
      const h=.542-.15*j
      sweep(wing,ivory,[[0,.045,.092],[.312*s,.203-.09*j,.093],[s*(.709-.118*j),h,.119]],.113,.062,8)
    }
  }
}

function goddess(g){
  wings(g)
  gown(g)
  const head=group(g,0,3.096,.038)
  head.rotation.set(-.376,-.061,-.092)
  const slate=0x5a5471
  bead(head,stone,0,.031,-.099,.607,.572,.529,21)
  bead(head,ivory,0,-.036,.052,.513,.479,.469,23)
  for(const s of [-1,1]){
    // Carved closed eyes with a tiny outward lash.
    sweep(head,slate,[[s*.097,-.084,.497],[s*.152,-.116,.493],
      [s*.227,-.113,.476],[s*.284,-.049,.437]],.021,.699,9)
    bead(head,0xffb090,s*.296,-.146,.414,.063,.036,.026)
    bead(head,ivory,s*.503,-.052,.051,.092,.119,.077)
    bead(head,sun,s*.494,-.156,.121,.068,.106,.063)
    // Long flowing curls passing behind the raised arms.
    sweep(head,stone,[[s*.395,.201,-.032],[s*.513,-.33,-.135],[s*.401,-.719,-.274],
      [s*.541,-.969,-.315],[s*.416,-1.206,-.349]],.189,.036,18)
    sweep(head,marble,[[s*.392,.238,.172],[s*.52,-.086,.213],[s*.458,-.409,.131],
      [s*.586,-.699,.129],[s*.531,-.886,.178]],.112,.04,17)
    sweep(head,marble,[[-.113,.45,.197],[s*.219,.322,.387],[s*.431,.211,.284],
      [s*.518,.012,.203]],.141,.159)
    for(let i=0;i<3;i++){
      const sprig=group(head,s*(.421-.109*i),.339+.061*i,.308+.047*i)
      sprig.rotation.z=-s*(.827-.165*i)
      bead(sprig,sun,0,0,0,.047,.109,.042)
    }
  }
  sweep(head,slate,[[-.072,-.209,.482],[0,-.235,.478],[.072,-.209,.482]],.014,.9,7)
  star(head,0,.451,.424,.127)
  const halo=trim(g,sun,4.015,.499,.043,42)
  halo.rotation.x-=.073
  halo.position.z=-.066
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    bead(g,light,.5*sin(a),4.015+.036*cos(a),.5*cos(a)-.066,.061)
  }
}

// The free surface shows a circular wave under each landing jet.
function water(root){
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},night:{value:0},glow:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float time,glow,night;
      void main(){
        float r=length(p);
        float a=atan(p.x,p.y);
        float wave=sin(15.*r-4.2*time+1.3*sin(a*7.-1.24*time));
        float edge=1.-smoothstep(1.48,1.68,r);
        vec3 c=mix(vec3(.01,.41,.71),vec3(.041,.84,.785),smoothstep(.56,1.64,r+.06*wave));
        c+=vec3(.035,.054,.062)*wave;
        c+=vec3(.26,.23,.188)*(1.-smoothstep(.005,.026,abs(r-1.61+.016*wave)));
        c*=.69+.31*edge;
        float d=mod(a+3.14159265,6.2831853/${jets.toFixed(1)})-3.14159265/${jets.toFixed(1)};
        float splash=length(vec2(r*sin(d),r*cos(d)-${reach}));
        float u=fract(1.48*time);
        float foam=1.-smoothstep(.04,.17,splash);
        float ring=(1.-smoothstep(.006,.029,abs(splash-.068-.24*u)))*(1.-u);
        c+=vec3(.494,.464,.401)*(foam+ring);
        c+=glow*vec3(.102,.14,.18);
        gl_FragColor=vec4(mix(c,c*vec3(.43,.7,.9),night),1.);
        #include <colorspace_fragment>
      }`
  })
  mesh(root,new T.CircleGeometry(1.704,64),material,0,waterY,0).rotation.x=-PI/2
  return material.uniforms
}

function streams(root){
  // Constant horizontal speed and a quadratic drop give a ballistic arc.
  const path=new T.QuadraticBezierCurve3(
    new T.Vector3(0,.954,spout),new T.Vector3(0,2.118,(spout+reach)/2),new T.Vector3(0,waterY,reach))
  const arcs=group(),tube=new T.TubeGeometry(path,23,.039,7)
  const streak=new T.TubeGeometry(path,23,.016,5)
  for(let i=0;i<jets;i++){
    const jet=group(arcs)
    jet.rotation.y=(i+.5)*TAU/jets
    mesh(jet,tube,0x38e2f8)
    mesh(jet,streak,0xdeffff,.012,.01,.027)
    bead(jet,0xbffeff,0,waterY,reach,.109,.071,.109)
  }
  const arc=batch(arcs)
  arc.castShadow=arc.receiveShadow=false
  root.add(arc)
  const spray=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial(),jets*6)
  spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
  spray.boundingSphere=new T.Sphere(new T.Vector3(0,1.04,0),1.94)
  for(let i=0;i<spray.count;i++)spray.setColorAt(i,new T.Color(i%2?0x8cffff:0xf1ffff))
  root.add(spray)
  const tmp=new T.Object3D()
  return (t,glow)=>{
    arc.material.emissive.setRGB(.012+.124*glow,.164+.181*glow,.223+.221*glow)
    for(let i=0;i<jets;i++){
      const a=(i+.5)*TAU/jets
      for(let j=0;j<6;j++){
        const u=(t*1.48+j/3+i*.429)%1
        let x,y,z,r
        if(j<3){
          path.getPoint(u,tmp.position)
          x=0;y=tmp.position.y;z=tmp.position.z
          r=.039+.018*sin(PI*u)
        }else{
          const d=j*TAU/3+.537*i
          x=.226*cos(d)*u
          y=waterY+.041+4*u*(1-u)*(.152+.104*sin(j*3.445+i))
          z=reach+.21*sin(d)*u
          r=.046*(1-u*.61)
        }
        tmp.position.set(cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x)
        tmp.scale.set(r,r*1.21,r)
        tmp.updateMatrix()
        spray.setMatrixAt(i*6+j,tmp.matrix)
      }
    }
    spray.instanceMatrix.needsUpdate=true
  }
}

function sparkles(root){
  const shape=new T.Shape()
  shape.moveTo(0,1)
  for(let j=1;j<8;j++){
    const a=j*PI/4,r=j%2?.269:1
    shape.lineTo(r*sin(a),r*cos(a))
  }
  shape.closePath()
  const spark=new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({side:T.DoubleSide}),32)
  spark.instanceMatrix.setUsage(T.DynamicDrawUsage)
  spark.boundingSphere=new T.Sphere(new T.Vector3(0,2.42,0),2.72)
  const tmp=new T.Object3D(),rng=randomSequence(725)
  const motes=Array.from({length:spark.count},(_,i)=>{
    spark.setColorAt(i,new T.Color(i%3?0xfffaad:0xffffff))
    return {a:rng()*TAU,d:.938+.724*rng(),phase:rng(),speed:.294+.273*rng()}
  })
  root.add(spark)
  return (t,glow)=>{
    spark.count=8+Math.round(24*glow)
    for(let j=0;j<spark.count;j++){
      const {a,d,phase,speed}=motes[j],u=(speed*t+phase)%1
      const angle=a+.6*u+.29*t
      const h=j<6 ? .664+.439*u : .833+u*3.32
      tmp.position.set(d*sin(angle),h,d*cos(angle))
      const r=(.067+.075*glow)*sin(PI*u)**2*(.748+.252*sin(7*t+j))
      tmp.rotation.set(-.634,0,.25*sin(3*t)+u)
      tmp.scale.set(.765*r,r,1)
      tmp.updateMatrix()
      spark.setMatrixAt(j,tmp.matrix)
    }
    spark.instanceMatrix.needsUpdate=true
  }
}

export function buildFountain(scene,x,z){
  const root=group(scene,x,0,z)
  root.name='wish-fountain'
  const still=group()
  basin(still)
  goddess(still)
  const sculpture=batch(still)
  sculpture.material.roughness=.693
  root.add(sculpture)
  const surface=water(root),spray=streams(root),gleam=sparkles(root)
  function update(t,glow=0,night=0){
    surface.night.value=night
    surface.time.value=t
    surface.glow.value=glow
    sculpture.material.emissive.setRGB(.21*glow,.117*glow,.016*glow)
    spray(t,glow)
    gleam(t,glow)
  }
  update(0)
  return {update}
}
