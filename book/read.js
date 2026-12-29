import {icon as I} from '../icons.js'
import {mountLab} from './labs.js'

const $=q=>document.querySelector(q)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const data=async name=>(await fetch('../../book/'+name+'.json')).json()
const num=i=>String(i).padStart(2,'0')
const closeButton=`<button aria-label="닫기" data-close>${I('close')}</button>`
const brand=`<a href="../../" class="brand" aria-label="GOOSAGE STUDY 홈"><img src="../../mascot/26d66a5a27122fba8748e293.webp" alt=""><span>GOOSAGE<small>STUDY</small></span></a>`
const links=['관성 실험','밀도 실험']
const progress=`<div class="progress-row"><span>읽은 위치</span><output>0%</output></div><div class="track"><i></i></div>`
function outline(extra){
  return `<div class="toc-title">${I('list',19)} 강의 목차</div>
  <nav aria-label="본문 바로가기">${extra.topics.map((title,i)=>`<a href="#s${i+1}"><span>${i===10?I('book',15):num(i+1)}</span>${esc(title)}</a>`).join('')}</nav>
  <div class="jump-labs">${links.map((l,i)=>`<a href="#lab${i+1}">${I('lab',17)}${l}${I('right',14)}</a>`).join('')}</div>`
}
function table({table:rows,bold},n){
 const row=(r,i)=>`<tr class="${bold.includes(i)?'heavy':''}">${r.map((v,j)=>{
   const cell=i&&j?'td':'th'
   return `<${cell}${i&&j?'':i?' scope="row"':' scope="col"'}>${esc(v)}</${cell}>`
 }).join('')}</tr>`
 return `<div class="matrix" tabindex="0" role="region" aria-label="표 ${n} · ${esc(rows[0].join(', '))}"><table data-original>
 <thead>${row(rows[0],0)}</thead><tbody>${rows.slice(1).map((r,i)=>row(r,i+1)).join('')}</tbody></table></div>`
}
function figure(b,extra){
 const [caption,alt,w,h]=extra.images[b.n]
 return `<figure><button class="zoom" aria-label="${esc(caption)} 확대"><img src="../../book/${esc(b.image)}" width="${w}" height="${h}" alt="${esc(alt)}"><span>${I('full',18)}</span></button>
 <figcaption>${b.n?'수식 '+num(b.n):'그림 01'}　${esc(caption)}</figcaption></figure>`
}
function lesson(d,extra){
 let tableNo=0, question=0
 function section(s,i){
  const title=s.heading.replace(/^\d+\.\s*/,'')
  let inside=false,html=''
  const endQuestion=()=>{
    if(!inside)return
    html+=`<details><summary>${I('book',17)} 보충 해설 보기 ${I('down',17)}</summary><p>${esc(extra.answers[question-1])}</p></details></div>`
    inside=false
  }
  for(const b of s.blocks){
    if(b.table) html+=table(b,++tableNo)
    if(b.image) html+=figure(b,extra)
    if(b.rule){endQuestion();html+='<hr data-original>'}
    if(!b.line)continue
    const value=b.line.join(''), point=value.startsWith('•')
    if(value.startsWith('문제 ')){
      endQuestion()
      question++;inside=true;html+='<div class="question">'
    }
    const rich=b.line.map((v,k)=>k%2?'<b>'+esc(v)+'</b>':esc(v)).join('')
    const cls=point?'point':value.startsWith('※')?'note':value.startsWith('다음 강의')?'teaser':
      b.line.length===3&&!b.line[0]&&!b.line[2]&&!inside&&value.endsWith('.')?'takeaway':''
    html+=`<p data-original class="${cls}">${point?'<span>•</span><span>'+rich.slice(1)+'</span>':rich}</p>`
  }
  endQuestion()
  if(i===3||i===5) html+=`<div id="lab${i===3?1:2}" class="lab"></div>`
  return `<section class="unit" id="s${i+1}"><h2 data-original><span>${i===10?I('book',26):num(i+1)}</span>${esc(title)}</h2>${html}</section>`
 }
 const [number,...name]=d.title.split(' ')
 return `<div class="cover"><div class="cover-art"></div><div class="chapter" data-original>${esc(d.chapter)}</div>
 <h1 data-original><small>${esc(number)}</small> ${esc(name.join(' '))}</h1>
 <div class="meta">${I('book',17)} 10개 주제<i></i>${I('lab',17)} 실험 2개<i></i>${I('problems',16)} 확인 문제 3개</div></div>
 <article>${d.sections.map(section).join('')}</article>
 <div class="ending"><a rel="prev" href="../physics-00/">${I('back',17)} 제00강</a><a href="../../physics/">기초물리학</a><a href="#start">맨 위로 ↑</a></div>`
}
function controls(extra){
 const drawer=$('#drawer'),viewer=$('#viewer')
 $('#toolbar').innerHTML=`<div class="tools">${brand}<div class="trail"><a href="../../physics/">기초물리학</a>${I('right',14)}<b>제01강</b></div>
 <button id="contents">${I('list',20)} 목차</button>
 <a class="try" href="#lab1" aria-label="실험하기">${I('lab',18)}<span>실험하기</span></a>
 <div class="type-tools"><button id="less" aria-label="글자 작게">${I('minus',16)}</button><output></output><button id="more" aria-label="글자 크게">${I('plus',16)}</button></div>
 <button id="focus" aria-label="집중 읽기" title="집중 읽기" aria-pressed="false">${I('full',19)}</button></div><div class="meter-line"></div>`
 $('#outline').innerHTML=outline(extra)+progress
 drawer.innerHTML=closeButton+outline(extra)
 $('#contents').onclick=()=>drawer.showModal()
 for(const dialog of [drawer,viewer]) dialog.onclick=e=>{
  if(e.target.closest('a,[data-close]')||e.target===dialog)dialog.close()
 }
 $('#lesson').addEventListener('click',e=>{
  const z=e.target.closest('.zoom')
  if(!z)return
  viewer.innerHTML=`<div>${esc(z.nextElementSibling.textContent)}<button id="scale">${I('plus',16)} 더 크게</button>${closeButton}</div><section></section>`
  viewer.querySelector('section').append(z.querySelector('img').cloneNode())
  $('#scale').onclick=e=>{
    const big=viewer.querySelector('section').classList.toggle('large')
    e.currentTarget.innerHTML=big?I('minus',16)+' 맞춤':I('plus',16)+' 더 크게'
  }
  viewer.showModal()
 })
 let font=18
 try{font=Number(localStorage.getItem('physics.size'))||18}catch{}
 function resize(delta){
   const anchor=[...document.querySelectorAll('.unit > *')].find(e=>e.getBoundingClientRect().bottom>86)
   const y=anchor?.getBoundingClientRect().top
   font=Math.max(16,Math.min(24,font+delta))
   document.documentElement.style.setProperty('--type',font+'px')
   $('.type-tools output').textContent=font
   $('#less').disabled=font===16;$('#more').disabled=font===24
   try{localStorage.setItem('physics.size',font)}catch{}
   if(delta&&scrollY>300&&anchor)scrollBy(0,anchor.getBoundingClientRect().top-y)
 }
 resize(0)
 $('#less').onclick=()=>resize(-1)
 $('#more').onclick=()=>resize(1)
 $('#focus').onclick=e=>{
   const focus=document.body.classList.toggle('quiet')
   e.currentTarget.setAttribute('aria-pressed',focus)
   e.currentTarget.innerHTML=I(focus?'exit':'full',19)
 }
 const units=[...document.querySelectorAll('.unit')]
 const tabs=[...document.querySelectorAll('nav a,.jump-labs a')]
 function position(){
   const pct=Math.round(100*Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight))))
   $('.progress-row output').textContent=pct+'%'
   document.body.style.setProperty('--pct',pct+'%')
   const active=units.filter(e=>e.getBoundingClientRect().top<innerHeight*.32).at(-1)||units[0]
   tabs.forEach(a=>{
     const node=$(a.hash),r=node.getBoundingClientRect()
     if(node===active||node.classList.contains('lab')&&r.top<innerHeight*.55&&r.bottom>130)a.setAttribute('aria-current','location')
     else a.removeAttribute('aria-current')
   })
 }
 addEventListener('scroll',position,{passive:true})
 new ResizeObserver(position).observe($('#lesson'))
 if(/^#(s([1-9]|10|11)|lab[12])$/.test(location.hash)){
   const target=$(location.hash)
   target.scrollIntoView()
   document.fonts.ready.then(()=>{if(location.hash==='#'+target.id)target.scrollIntoView()})
 }
 position()
}
async function init(){
 const [d,extra]=await Promise.all([data('physics-01'),data('extras')])
 $('#lesson').innerHTML=lesson(d,extra)
 mountLab($('#lab1'),'inertia')
 mountLab($('#lab2'),'density')
 controls(extra)
}
init().catch(e=>{console.error(e);$('#lesson').textContent='교재를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'})
