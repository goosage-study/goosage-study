document.addEventListener('click',event=>{
  const figure=event.target.closest('.gallery .plate')
  if(figure)openPlate(figure)
})

const dialog=document.createElement('dialog')
dialog.className='plate-viewer'
dialog.setAttribute('aria-labelledby','plate-title')
dialog.innerHTML=`<div class="plate-head"><h2 id="plate-title"></h2>
<button type="button" class="fullscreen" aria-label="전체 화면">전체 화면</button>
<button type="button" class="close" aria-label="닫기" autofocus>×</button></div>
<div class="canvas"><img draggable="false" alt=""></div>
<div class="plate-controls">
<button type="button" aria-label="축소">−</button>
<button type="button" aria-label="화면에 맞추기" title="화면에 맞추기"></button>
<button type="button" aria-label="확대">＋</button>
<span>두 번 눌러 확대 <i>·</i> 끌어서 이동</span></div>`
document.body.append(dialog)
const canvas=dialog.querySelector('.canvas'), image=canvas.querySelector('img')
const [full,close,minus,reset,plus]=dialog.querySelectorAll('button')
const touches=new Map()
let zoom=1,x=0,y=0,fitW=1,fitH=1,ratio=1,previous,lastTap,down,fullscreenByUs=false
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))

function paint(){
  const w=fitW*zoom,h=fitH*zoom
  const dx=Math.max(0,(w-canvas.clientWidth)/2),dy=Math.max(0,(h-canvas.clientHeight)/2)
  x=clamp(x,-dx,dx)
  y=clamp(y,-dy,dy)
  image.style.width=w+'px'
  image.style.height=h+'px'
  image.style.transform='translate3d('+x+'px,'+y+'px,0)'
  reset.textContent=Math.round(zoom*100)+'%'
  minus.disabled=zoom<=1
  plus.disabled=zoom>=8
  canvas.classList.toggle('zoomed',zoom>1)
}
function fit(){
  fitW=Math.min(canvas.clientWidth,canvas.clientHeight*ratio)
  fitH=fitW/ratio
  zoom=1
  x=y=0
  paint()
}
function change(scale,at={x:0,y:0},to=at){
  const z=clamp(scale,1,8)
  x=to.x+(x-at.x)*z/zoom
  y=to.y+(y-at.y)*z/zoom
  zoom=z
  paint()
}
function point(e){
  const r=canvas.getBoundingClientRect()
  return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
}
function gesture(){
  const [a,b]=touches.values()
  if(!b)return a
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
canvas.onpointerdown=e=>{
  if(e.button!==0 || touches.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,point(e))
  previous=gesture()
  down=touches.size===1?{...previous,time:e.timeStamp}:null
  if(!down)lastTap=null
}
canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  touches.set(e.pointerId,point(e))
  const next=gesture()
  if(down && Math.hypot(next.x-down.x,next.y-down.y)>7)down=null
  change(next.d?zoom*next.d/previous.d:zoom,previous,next)
  previous=next
}
function release(e){
  if(!touches.delete(e.pointerId))return
  if(e.type==='pointerup' && down && e.timeStamp-down.time<350){
    if(lastTap && e.timeStamp-lastTap.time<350 && Math.hypot(lastTap.x-down.x,lastTap.y-down.y)<30){
      change(zoom>1?1:2.5,down)
      lastTap=null
    }else lastTap=down
  }
  down=null
  previous=gesture()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  change(zoom*Math.exp(-clamp(e.deltaY,-180,180)*0.0025),point(e))
},{passive:false})
minus.onclick=()=>change(zoom/1.5)
plus.onclick=()=>change(zoom*1.5)
reset.onclick=fit
close.onclick=()=>dialog.close()
dialog.onkeydown=e=>{
  const move={ArrowUp:[0,70],ArrowDown:[0,-70],ArrowLeft:[70,0],ArrowRight:[-70,0]}[e.key]
  if(move){x+=move[0];y+=move[1];paint()}
  else if(['+','='].includes(e.key))plus.click()
  else if(e.key==='-')minus.click()
  else if(e.key==='0')fit()
  else return
  e.preventDefault()
}
const resizer=new ResizeObserver(()=>{if(dialog.open)fit()})
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else{
      await document.documentElement.requestFullscreen()
      fullscreenByUs=true
    }
  }catch{full.hidden=true}
}
function fullLabel(){
  const label=document.fullscreenElement?'전체 화면 종료':'전체 화면'
  full.textContent=label
  full.setAttribute('aria-label',label)
  if(!document.fullscreenElement)fullscreenByUs=false
}
document.addEventListener('fullscreenchange',fullLabel)
dialog.onclose=()=>{
  resizer.disconnect()
  document.documentElement.classList.remove('show-plate')
  touches.clear()
  lastTap=previous=down=null
  if(fullscreenByUs && document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  image.removeAttribute('src')
}
function openPlate(figure){
  const source=figure.querySelector('img')
  dialog.querySelector('h2').textContent=figure.querySelector('figcaption').dataset.title
  image.alt=source.alt
  image.src=source.src
  ratio=Number(source.getAttribute('width'))/Number(source.getAttribute('height'))
  fullLabel()
  document.documentElement.classList.add('show-plate')
  dialog.showModal()
  fit()
  resizer.observe(canvas)
}
