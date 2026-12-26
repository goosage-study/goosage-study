import {icon as I} from '../icons.js'
const f=(v,places=4)=>v.toLocaleString('ko-KR',{maximumFractionDigits:places})
const control=(id,label,unit,min,max,step,value)=>`<label>${label} <output></output>
<input type="range" name="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
<small><span>${min} ${unit}</span>${max} ${unit}</small></label>`
const material=[
 {name:'철',liters:.127,color:['#95a2a1','#485d63','#6a8083']},
 {name:'물',liters:1,color:['#71c4cb','#297989','#48a1ac']},
 {name:'공기',liters:830,color:['#e4cd99','#b18c47','#cfac69']}
]
export function compare(massFixed,value){
 return material.map(({liters})=>massFixed?{m:value,V:value*liters}:{m:value/liters,V:value})
}
export function motion(force,mass,time){
 const a=force/mass
 return {a,x:a*time*time/2}
}
function cube(side,index){
 // Isometric projection with equal scales on all three axes.
 const x=side*Math.sqrt(3)/2,y=side/2
 const c=material[index].color
 return `<svg aria-hidden="true" viewBox="-105 0 210 212">
 <path d="M-89 160L0 109 89 160 0 211Z" fill="none" stroke="#bfcfc2" stroke-dasharray="3 4"/>
 <g transform="translate(0 ${160-side})" stroke="#fff" stroke-width=".45" stroke-linejoin="round">
 <path d="M-${x} 0L0 ${y}v${side}L-${x} ${side}Z" fill="${c[2]}"/>
 <path d="M${x} 0L0 ${y}v${side}L${x} ${side}Z" fill="${c[1]}"/>
 <path d="M-${x} 0L0 -${y} ${x} 0 0 ${y}Z" fill="${c[0]}"/>
 </g></svg>`
}
function density(root){
 root.querySelector('.experiment').innerHTML=`
 <div class="choices"><button aria-pressed="true">같은 질량</button><button aria-pressed="false">같은 부피</button></div>
 <div class="specimens"></div>
 <button class="magnify" aria-pressed="false"></button>
 <div class="controls">${control('amount','질량','kg',0.5,5,0.5,1)}</div>
 <div class="math" aria-live="polite"></div>
 <p class="assume">상온·대기압 부근의 표 근삿값을 사용합니다. 세 정육면체는 같은 축척이며 한 변의 길이는 부피의 세제곱근에 비례합니다. 모드를 바꾸면 기준 눈금도 바뀝니다.</p>`
 const input=root.querySelector('input'),modes=[...root.querySelectorAll('.choices button')]
 let fixed=true,zoom=false
 const enlarge=root.querySelector('.magnify')
 enlarge.onclick=()=>{zoom=!zoom;update()}
 const calc=root.querySelector('.math')
 function update(){
  const v=+input.value,unit=fixed?'kg':'L'
  input.previousElementSibling.textContent=f(v)+' '+unit
  input.setAttribute('aria-valuetext',f(v)+' '+unit)
  const rows=compare(fixed,v)
  const maxV=fixed&&!zoom?4150:5
  enlarge.hidden=!fixed
  enlarge.setAttribute('aria-pressed',zoom)
  enlarge.innerHTML=zoom?I('minus',16)+' 세 물질 함께 보기':I('search',16)+' 철과 물만 확대'
  const specimens=root.querySelector('.specimens')
  specimens.classList.toggle('pair',zoom)
  specimens.innerHTML=rows.slice(0,zoom?2:3).map(({m,V},i)=>`<div>${cube(100*Math.cbrt(V/maxV),i)}
   <b>${material[i].name}</b><strong>${fixed?f(V)+' L':f(m*1000)+' g'}</strong>
   <small>${fixed?f(m)+' kg':f(V)+' L'}</small></div>`).join('')
  calc.innerHTML=`<b>${fixed?'V = m / ρ':'m = ρV'}</b><span>ρ는 밀도 · m은 질량 · V는 부피</span>
    <div>${fixed?`철　${f(v)} kg ÷ (1 kg / 0.127 L) = <b>${f(rows[0].V)} L</b>`:
    `공기　(1 kg / 830 L) × ${f(v)} L ≈ <b>${f(rows[2].m*1000)} g</b>`}</div>
    <p>${zoom?'두 모형을 같은 배율로 확대했습니다. 같은 질량의 철은 물의 12.7%만큼의 부피를 차지하고, 한 변의 길이는 물 모형의 약 절반입니다.':fixed?'같은 질량이라도 밀도가 낮은 공기는 물의 830배에 해당하는 부피를 차지합니다.':'같은 부피를 채우면 밀도가 큰 철의 질량이 물의 약 7.87배입니다. 공기는 물의 약 1/830입니다.'}</p>`
 }
 function setMode(isMass){
  fixed=isMass;zoom=false
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',fixed?i===0:i===1))
  const unit=fixed?'kg':'L'
  input.parentNode.firstChild.textContent=fixed?'질량 ':'부피 '
  input.setAttribute('aria-label',fixed?'공통 질량':'공통 부피')
  input.dataset.unit=unit
  input.nextElementSibling.innerHTML=`<span>0.5 ${unit}</span>5 ${unit}`
  update()
 }
 modes.forEach((b,i)=>b.onclick=()=>setMode(i===0))
 input.oninput=update
 root.querySelector('.reset-lab').onclick=()=>{input.value=1;setMode(true)}
 setMode(true)
}
function cart(name,color){
 return `<div class="lane" style="--cart:${color}"><div><b>${name}</b><span></span></div>
 <svg viewBox="0 0 640 64" aria-hidden="true">
 <path d="M6 56H634" stroke="#879e93" stroke-width="2"/>
 ${Array.from({length:11},(_,i)=>`<path d="M${14+i*54} 56v7" stroke="#879e93"/>`).join('')}
 <g class="wagen" fill="currentColor">
 <rect x="8" y="34" width="70" height="9" rx="3"/><rect x="22" y="9" width="42" height="23" rx="3" opacity=".84"/>
 <text class="mass-text" x="43" y="25" fill="white" font-size="13" font-weight="bold" text-anchor="middle"></text>
 <circle cx="21" cy="48" r="8" fill="#254236"/><circle cx="65" cy="48" r="8" fill="#254236"/>
 <circle cx="21" cy="48" r="3.5" fill="#f4f4ed"/><circle cx="65" cy="48" r="3.5" fill="#f4f4ed"/>
 </g></svg></div>`
}
function inertia(root){
 root.querySelector('.experiment').innerHTML=`
 <div class="lanes">${cart('기준 카트','#256853')}${cart('실험 카트','#a46b25')}</div>
 <div class="playback"><button class="play"></button><output></output></div>
 <div class="controls">${control('mass','실험 카트 질량','kg',5,100,5,100)}${control('force','공통 알짜힘','N',10,200,10,100)}</div>
 <div class="math" aria-live="polite"></div>
 <p class="assume">두 카트가 정지 상태에서 출발해 같은 방향으로 일정한 알짜힘을 받습니다. 눈금은 2 m 간격이며 카트 크기는 설명용입니다. 1초의 운동을 3초 동안 재생합니다.</p>`
 const q=s=>root.querySelector(s),mass=q('[name=mass]'),force=q('[name=force]')
 const lanes=[...root.querySelectorAll('.lane')],play=q('.play')
 let raf,t=1
 function draw(){
  lanes.forEach((lane,i)=>{
    const m=i?+mass.value:10,{a,x}=motion(+force.value,m,t)
    lane.querySelector('.wagen').setAttribute('transform',`translate(${x*27} 0)`)
    lane.querySelector('.mass-text').textContent=m+' kg'
    lane.querySelector('span').textContent=`${m} kg　·　${f(a,2)} m/s²　·　${f(x,2)} m`
  })
  q('.playback output').textContent=t.toFixed(2)+' / 1.00 s'
 }
 function stop(){
  cancelAnimationFrame(raf);raf=null
  play.textContent='▶　1초 운동 재생'
 }
 function update(){
  stop();t=1
  for(const el of [mass,force]){
    const label=el.value+' '+el.dataset.unit
    el.previousElementSibling.textContent=label
    el.setAttribute('aria-valuetext',label)
  }
  const m=+mass.value,F=+force.value,{a,x}=motion(F,m,1)
  q('.math').innerHTML=`<b>a = F / m</b><span>실험 카트 · 1초 후 예측</span>
   <div>${F} N ÷ ${m} kg ≈ <b>${f(a)} m/s²</b></div>
   <div>이동 거리　½at² ≈ <b>${f(x)} m</b></div>
   <p>${m===10?'질량이 같으므로 두 카트의 가속도와 이동 거리가 같습니다.':
    `실험 카트의 질량은 기준 카트의 ${f(m/10)}배입니다. 같은 힘을 받으면 가속도와 같은 시간 동안의 이동 거리는 각각 ${m>10?'1/'+f(m/10):'2'}배가 됩니다.`}</p>`
  draw()
 }
 play.onclick=()=>{
  if(raf){stop();play.textContent='▶　계속 재생';return}
  if(t===1)t=0
  const start=performance.now()-t*3000
  function frame(now){
    t=Math.min(1,Math.max(0,(now-start)/3000));draw()
    if(t<1)raf=requestAnimationFrame(frame)
    else stop()
  }
  play.textContent='Ⅱ　일시 정지';raf=requestAnimationFrame(frame)
 }
 mass.oninput=force.oninput=update
 root.querySelector('.reset-lab').onclick=()=>{mass.value=100;force.value=100;update()}
 update()
}
export function mountLab(root,type){
 const carts=type==='inertia'
 root.innerHTML=`<div class="lab-head"><span>${I('lab',17)} 보충 실험　${carts?'01':'02'}</span><button class="reset-lab">${I('refresh',16)} 초기화</button></div>
 <h3>${carts?'같은 힘으로 두 카트를 밀면?':'철과 물, 공기를 같은 양만큼 담으면?'}</h3><div class="experiment"></div>`
 ;(carts?inertia:density)(root)
}
