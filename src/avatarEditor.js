import * as T from 'three'
import {avatarIcon, eyeLabels, hairs, normalizeAvatar, outfits, skins} from './avatar.js'
import {normalizeName} from './profile.js'
import {createPlayer} from './characters.js'
import {ball, batch, cyl, group} from './shapes.js'
import {icon} from './icons.js'
import './avatarEditor.css'

const picture=(body,box='0 0 64 44')=>'<svg class="ae-picture" aria-hidden="true" viewBox="'+box+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'

function eyes(index){
  const shape=[
    '<ellipse rx="7.4" ry="9.7" fill="#40242c"/><ellipse cy="1" rx="5.5" ry="7.4" fill="#a35d37"/><ellipse cy="-1" rx="4.7" ry="6.6" fill="#271c23"/><circle cx="-2" cy="-4" r="2.7" fill="#fff"/><circle cx="2" cy="3" r="1.4" fill="#fff"/>',
    '<circle r="5.5" fill="#38212a"/><circle cx="-1.5" cy="-2" r="1.6" fill="#fff"/>',
    '<path d="M-6 2 Q0 -7 6 2" stroke="#38212a" stroke-width="4.6"/>'
  ][index]
  return picture('<ellipse cx="32" cy="22" rx="31" ry="21" fill="#ffdbad"/>'+
    [16,48].map(x=>'<g transform="translate('+x+' 21)">'+shape+'</g>').join('')+
    '<path d="M28 29q4 5 8 0" stroke="#9d503f" stroke-width="2.4"/><path d="M8 29l3 1m42 0 3-1" stroke="#ff9882" stroke-width="5"/>')
}

function clothing({color},index){
  const detail=[
    '<path d="M18 8 13 13 6 9l6-5 6-2m12 6 5 5 7-4-6-5-6-2" fill="#fff0c2"/><path d="M11 35h26" stroke="#ffb061" stroke-width="2.5"/><path d="M24 21v7m-4-4h8" stroke="#fff8e7" stroke-width="5"/><circle cx="24" cy="24" r="2.7" fill="#ffb530"/>',
    '<path d="M15 5l9 9 9-9M14 24h20M12 32h24" stroke="#fffdf2" stroke-width="4"/><path d="M17 10l7 4 7-4v9l-7-3-7 3Z" fill="#ff634a" stroke="#aa4827" stroke-width="1.4"/>',
    '<path d="M24 11v25m-11-9h7m8 0h7" stroke="#fdf4cf" stroke-width="2.5"/><path d="m14 4 10 8 10-8-3 10-7 3-7-3Z" fill="#ffce4a"/><path d="M9 34h30v5H9z" fill="#ac633d"/>'
  ][index]
  return picture('<path d="M17 2q7 8 14 0l7 3 8 8-6 8-5-3 4 20q-15 5-30 0l4-20-5 3-6-8 8-8Z" stroke="#844623" stroke-width="2.4" fill="'+color+'"/>'+detail,'0 0 48 44')
}

function choices(part,label,options){
  return '<div class="ae-row ae-'+part+'" role="group" aria-label="'+label+'"><b>'+label+'</b>'+
    options.map(({value,label:caption,body})=>'<button type="button" data-part="'+part+'" data-value="'+value+'" aria-label="'+caption+'" title="'+caption+'">'+body+'</button>').join('')+'</div>'
}

function editorMarkup(first){
  const genders=['girl','boy'].map((value,index)=>{
    const label=index?'男孩':'女孩'
    return {value,label,body:avatarIcon({...normalizeAvatar({}),gender:value})+label}
  })
  const swatches=(colors,part,labels)=>colors.map((color,value)=>({
    value,label:labels[value]+part,body:'<span class="ae-swatch" style="--ae-tone:'+color+'"></span>'
  }))
  const eyeOptions=eyeLabels.map((label,value)=>({value,label,body:eyes(value)+'<span>'+label+'</span>'}))
  const clothes=outfits.map((item,value)=>({value,label:item.name,body:clothing(item,value)+'<span>'+item.name+'</span>'}))
  const arrow=picture('<path d="M27 8 13 21l14 13M14 21h11q11 0 11 11" stroke="#0d8576" stroke-width="5"/>','0 0 46 42')
  return '<form class="ae-form" novalidate>'+
    '<div class="ae-heading"><h2 id="ae-title" autofocus tabindex="-1">'+icon('paw')+(first?'创建角色':'我的装扮')+'</h2>'+
      (first?'':'<button type="button" class="ae-close" aria-label="取消">'+icon('close')+'</button>')+'</div>'+
    '<div class="ae-stage"><div class="ae-cloud"></div><div class="ae-cloud"></div>'+
      '<canvas aria-label="角色预览，左右滑动可以转身"></canvas>'+
      '<button type="button" class="ae-left" aria-label="向左转身">'+arrow+'</button>'+
      '<button type="button" class="ae-right" aria-label="向右转身">'+arrow+'</button></div>'+
    '<div class="ae-nick"><label for="avatar-nickname">昵称</label>'+
      '<input id="avatar-nickname" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" enterkeyhint="done" aria-describedby="ae-hint">'+
      '<p id="ae-hint" aria-live="polite"></p></div>'+
    '<div class="ae-choices">'+choices('gender','角色',genders)+
      choices('skin','肤色',swatches(skins,'肤色',['第一种','第二种','第三种']))+
      choices('hair','发色',swatches(hairs,'发色',['第一种','第二种','第三种']))+
      choices('eyes','眼睛',eyeOptions)+choices('outfit','衣服',clothes)+'</div>'+
    '<button type="submit" class="ae-save">'+icon(first?'star':'check')+(first?'上岛啦！':'保存装扮')+'</button></form>'
}

// The dais is one batch with its own geometry and material. The island's
// shared primitive meshes never belong to the preview's disposal routine.
function meadow(){
  const g=group()
  cyl(g,0xffc05a,0,-.143,0,.938,.91,.14,48)
  cyl(g,0xffefaa,0,-.086,0,.967,.935,.066,48)
  cyl(g,0x78bc50,0,-.043,0,.989,.972,.072,48)
  cyl(g,0xb9e567,0,-.014,0,.962,.991,.034,48)
  ball(g,0x9dd05a,.032,.003,0,.636,.013,.425,24)
  ball(g,0x81b954,.015,.012,.02,.414,.01,.281,24)
  for(const [x,z,r,color] of [[-.695,.284,.115,0xfff8d5],[.67,.258,.099,0xff8a8c],[.8,-.11,.068,0xfff8d5],[-.397,.685,.061,0xffb962]]){
    for(let k=0;k<5;k++){
      const a=2*Math.PI*k/5
      ball(g,color,x+Math.cos(a)*.58*r,.05+Math.sin(a)*r*.52,z-.19*r*Math.sin(a),r*.44,r*.45,r*.345)
    }
    ball(g,0xffb82d,x,.06,z+.029,r*.43)
    for(const s of [-1,1])ball(g,0x43a34e,x+s*r*.86,.032,z-.046,r*.6,r*.28,r*.3).rotation.z=s*.48
  }
  return batch(g)
}

function dispose(root){
  const materials=new Set()
  root.traverse(node=>{
    if(!node.isMesh)return
    node.geometry.dispose()
    materials.add(node.material)
  })
  for(const material of materials)material.dispose()
}

function makePreview(stage){
  const canvas=stage.querySelector('canvas')
  let renderer
  try{
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  }catch{
    // Tablets that have reached their WebGL context limit can still edit.
    stage.classList.add('ae-flat')
    const portrait=document.createElement('div')
    canvas.replaceWith(portrait)
    return {select(profile){portrait.innerHTML=avatarIcon(profile)},destroy(){}}
  }

  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
  const key=new T.DirectionalLight(0xfff3df,2.02)
  key.position.set(-3,5,4)
  const rim=new T.DirectionalLight(0xfff7e2,.75)
  rim.position.set(3,3,-4)
  scene.add(key,rim,new T.HemisphereLight(0xfffbf5,0xffdfc3,1.76),meadow())
  camera.position.set(0,2.92,5.7)
  camera.lookAt(0,.92,0)
  let model,frame,last=0,target=0,angle=0,drag=null,hop=0
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    const height=Math.max(2.88,2.24*h/w),width=height*w/h
    Object.assign(camera,{top:height/2,bottom:-height/2,left:-width/2,right:width/2})
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
    renderer.setSize(w,h,false)
  }
  function paint(now){
    frame=requestAnimationFrame(paint)
    if(!model||now-last<32)return
    last=now
    angle+=(target-angle)*(drag||reduced?1:.34)
    model.rotation.y=angle
    const jump=!reduced&&now<hop
    model.userData.update(jump?(now-hop+330)/1000:now/1000,false,jump)
    renderer.render(scene,camera)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  frame=requestAnimationFrame(paint)

  // Drag to inspect the backpack, or tap the arrows a quarter-turn at a time.
  canvas.onpointerdown=ev=>{
    if(!ev.isPrimary||ev.button!==0)return
    canvas.setPointerCapture(ev.pointerId)
    drag={id:ev.pointerId,x:ev.clientX,angle}
  }
  canvas.onpointermove=ev=>{
    if(drag?.id===ev.pointerId)target=drag.angle+(ev.clientX-drag.x)*Math.PI*2/canvas.clientWidth
  }
  canvas.onpointerup=ev=>{
    if(drag?.id===ev.pointerId&&Math.abs(ev.clientX-drag.x)<6)hop=performance.now()+330
    drag=null
  }
  canvas.onlostpointercapture=()=>{drag=null}
  stage.querySelector('.ae-left').onclick=()=>{target-=Math.PI/2}
  stage.querySelector('.ae-right').onclick=()=>{target+=Math.PI/2}
  return {
    select(profile){
      if(model){scene.remove(model);dispose(model)}
      model=createPlayer(profile)
      scene.add(model)
      target=angle=0
      hop=0
    },
    destroy(){
      cancelAnimationFrame(frame)
      observer.disconnect()
      dispose(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}

export function openAvatarEditor({profile,first=false,onSave,onCancel}){
  const draft=normalizeAvatar(profile)
  const dialog=document.createElement('dialog')
  dialog.className='avatar-editor'
  dialog.setAttribute('aria-labelledby','ae-title')
  dialog.innerHTML=editorMarkup(first)
  document.body.append(dialog)
  const input=dialog.querySelector('#avatar-nickname')
  const hint=dialog.querySelector('#ae-hint')
  const buttons=dialog.querySelectorAll('button[data-part]')
  input.value=normalizeName(profile?.name)||'小岛主'
  const validate=()=>{
    const name=normalizeName(input.value)
    hint.textContent=name?'只用昵称，别填真名哦':'请填 1～6 个文字、字母或数字'
    input.setAttribute('aria-invalid',String(!name))
    return name
  }
  validate()
  dialog.showModal()
  const preview=makePreview(dialog.querySelector('.ae-stage'))
  function update(){
    for(const btn of buttons){
      const {part,value}=btn.dataset
      btn.setAttribute('aria-pressed',String(String(draft[part])===value))
    }
    preview.select(draft)
  }
  update()
  let closed=false
  function close(){
    if(closed)return
    closed=true
    preview.destroy()
    dialog.close()
    dialog.remove()
  }
  function cancel(){
    if(!first&&!closed){close();onCancel?.()}
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();cancel()})
  dialog.addEventListener('keydown',event=>event.stopPropagation())
  dialog.querySelector('.ae-close')?.addEventListener('click',cancel)
  for(const btn of buttons){
    btn.onclick=()=>{
      const {part,value}=btn.dataset
      draft[part]=part==='gender'?value:Number(value)
      update()
    }
  }
  input.addEventListener('input',e=>{if(!e.isComposing)validate()})
  input.addEventListener('compositionend',validate)
  input.addEventListener('focus',()=>input.select())
  dialog.querySelector('form').onsubmit=ev=>{
    ev.preventDefault()
    const name=validate()
    if(!name){input.focus();return}
    if(!closed){close();onSave({...draft,name})}
  }
  return {close}
}
