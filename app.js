import {icon as I} from './icons.js'
const $=s=>document.querySelector(s), main=$('main'), page=document.body.dataset.page
const root=new URL('./',import.meta.url).href
const ver=new URL(import.meta.url).search
const get=async file=>(await fetch(root+file+ver)).json()
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url=id=>root+'lecture/'+(id.startsWith('physics-')?id:'philosophy-'+id)+'/'
const read=key=>{try{return localStorage.getItem('reading.'+key)}catch{}}
const save=(key,val)=>{try{localStorage.setItem('reading.'+key,val)}catch{}}
const unique=arr=>[...new Set(arr)]
const num=n=>String(n).padStart(2,'0')
const link=(href,title,tag,sub='')=>`<a class="row" href="${href}"><span><small>${e(tag)}</small><b>${e(title)}</b>${sub?`<em>${e(sub)}</em>`:''}</span>${I('right',17)}</a>`
const brand=`<a class="brand" href="${root}" aria-label="GOOSAGE STUDY 홈"><img src="${root}mascot/26d66a5a27122fba8748e293.webp" alt=""><span>GOOSAGE<small>STUDY</small></span></a>`
const labCards=labs=>labs.map(([name,description],i)=>`<a class="experiment" href="${url('physics-01')}#lab${i+1}"><span>${I('lab',22)}</span><div><b>${e(name)}</b><p>${e(description)}</p></div>${I('arrow',18)}</a>`).join('')
const banner=(name,field,art,desc)=>`<div class="banner ${art}"><div class="eyebrow">${e(field)}</div><h1>${e(name)}</h1><p>${e(desc)}</p></div>`
async function start(){
 if(page==='units'){
  location.replace(url('physics-00')+location.search+location.hash)
  return
 }
 const [{subjects,labs,recent},groups,book]=await Promise.all([get('content/catalog.json'),get('content/philosophy.json'),get('book/physics-01.json')])
 const all=groups.flatMap(g=>g.lessons), here=all.find(x=>'philosophy-'+x.id===page)
 const last=all.find(x=>x.id===read('last'))
 const active=here?'philosophy':page==='physics-00'?'physics':page==='converter'?'lab':page
 $('header').innerHTML=`<div class="mast">${brand}<nav>${[['home','홈'],...subjects.map(x=>[x.id,x.name]),['lab','실험실']].map(([key,name])=>`<a ${active===key?'aria-current="page"':''} href="${root}${key==='home'?'':key+'/'}">${name}</a>`).join('')}</nav><a class="find" href="${root}philosophy/#search">${I('search',18)} 철학 검색</a></div>`
 const physics=link(url('physics-01'),book.title,'기초물리학　·　'+book.chapter)
 const units=link(url('physics-00'),'제00강. 물리학·화학 단위환산 총정리','기초물리학　·　20장　·　필수 암기 70개')
 const converter=link(root+'lab/unit-converter/','단위환산 계산기','기초물리학　·　제00강','단위 변환부터 기체의 질량과 체적 계산까지')
 if(page==='home'){
  main.innerHTML=`<section class="sky"><div class="eyebrow">GOOSAGE STUDY</div><h1>물질에서 사유까지</h1>
   <p>실험으로 자연을 탐구하고, 철학으로 삶을 묻습니다.</p>
   <a href="#subjects">${I('book',17)} 강의 ${all.length+2}편</a><a href="${root}lab/">${I('lab',17)} 실험 ${labs.length}개</a></section>
   <h2 id="subjects">과목별 교재</h2><div class="duo">${subjects.map(({id,name,field,art,intro},i)=>`<a class="subject ${art}" href="${root}${id}/"><div class="eyebrow">${field}</div><h3>${name}</h3><p>${intro}</p><strong>전체 목차　${i?all.length:2}강 ${I('arrow',17)}</strong></a>`).join('')}</div>
   <div class="duo lower"><section><h2>최근 추가된 강의</h2>${recent.map(id=>{if(id==='physics-01')return physics
   if(id==='physics-00')return units
   const x=all.find(x=>x.id===id);return link(url(x.id),x.title,x.label)}).join('')}</section>
   <section><h2>실험실</h2>${converter}${labCards(labs)}</section></div>`
 }else if(page==='physics'){
  main.innerHTML=banner('기초물리학','자연과학','atom',subjects[0].intro)+`<h2>전체 목차</h2>${units}${physics}<h2>계산과 실험</h2>${converter}<div class="duo">${labCards(labs)}</div>`
 }else if(page==='physics-00'){
  $('#focus').innerHTML=I('full',18)
  readingControls()
  const {setup}=await import('./units.js'+ver)
  setup()
 }else if(page==='converter'){
  const {setup}=await import('./converter.js'+ver)
  setup(main,url('physics-00'))
 }else if(page==='lab'){
  main.innerHTML=banner('실험실','기초물리학','atom','교재 속 실험에서 변수를 조절하고 계산 과정을 확인하세요.')+`<h2>단위와 공식</h2>${converter}<h2>물질과 질량의 개념</h2><div class="duo">${labCards(labs)}</div>`
 }else if(page==='philosophy') library(groups,all,last)
 else if(here) lesson(here,all,groups)
 else throw Error('page')
 document.body.dataset.ready='yes'
}
function library(groups,all,last){
 const choices=(id,name,options)=>`<select aria-label="${name}" id="${id}"><option value="">모든 ${name}</option>${unique(options).map(t=>`<option>${e(t)}</option>`).join('')}</select>`
 const thinkers='소크라테스 플라톤 아리스토텔레스 데카르트 로크 흄 루소 칸트 피히테 셸링 헤겔 포이어바흐 마르크스 키르케고르 쇼펜하우어 니체 다윈 프로이트'.split(' ').filter(t=>all.some(x=>x.body.includes(t)||x.title.includes(t)))
 main.innerHTML=banner('서양철학','인문학　 /　 '+all.length+'편','philosophy','독서와 자유에서 독일 관념론을 거쳐 현대 정신분석까지')+
 `<div class="filters"><label>${I('search',19)}<input type="search" id="search" placeholder="강의 제목, 철학자, 본문 검색" aria-label="강의 검색"></label>
 ${choices('series','시리즈',groups.map(g=>g.series))}${choices('era','시대',groups.map(g=>g.era))}${choices('thinker','인물',thinkers)}
 <button id="clear" aria-label="검색 초기화" title="검색 초기화">${I('refresh',18)}</button></div>
 ${last?`<a class="continue" href="${url(last.id)}">${I('book',17)} 최근 읽은 강의　${e(last.title)} ${I('arrow',16)}</a>`:''}
 <div class="result"><h2>전체 목차 <small aria-live="polite"></small></h2><button id="expand"></button></div><div id="groups"></div>`
 const controls=['search','series','era','thinker'].map(id=>$('#'+id))
 const params=new URLSearchParams(location.search)
 controls.forEach(c=>{c.value=params.get(c.id)||'';c.oninput=()=>render(true)})
 const clean=s=>s.toLowerCase().replace(/\s/g,'')
 const target=location.hash.slice(1)
 const toggle=()=>$('#expand').textContent=$('details:not([open])')?'모두 펼치기':'모두 접기'
 function render(change){
  const [q,series,era,who]=controls.map(c=>c.value.trim())
  if(change){
   const next=new URLSearchParams()
   for(const c of controls)if(c.value)next.set(c.id,c.value)
   history.replaceState(null,'',location.pathname+(next.size?'?'+next:''))
  }
  const filtering=q||series||era||who
  let count=0
  $('#groups').innerHTML=groups.map((g,i)=>{
   if(series&&g.series!==series||era&&g.era!==era)return ''
   const items=g.lessons.filter(x=>{
    const text=clean([x.label,x.title,x.subtitle,x.body].join(' '))
    return (x.id===q||text.includes(clean(q)))&&text.includes(who)
   })
   if(!items.length)return ''
   const opened=filtering||items.some(x=>x.id===target)||(!count&&!target.match(/^\d+$/))
   count+=items.length
   return `<details ${opened?'open':''}><summary><i>${num(i+1)}</i><span><small>${e(g.era)}　·　${e(g.series)}</small><b>${e(g.chapter)}</b></span><small>${items.length}편</small>${I('down',17)}</summary>${items.map(x=>`<div id="${x.id}" ${x.id===target?'aria-current="location"':''}>${link(url(x.id),x.title,x.label,x.subtitle)}</div>`).join('')}</details>`
  }).join('')||'<p class="empty">검색 결과가 없습니다. 다른 단어로 찾아보세요.</p>'
  $('.result h2 small').textContent=count+'편'
  $('#expand').hidden=!count
  toggle()
 }
 $('#groups').addEventListener('toggle',toggle,true)
 $('#expand').onclick=()=>{const open=!!$('details:not([open])');document.querySelectorAll('details').forEach(el=>el.open=open);toggle()}
 $('#clear').onclick=()=>{controls.forEach(c=>c.value='');render(true);controls[0].focus()}
 function jump(){
  if(location.hash==='#search')controls[0].focus()
  document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'})
 }
 render(false);jump();addEventListener('hashchange',jump)
}
function lesson(x,all,groups){
 const idx=all.indexOf(x), group=groups.find(g=>g.lessons.includes(x)), pos=group.lessons.indexOf(x)
 save('last',x.id)
 const near=(item,rel,label)=>item?`<a rel="${rel}" href="${url(item.id)}"><small>${label}</small>${e(item.title)}</a>`:'<span></span>'
 main.innerHTML=`<div class="bar"><a href="${root}philosophy/#${x.id}">${I('list',18)} 전체 목차</a><span>${idx+1} / ${all.length}</span><button id="less" aria-label="글자 작게">${I('minus',17)}</button><output></output><button id="more" aria-label="글자 크게">${I('plus',17)}</button><button aria-label="집중 읽기" title="집중 읽기" id="focus" aria-pressed="false">${I('full',18)}</button></div>
 <div class="pages"><aside><small>${e(group.era)}　 /　 ${pos+1} · ${group.lessons.length}</small><h2>${e(group.chapter)}</h2>${group.lessons.map(s=>`<a ${x===s?'aria-current="page"':''} href="${url(s.id)}">${e(s.title)}</a>`).join('')}</aside>
 <article><div class="eyebrow">${e(x.label)}</div><h1>${e(x.title)}</h1><p class="subtitle">${e(x.subtitle)}</p>
 <div class="prose"></div><div class="ornament">◆</div><div class="neighbors">${near(all[idx-1],'prev','← 이전 강의')}${near(all[idx+1],'next','다음 강의 →')}</div></article></div>`
 $('.prose').textContent=x.body
 const current=$('aside [aria-current]')
 $('aside').scrollTop=Math.max(0,current.offsetTop-235)
 readingControls()
}
function readingControls(){
 let size=Number(read('size'))||19
 function resize(delta){
  size=Math.max(16,Math.min(26,size+delta))
  main.style.setProperty('--reading',size+'px')
  $('output').textContent=size
  $('#less').disabled=size===16;$('#more').disabled=size===26
  save('size',size)
 }
 $('#less').onclick=()=>resize(-1)
 $('#more').onclick=()=>resize(1)
 $('#focus').onclick=ev=>{
  const on=document.body.classList.toggle('quiet')
  ev.currentTarget.setAttribute('aria-pressed',on)
  ev.currentTarget.innerHTML=I(on?'exit':'full',18)
 }
 resize(0)
}
start().catch(err=>{console.error(err);main.textContent='강의를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.'})
