const paths = {"home": "", "library": "library/", "course": "course/", "problems": "problems/", "wrong": "wrong/", "lab": "lab/", "graph": "graph/", "stats": "stats/", "files": "files/", "settings": "settings/", "subject/math": "math/", "subject/physics": "physics/", "subject/chemistry": "chemistry/", "subject/electricity": "electricity/", "subject/thermo": "thermo/", "subject/fluids": "fluids/", "subject/combustion": "combustion/", "subject/heat": "heat/", "subject/boiler": "boiler/", "subject/piping": "piping/", "subject/control": "control/", "subject/energy": "energy/", "subject/philosophy": "philosophy/", "subject/eastern": "eastern/", "subject/logic": "logic/", "subject/psychology": "psychology/", "subject/history": "history/", "subject/quantum": "quantum/", "subject/relativity": "relativity/", "subject/stats": "subject/stats/", "subject/information": "information/", "subject/games": "games/", "subject/ai": "ai/", "read/physics/position": "lecture/position/", "read/physics/time": "lecture/time/", "read/physics/velocity": "lecture/velocity/", "read/physics/force": "lecture/force/", "read/boiler/overview": "lecture/overview/", "read/boiler/types": "lecture/types/", "read/boiler/steam": "lecture/steam/", "read/philosophy/socrates": "lecture/socrates/", "read/philosophy/plato": "lecture/plato/", "read/philosophy/aristotle": "lecture/aristotle/"}
// The build supplies a map of local view IDs to permanent paths.
const siteRoot = new URL('./', import.meta.url)
const views = new Map(Object.entries(paths).map(([id, path]) => [path, id]))

function publicView() {
  const path = location.pathname.slice(siteRoot.pathname.length).replace(/index\.html$/, '')
  return views.get(path) || 'home'
}

function publicLinks(container) {
  for (const anchor of container.querySelectorAll('a[href^="#"]')) {
    const id = anchor.getAttribute('href').slice(1)
    if (!Object.hasOwn(paths, id)) throw Error('등록되지 않은 주소')
    anchor.href = new URL(paths[id], siteRoot)
  }
}

function navigate(event, anchor) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || anchor.target || !anchor.href.startsWith(siteRoot.href)) return
  event.preventDefault()
  if (location.href !== anchor.href) history.pushState(null, '', anchor.href)
  render()
}

window.addEventListener('popstate', () => { if (lessons) render() })

import {icon as I} from './icons.js'
const $=s=>document.querySelector(s), root=$('#app'), dialog=$('#search')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fetchJSON=async path=>{const res=await fetch('content/'+path+'.json');if(!res.ok)throw Error();return res.json()}
const menu={home:'홈',library:'나의 서재',course:'학습 과정',problems:'문제은행',wrong:'오답노트',lab:'실험실',graph:'개념 관계망',stats:'학습 기록',files:'자료 관리',settings:'설정'}
const button=(a,ico,label,extra='')=>`<button type="button" class="icon-btn ${extra}" data-act="${a}" title="${label}" aria-label="${label}">${I(ico)}</button>`
const badge=`<span class="sample">${I('info',14)} 예시 데이터</span>`
const brand=`<a class="brand" href="#home" aria-label="GOOSAGE STUDY 홈"><img src="assets/brand.svg" alt=""><span>GOOSAGE<small>STUDY</small></span></a>`
const link=(to,name)=>`<a class="more" href="#${to}">${name} ${I('right',15)}</a>`
const title=(t,tail='')=>`<div class="title"><h1>${t}</h1>${tail}</div>`
const heading=(t,tail='')=>`<div class="heading"><h2>${t}</h2>${tail}</div>`
const bar=x=>`<span class="bar"><i style="width:${x}%"></i></span>`
const date=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date())
let catalog, demo, subjects, lessons, courses, active, current, route, topic, filter='all', tab='review'
let small=matchMedia('(max-width: 940px)'), left=!small.matches, right=innerWidth>=1240, focus=false, panel='related', compact=false
let font=18
try {font=Number(localStorage.getItem('study.type'))||18}catch{}
function setFont(n){
 font=Math.max(15,Math.min(26,n));document.documentElement.style.setProperty('--reading',font+'px')
 document.querySelectorAll('.font-number').forEach(e=>e.textContent=font)
 try{localStorage.setItem('study.type',font)}catch{}
}
async function start(){
 [catalog,demo]=await Promise.all([fetchJSON('catalog'),fetchJSON('example')])
 subjects=catalog.categories.flatMap(cat=>cat.subjects.map(s=>({...s,category:cat.name,group:cat.id})))
 courses=catalog.courses.map(c=>{
   const base=subjects.find(s=>s.id===c.id)
   if(!base||!['atom','boiler','philosophy'].includes(c.art))throw Error('교재 정보 확인')
   const rows=c.chapters.flatMap((ch,i)=>ch.sections.flatMap((section,j)=>section.lessons.map(l=>({...l,chapter:ch.title,section:section.title,num:i+1,sectionNum:j+1,course:c.id,name:base.name}))))
   const count=rows.filter(l=>demo.done.includes(l.id)).length
   return {...base,...c,rows,count,pct:Math.round(count/rows.length*100)}
 })
 lessons=courses.flatMap(c=>c.rows)
 const ids=[...subjects,...lessons].map(s=>s.id)
 if(ids.some(s=>!/^[a-z0-9_-]+$/.test(s))||new Set(ids).size!==ids.length)throw Error('고유 ID 확인')
 setFont(font); render()
}
function sidebar(){
 const items=Object.entries(menu).map(([id,name],i)=>`${i===3||i===7?'<hr>':''}<a class="nav-item" href="#${id}" title="${name}" ${(route===id||route==='subject'&&id==='library')?'aria-current="page"':''}>${I(id,20)}<span>${name}</span></a>`).join('')
 return `<aside id="side">${brand}<nav>${items}</nav><div class="foot">${I('local',18)}<span>온라인 서재</span><i></i></div></aside><button data-act="nav" class="veil" aria-label="메뉴 닫기"></button>`
}
function shell(content){
 let crumb=route==='subject'?`<a href="#library">나의 서재</a>${I('right',15)}${esc(active.name)}`:menu[route]
 return `${sidebar()}<div class="body"><header class="top"><div class="crumb">${button('nav','panel','사이드바 접기 또는 펼치기')}<b></b>${crumb}</div>
 <button class="search-bar" data-act="search" aria-label="통합 검색">${I('search',18)}<span>과목, 강의 검색</span><kbd>Ctrl K</kbd></button>
 ${badge}</header><main class="wrap" id="main">${content}</main></div>`
}
function cards(rows){
 return `<div class="cards">${rows.map(c=>`<a class="card ${c.art}" href="#subject/${c.id}">
 <img src="assets/${c.art}.svg" alt=""><div><span class="tag">${esc(c.category)}</span>
 <h3>${esc(c.name)}</h3></div><div class="meter"><span>${c.count} / ${c.rows.length}강</span><strong>${c.pct}%</strong>${bar(c.pct)}</div></a>`).join('')}</div>`
}
const byId=id=>lessons.find(l=>l.id===id)
const toLesson=l=>'#read/'+l.course+'/'+l.id
function resources(list){
 return `<div class="rows">${list.map(byId).filter(Boolean).map(l=>`<a href="${toLesson(l)}"><span class="mini ${l.course}">${I('page',18)}</span><span>${esc(l.title)}<small>${esc(l.name)} · 제${l.num}장</small></span>${I('right',17)}</a>`).join('')}</div>`
}
function chart(){
 const sum=demo.week.reduce((a,b)=>a+b,0)
 return `<div class="chart"><div class="sum"><span>최근 7일 학습 시간</span><strong>${Math.floor(sum/60)}<small>시간</small> ${sum%60}<small>분</small></strong></div><div class="bars">${demo.week.map((v,i)=>`<span title="${v}분"><i style="height:${Math.max(3,v*1.3)}px"></i>${'일월화수목금토'[(new Date().getDay()+1+i)%7]}</span>`).join('')}</div></div>`
}
function review(){
 return `<div class="heading"><div class="tabs">${['review','recent'].map((v,i)=>`<button data-act="${v}" aria-pressed="${v===tab}">${i?'최근 자료':'복습할 강의'}</button>`).join('')}</div>${link(tab==='review'?'library':'files','전체 보기')}</div>${resources(demo[tab])}`
}
function home(){
 const l=byId(demo.resume)||lessons[0]
 return title('오늘의 학습',`<span class="date">${I('date',17)} ${date}</span>`)+
 `<section class="hero">
 <div class="hero-label">${I('book',19)} 이어서 학습 <i></i> ${esc(l.name)}</div>
 <h2>${esc(l.title)}</h2>
 <p>제${l.num}장. ${esc(l.chapter)} <span>·</span> ${l.sectionNum}절. ${esc(l.section)}</p>
 <a class="continue" href="${toLesson(l)}">학습 이어가기 ${I('arrow',18)}</a>
 </section>
 <section class="primary">${heading('주요 학습 과목',link('library','서재 전체 보기'))}${cards(courses)}</section>
 <div class="bottom"><section>${heading('학습 현황',link('stats','자세히 보기'))}${chart()}</section><section id="review">${review()}</section></div>`
}
const empty=(ico,t,desc,features=[])=>`<section class="empty"><div class="big-icon">${I(ico,32)}</div><small>준비 중</small><h2>${esc(t)}</h2><p>${esc(desc)}</p><div class="blueprint">${features.map(f=>`<span>${f}</span>`).join('')}</div></section>`
function category(cat){
 return `<section class="category">${heading(esc(cat.name),`<small>${cat.subjects.length} 과목</small>`)}<div class="subject-list">${cat.subjects.map(s=>{
 const has=courses.some(c=>c.id===s.id)
 return `<a href="#subject/${s.id}">${I('book',18)}${esc(s.name)}${has?'<strong>예시 교재</strong>':'<small>준비 중</small>'}${I('right',16)}</a>`}).join('')}</div></section>`
}
function library(){
 return title('나의 서재',`<span class="muted">전체 ${subjects.length}과목</span>`)+`<div class="chips">${[{id:'all',name:'전체'},...catalog.categories].map(x=>`<button data-filter="${x.id}" aria-pressed="${filter===x.id}">${esc(x.name)}</button>`).join('')}</div>`+
 cards(courses.filter(c=>filter==='all'||c.group===filter))+catalog.categories.filter(c=>filter==='all'||c.id===filter).map(category).join('')
}
function toc(c,here){
 return c.chapters.map((ch,i)=>`<details open><summary>${I('down',16)} 제${i+1}장. ${esc(ch.title)}</summary>
 ${ch.sections.map((sec,j)=>`<div class="section-label">${i+1}.${j+1}　${esc(sec.title)}</div>${sec.lessons.map(l=>`<a href="#read/${c.id}/${l.id}" ${l.id===here?'aria-current="page"':''}><i class="${demo.done.includes(l.id)?'checked':''}">${demo.done.includes(l.id)?I('check',13):''}</i>${esc(l.title)}${I('right',15)}</a>`).join('')}`).join('')}</details>`).join('')
}
function subject(){
 if(!active.rows)return title(esc(active.name))+empty('book',active.name+' 교재','아직 등록된 강의가 없습니다.',['목차','강의','관련 자료'])+link('library','서재로 돌아가기')
 let c=active
 return `<section class="subject-cover ${c.art}"><img src="assets/${c.art}.svg" alt=""><span class="tag">${esc(c.category)}</span><h1>${esc(c.name)}</h1><p>${esc(c.description)}</p>
 <a class="solid" href="${toLesson(c.rows.find(l=>!demo.done.includes(l.id))||c.rows[0])}">이어서 읽기 ${I('arrow',17)}</a></section>
 <div class="columns"><div>${heading('전체 목차',`<label class="finder">${I('search',16)}<input id="lesson-filter" placeholder="강의 검색" aria-label="강의 검색"></label>`)}
 <div class="toc" id="toc">${toc(c)}</div><p id="none" hidden>검색 결과가 없습니다.</p></div>
 <aside>${heading('학습 진도')}<div class="progress"><strong>${c.pct}%</strong>${bar(c.pct)}<p>전체 ${c.rows.length}강 중 ${c.count}강 완료 · 예시</p></div>
 ${heading('관련 자료')}${resources(c.rows.slice(0,2).map(l=>l.id))}
 ${c.id==='philosophy'?`<h2>철학 학습 공간</h2><p>준비 중</p><div class="blueprint">${['철학자','시대별 연대표','개념 관계도','사상 비교','영상'].map(s=>'<span>'+s+'</span>').join('')}</div>`:''}</aside></div>`
}
function studyPath(){
 return title('학습 과정')+`<p class="lead">예시 교재의 순서에 따라 다음 강의를 살펴보세요.</p>`+courses.map(c=>`<section class="path">${heading(esc(c.name),link('subject/'+c.id,'과목 열기'))}<div class="toc">${toc(c)}</div></section>`).join('')
}

const planned={
 problems:['문제은행','과목과 난이도에 맞춰 문제를 풀 수 있는 공간입니다.',['객관식','주관식','계산 문제','풀이와 해설']],
 wrong:['오답노트','문제 풀이가 연결되면 틀린 문제와 풀이 과정을 이곳에 모읍니다.',['오답 이력','다시 풀기','해설']],
 lab:['실험실','물리 시뮬레이션과 공학 실험을 등록하고 탐색하는 공간입니다.',['실험 등록','물리학','공학','HTML 시뮬레이션']],
 graph:['개념 관계망','과목 사이에서 연결되는 개념들을 탐색하는 공간입니다.',['핵심 개념','선수 지식','관련 과목']]
}
const sizes=()=>`<div class="sizes">${button('smaller','minus','글자 작게')}<span class="font-number">${font}</span>${button('larger','plus','글자 크게')}</div>`
function other(){
 if(planned[route])return title(menu[route])+empty(route,...planned[route])
 if(route==='stats')return title('학습 기록')+`<p class="lead">아래는 화면 확인용 예시입니다. 실제 학습 활동은 기록하지 않습니다.</p>`+chart()+heading('과목별 진도')+cards(courses)
 if(route==='files')return title('자료 관리')+heading('예시 교재 자료')+resources(lessons.map(l=>l.id))+empty('files','개인 자료 등록','파일 등록과 분류는 준비 중입니다.',['PDF','이미지','동영상'])
 return title('설정')+`<div class="setting"><span>전자교재 글자 크기<small>이 브라우저의 환경설정으로 저장됩니다.</small></span>${sizes()}</div>
 <div class="setting"><span>학습 데이터<small>실제 기록은 생성되지 않습니다.</small></span>예시 모드</div>
 <div class="setting"><span>서버 연결<small>인터넷에서 열람할 수 있습니다.</small></span>GOOSAGE STUDY</div>
 <div class="setting"><span>Brain · AI 도우미</span>준비 중</div>
 <div class="setting"><span>동기화 · 내보내기</span>준비 중</div>`
}
function sideContent(){
 return `<div class="tabs">${['related','notes'].map((x,i)=>`<button data-act="${x}" aria-pressed="${x===panel}">${i?'메모':'관련 자료'}</button>`).join('')}</div>`+(panel==='notes'?'<p class="muted">개인 메모는 준비 중입니다.</p>':resources(active.rows.filter(l=>l!==current).map(l=>l.id)))
}
function reader(){
 const c=active,l=current,k=c.rows.indexOf(l)
 const formula=x=>x?`<div class="formula">${esc(x)}</div>`:''
 const step=(x,a)=>x?`<a href="${toLesson(x)}">${a?I('back',16):''}${a?'이전 강의':'다음 강의'}${a?'':I('right',16)}</a>`:'<span></span>'
 return `<div class="reader">
 <header class="read-top"><a href="#subject/${c.id}" class="return" title="과목으로 돌아가기">${I('back')} ${esc(c.name)}</a>
 <b></b>${button('left','list','강의 목차 열기 또는 닫기')}<span class="read-title">${esc(l.title)}</span>
 ${sizes()}${button('right','panel','보조 패널 열기 또는 닫기','mirror')}${button('focus',focus?'exit':'full',focus?'집중 모드 끝내기':'전체화면 집중 모드')}</header>
 <div class="read-layout">
 <aside class="contents"><div class="heading"><h2>강의 목차</h2>${button('left','close','목차 닫기')}</div><div class="toc">${toc(c,l.id)}</div></aside>
 <article class="paper"><div class="kicker">제${l.num}장　${esc(l.chapter)}　/　${l.sectionNum}절</div><h1>${esc(l.title)}</h1><span class="sample">예시 교재</span>
 <p class="intro">${esc(l.intro)}</p><h2>${esc(l.heading)}</h2><p>${esc(l.body)}</p>${formula(l.formula)}
 ${l.second?`<h2>${esc(l.second[0])}</h2><p>${esc(l.second[1])}</p>${formula(l.second[2])}`:''}
 ${l.table?`<div class="table-wrap"><table>${l.table.map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')}</table></div>`:''}
 ${l.note?`<blockquote>${esc(l.note)}</blockquote>`:''}
 <footer>${step(c.rows[k-1],true)}${step(c.rows[k+1],false)}</footer></article>
 <aside class="aid">${button('right','close','보조 패널 닫기')}<div id="side-content">${sideContent()}</div></aside>
 <button class="shade" aria-label="패널 닫기" data-act="shade"></button></div></div>`
}
function layout(){
 root.className=[compact?'compact':'',left?'left':'',right?'right':'',focus?'focus':'',route==='read'?'reading':''].join(' ')
 for(const key of ['left','right','nav'])root.querySelector('[data-act="'+key+'"]')?.setAttribute('aria-expanded',key==='nav'?String(small.matches?root.classList.contains('show'):!compact):String(!focus&&(key==='left'?left:right)))
}
function render(){
 if(dialog.open)dialog.close()
 const prior=route
 const view=publicView().split('/')
 ;[route,topic]=view
 route=route||'home'
 active=courses.find(c=>c.id===topic)||subjects.find(s=>s.id===topic)
 current=active?.rows?.find(l=>l.id===view[2])
 if(!Object.hasOwn(menu,route)&&!(route==='subject'&&active)&&!(route==='read'&&current))route='home'
 if(route!=='read'&&focus){focus=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 if(small.matches){left=false;right=false}
 if(route==='library'&&prior!=='library')filter='all'
 document.title=(route==='read'?current.title:route==='subject'?active.name:menu[route])+' · GOOSAGE STUDY'
 root.innerHTML=route==='read'?reader():shell(({home,library,course:studyPath,subject})[route]?.()||other())
 publicLinks(root);layout();window.scrollTo(0,0)
}
function normalize(t){return t.toLowerCase().replace(/\s/g,'')}
function results(q){
 const term=normalize(q), rows=[...subjects.map(s=>[s.name,s.category+(courses.some(c=>c.id===s.id)?'':' · 준비 중'),'#subject/'+s.id]),...lessons.map(l=>[l.title,l.name,toLesson(l)])]
 $('#hits').innerHTML=rows.filter(r=>normalize(r[0]+' '+r[1]).includes(term)).map(([t,desc,u])=>`<a href="${u}">${I('book',16)}${esc(t)}<small>${esc(desc)}</small></a>`).join('')||'<p>검색 결과가 없습니다.</p>'
 publicLinks($('#hits'))
}
function search(){
 dialog.innerHTML=`<div class="find-top">${I('search')}<input type="search" aria-label="과목, 강의 검색" placeholder="과목이나 강의를 검색하세요" id="query">${button('close','close','검색 닫기')}</div><div id="hits"></div>`
 results('');dialog.showModal();$('#query').focus()
}
function toggleFocus(on){
 focus=on;layout()
 const b=$('[data-act="focus"]')
 if(b){b.innerHTML=I(on?'exit':'full');b.title=on?'집중 모드 끝내기':'전체화면 집중 모드';b.setAttribute('aria-label',b.title)}
}
document.addEventListener('click',e=>{
 let a=e.target.closest('a')
 if(a){if(dialog.open)dialog.close();root.classList.remove('show');navigate(e,a);return}
 if(e.target===dialog){dialog.close();return}
 let b=e.target.closest('button');if(!b)return
 let k=b.dataset.act
 if(b.dataset.filter){filter=b.dataset.filter;render();return}
 if(k==='nav'){
   if(small.matches) {root.classList.toggle('show');b.setAttribute('aria-expanded',root.classList.contains('show'));return}
   compact=!compact
 }
 if(k==='search')search()
 if(k==='close')dialog.close()
 if(k==='smaller'||k==='larger')setFont(font+(k==='larger'?1:-1))
 if(k==='review'||k==='recent'){tab=k;$('#review').innerHTML=review();publicLinks($('#review'))}
 if(k==='notes'||k==='related'){panel=k;$('#side-content').innerHTML=sideContent();publicLinks($('#side-content'))}
 if(k==='left'){left=!left;if(innerWidth<1150)right=false}
 if(k==='right'){right=!right;if(innerWidth<1150)left=false}
 if(k==='shade'){left=false;right=false}
 if(k==='focus'){
   toggleFocus(!focus)
   if(focus)document.documentElement.requestFullscreen?.().catch(()=>{})
   else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 }
 if(k!=='nav'||!small.matches)layout()
})
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&focus)toggleFocus(false)})
document.addEventListener('input',e=>{
 if(e.target.id==='query')results(e.target.value)
 if(e.target.id!=='lesson-filter')return
 let any=false
 for(const d of document.querySelectorAll('#toc details')){
  let visible=false
  for(const a of d.querySelectorAll('a')){
    a.hidden=!normalize(a.textContent).includes(normalize(e.target.value))
    if(!a.hidden){any=true;visible=true}
  }
  for(const label of d.querySelectorAll('.section-label')){
    let a=label.nextElementSibling;label.hidden=true
    while(a?.tagName==='A'){if(!a.hidden)label.hidden=false;a=a.nextElementSibling}
  }
  d.hidden=!visible;d.open=true
 }
 $('#none').hidden=any
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open){
  root.classList.remove('show');if(focus)toggleFocus(false)
  if(small.matches){left=right=false;layout()}
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open)search()}
 if(e.key==='Enter'&&e.target.id==='query')$('#hits a')?.click()
})
small.addEventListener('change',()=>{left=!small.matches;right=false;layout()})

start().catch(()=>{root.textContent='교재를 열 수 없습니다. content 폴더의 JSON 파일과 과목 ID를 확인해 주세요.'})
