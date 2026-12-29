const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const chapters=all('article section')

function navigation(){
 const dialog=$('dialog')
 const links=all('aside a')
 dialog.append(...links.map(a=>a.cloneNode(true)))
 $('#contents').onclick=()=>{
  dialog.showModal()
  dialog.querySelector('[aria-current]')?.scrollIntoView({block:'center'})
 }
 dialog.onclick=ev=>{
  if(ev.target.closest('button,a'))dialog.close()
 }
 let current=-1
 function track(){
  const top=$('.bar').getBoundingClientRect().bottom+60
  const index=chapters.findLastIndex(el=>el.getBoundingClientRect().top<=top)
  if(current===index)return
  current=index
  for(const panel of [$('aside'),dialog]){
   panel.querySelector('[aria-current]')?.removeAttribute('aria-current')
   const link=panel.querySelectorAll('a')[index]
   if(!link)continue
   link.setAttribute('aria-current','location')
   if(panel.matches('aside') && (link.offsetTop<panel.scrollTop ||
      link.offsetTop+link.offsetHeight>panel.scrollTop+panel.clientHeight)){
    panel.scrollTop=link.offsetTop-panel.clientHeight/2
   }
  }
 }
 addEventListener('scroll',track,{passive:true})
 addEventListener('resize',track)
 track()
}

function keepPosition(){
 const lines=all('article h2,article h3,article h4,article p,article tr')
 // Measure a visible row before the shared reading controls change the layout.
 $('.bar').addEventListener('click',ev=>{
  if(!ev.target.closest('#less,#more,#focus'))return
  const edge=$('.bar').getBoundingClientRect().bottom
  const line=lines.find(el=>el.getBoundingClientRect().top>=edge)
  if(!line||line.getBoundingClientRect().top>innerHeight/2)return
  const top=line.getBoundingClientRect().top
  $('.bar').addEventListener('click',()=>{
   window.scrollBy(0,line.getBoundingClientRect().top-top)
  },{once:true})
 },true)
}

function recall(){
 const buttons=all('#chapter-20 td button')
 function toggle(btn,open){
  btn.setAttribute('aria-expanded',open)
  btn.nextElementSibling.hidden=!open
  btn.querySelector('small').textContent=open?'가리기':'펼치기'
 }
 function count(){
  const visible=buttons.filter(b=>!b.nextElementSibling.hidden).length
  $('.recall small').textContent=visible+' / '+buttons.length+'개 펼침'
 }
 for(const btn of buttons)btn.onclick=()=>{
  toggle(btn,btn.nextElementSibling.hidden)
  count()
 }
 for(const [id,open] of [['#hide-all',false],['#show-all',true]]){
  $(id).onclick=()=>{buttons.forEach(b=>toggle(b,open));count()}
 }
 count()
}

// Fold keyboard spellings for lookup only. Keep scientific notation in the reader.
const normalize=s=>s.normalize('NFKC').toLowerCase()
 .replace(/[\s_^·⋅*×]/g,'').replace(/−/g,'-').replace(/÷/g,'/')
 .replace(/°c/g,'℃').replace(/°f/g,'℉').replace(/μ/g,'u')

function search(){
 const input=$('#lookup'), panel=$('#matches'), list=$('#matches div')
 const entries=[]
 for(const section of chapters){
  let label=section.querySelector('h2').textContent
  for(const [i,node] of [...section.querySelectorAll('h2,h3,h4,p,tr')].entries()){
   if(node.matches('h3,h4'))label=section.querySelector('h2').textContent+' / '+node.textContent
   if(!node.id)node.id=section.id+'-line-'+i
   const text=node.cells?[...node.cells].map(c=>c.textContent).join(' · '):node.textContent
   const answer=node.querySelector('td div')
   const cue=node.querySelector('td button')?.firstChild.textContent
   entries.push({node,label,answer,cue,text,key:normalize(answer?cue+' '+answer.textContent:text)})
  }
 }
 function show(){
  const q=normalize(input.value)
  panel.hidden=!q
  list.replaceChildren()
  if(!q)return
  const results=entries.filter(e=>e.key.includes(q))
  $('#matches p').textContent=results.length?'검색 결과 '+results.length+'건':'일치하는 단위나 공식이 없습니다.'
  for(const {node,label,answer,cue,text} of results){
   const link=document.createElement('a'), title=document.createElement('small')
   link.href='#'+node.id
   title.textContent=label
   link.append(title,answer?(answer.hidden?cue:cue+' · '+answer.textContent):text)
   list.append(link)
  }
  panel.scrollTop=0
 }
 const close=()=>{panel.hidden=true}
 input.oninput=show
 input.onfocus=show
 input.onclick=show
 input.onkeydown=ev=>{
  if(ev.key==='Enter'&&!ev.isComposing)list.firstElementChild?.click()
  if(ev.key==='ArrowDown'&&list.firstElementChild){
   ev.preventDefault()
   list.firstElementChild.focus()
  }
 }
 list.onclick=ev=>{
  const link=ev.target.closest('a')
  if(!link)return
  ev.preventDefault()
  close()
  input.blur()
  const target=document.getElementById(link.hash.slice(1))
  if(location.hash!==link.hash)location.hash=link.hash
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center'})
 }
 document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&!panel.hidden){input.focus();close()}
 })
 for(const event of ['click','focusin']){
  document.addEventListener(event,ev=>{if(!ev.target.closest('.lookup'))close()})
 }
}

export function setup(){
 navigation()
 keepPosition()
 recall()
 search()
 const anchor=document.getElementById(location.hash.slice(1))
 if(anchor)anchor.scrollIntoView()
}
