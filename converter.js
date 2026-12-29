// One factor per unit, expressed in the group's base unit (NIST SP 811, B.8).
const pressure={Pa:1,hPa:100,kPa:1000,MPa:1e6,bar:1e5,mbar:100,atm:101325,
 'kgf/cm²':98066.5,'kgf/m²':9.80665,'N/mm²':1e6,mmHg:133.322387415,cmHg:1333.22387415,
 mHg:133322.387415,'mmH₂O':9.80665,'cmH₂O':98.0665,'mH₂O':9806.65,Torr:101325/760,psi:6894.757293168}
const temperatures=['℃','℉','K','°R']
const density={'kg/m³':1,'g/cm³':1000,'g/mL':1000,'kg/L':1000,'g/L':1,'t/m³':1000}
const volumePerMass={'m³/kg':1,'L/kg':.001,'cm³/g':.001,'mL/g':.001}
const gasUnits=['mol','kmol','g','kg','Nm³','L (표준)','m³ (지정)','L (지정)']
const R=8.31446261815324 // kPa·m³/(kmol·K), CODATA
const standard=R*273.15/101.325
const btu=1055.05585262
const simple=(name,base,factors,from,to,value=1,note='')=>
 ({name,base,factors,units:Object.keys(factors),from,to,value,note})

export const groups={
 mass:simple('질량','kg',{t:1000,kg:1,g:.001,mg:1e-6,μg:1e-9,lb:.45359237},'kg','g'),
 length:simple('길이','m',{km:1000,m:1,cm:.01,mm:.001,μm:1e-6,nm:1e-9,in:.0254,ft:.3048,yd:.9144,mi:1609.344},'m','cm'),
 area:simple('면적','m²',{'km²':1e6,'m²':1,'cm²':1e-4,'mm²':1e-6,ha:1e4,평:400/121},'m²','cm²',1,'길이의 배율을 제곱합니다. 1평은 약 3.3058 m²입니다.'),
 volume:simple('부피','m³',{'m³':1,'dm³':.001,L:.001,mL:1e-6,'cm³':1e-6,cc:1e-6,'mm³':1e-9},'m³','L',1,'길이의 배율을 세제곱합니다. 1 L = 1 dm³입니다.'),
 force:simple('힘','N',{N:1,kN:1000,kgf:9.80665,tf:9806.65,gf:.00980665},'kgf','N',1,'kg은 질량, kgf는 힘입니다. 표준중력가속도는 9.80665 m/s²입니다.'),
 pressure:simple('압력','Pa',pressure,'atm','kPa',1,'압력 기준은 그대로 유지합니다. 수주와 수은주는 관용 환산값을 씁니다.'),
 energy:simple('에너지·열량','J',{J:1,kJ:1000,MJ:1e6,GJ:1e9,Wh:3600,kWh:36e5,'N·m':1,'kPa·m³':1000,
  'kgf·m':9.80665,cal:4.184,kcal:4184,'kcal (IT)':4186.8,'BTU (IT)':btu},'kWh','kJ',1,
  'cal과 kcal는 열화학 기준입니다. 국제증기표 기준은 IT로 구분합니다.'),
 power:simple('동력','W',{W:1,kW:1000,MW:1e6,'J/s':1,'kJ/s':1000,'kJ/h':1000/3600,
  'kcal/h':4184/3600,'kcal/h (IT)':4186.8/3600,PS:75*9.80665,hp:745.69987158227,RT:12000*btu/3600},
  'kW','kcal/h',1,'kcal/h는 열화학 기준입니다. PS는 미터마력, hp는 기계마력, RT는 미국 냉동톤입니다.'),
 temperature:{name:'온도',units:temperatures,from:'℃',to:'K',value:25,
  note:'온도 자체를 절대온도 K를 거쳐 바꿉니다. 절대영도보다 낮은 값은 사용할 수 없습니다.'},
 delta:{name:'온도차',units:temperatures,from:'℃',to:'℉',value:10,
  note:'온도차 ΔT에는 영점 보정을 하지 않습니다. 냉각에 따른 음의 변화량도 입력할 수 있습니다.'},
 density:{name:'밀도·비체적',units:[...Object.keys(density),...Object.keys(volumePerMass)],
  from:'kg/m³',to:'m³/kg',value:1000,note:'같은 상태에서 밀도 ρ와 비체적 v는 서로 역수입니다. 두 값 모두 양수여야 합니다.'},
 gauge:{name:'계기압·절대압',units:Object.keys(pressure),from:'kPa',to:'kPa',value:0,
  note:'현지 대기압을 입력하세요. 기본값은 1기압입니다. 음의 계기압은 대기압보다 낮은 압력을 나타냅니다.'},
 gas:{name:'몰·질량·기체 체적',units:gasUnits,from:'kmol',to:'Nm³',value:3,
  note:'체적은 이상기체 기준입니다. 표준은 0 ℃, 절대압 101.325 kPa이며 지정 체적은 입력한 온도와 절대압을 따릅니다.'},
 molar:{name:'분자량·몰질량',units:['g','kg'],targets:['g/mol','kg/kmol'],from:'g',to:'g/mol',value:64,
  note:'분자로 이루어진 순물질의 상대 분자량은 몰질량을 g/mol로 나타낸 수치와 실용상 같습니다. 상대 분자량에는 단위가 없습니다.'}
}

const fmt=n=>Number(n.toPrecision(11)).toString().replace('e+','e')
function check(pass,message){
 if(!pass)throw Error(message)
}
function numeric(raw,label){
 const text=String(raw).trim()
 check(/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text),label+'에 숫자를 입력하세요.')
 const x=Number(text.replaceAll(',',''))
 check(Number.isFinite(x)&&(x!==0||!/[1-9]/.test(text.split(/e/i)[0])),'숫자의 범위를 확인하세요.')
 return x
}
function positive(raw,label){
 const x=numeric(raw,label)
 check(x>0,label+'은(는) 0보다 커야 합니다.')
 return x
}
function needs(from,to){
 const pair=[from,to]
 const mass=pair.filter(u=>u==='kg'||u==='g').length
 const actual=pair.filter(u=>u.includes('지정')).length
 const normal=pair.filter(u=>u==='Nm³'||u==='L (표준)').length
 return {mass:mass===1,actual:actual===1,normal:normal===1}
}

export function convert(type,from,to,raw,options={}){
 const group=groups[type]
 const x=numeric(raw,'입력값')
 const steps=[]
 const step=s=>steps.push(s)
 let y
 if(group.factors){
  const a=group.factors[from], b=group.factors[to]
  step('목표값 = 입력값 × 입력 단위의 계수 ÷ 목표 단위의 계수')
  step(fmt(x)+' × '+fmt(a)+' = '+fmt(x*a)+' '+group.base)
  step(fmt(x*a)+' ÷ '+fmt(b))
  y=x*a/b
 }else if(type==='temperature'||type==='delta'){
  const delta=type==='delta'
  const scale=u=>u==='℉'||u==='°R'?1.8:1
  const offset=u=>delta?0:u==='℃'?273.15:u==='℉'?459.67:0
  const k=(x+offset(from))/scale(from)
  check(delta||k>=0,'절대영도(0 K) 미만입니다.')
  step(delta?'온도차 1 K = 1 ℃ = 1.8 ℉ = 1.8 °R':'K = ℃ + 273.15 = (℉ + 459.67) ÷ 1.8 = °R ÷ 1.8')
  step('('+fmt(x)+(offset(from)?' + '+offset(from):'')+') ÷ '+scale(from)+' = '+fmt(k)+' K')
  step(fmt(k)+' × '+scale(to)+(offset(to)?' − '+offset(to):''))
  y=k*scale(to)-offset(to)
  if(!delta&&Math.abs(y)<1e-12)y=0
 }else if(type==='gauge'){
  const atm=positive(options.atm,'대기압')
  const gauge=options.direction!=='absolute'
  const kpa=x*pressure[from]/1000
  const result=gauge?kpa+atm:kpa-atm
  check((gauge?result:kpa)>=0,'절대압력이 음수가 됩니다. 대기압과 입력값을 확인하세요.')
  step(gauge?'절대압 = 계기압 + 대기압':'계기압 = 절대압 − 대기압')
  step(fmt(x)+' '+from+' = '+fmt(kpa)+' kPa')
  step(fmt(kpa)+(gauge?' + ':' − ')+fmt(atm)+' = '+fmt(result)+' kPa')
  y=result*1000/pressure[to]
  step(fmt(result)+' × 1000 ÷ '+fmt(pressure[to]))
 }else if(type==='density'){
  check(x>0,'밀도와 비체적은 0보다 커야 합니다.')
  const a=from in density, b=to in density
  const factor=(a?density:volumePerMass)[from]
  const divisor=(b?density:volumePerMass)[to]
  const base=x*factor
  step(a===b?'같은 물리량의 단위만 바꿉니다.':a?'v = 1 / ρ':'ρ = 1 / v')
  step(fmt(x)+' × '+fmt(factor)+' = '+fmt(base)+(a?' kg/m³':' m³/kg'))
  const converted=a===b?base:1/base
  if(a!==b)step('1 ÷ '+fmt(base)+' = '+fmt(converted)+(b?' kg/m³':' m³/kg'))
  step(fmt(converted)+' ÷ '+fmt(divisor))
  y=converted/divisor
 }else if(type==='molar'){
  const n=positive(options.amount,'물질량')
  check(x>0,'질량은 0보다 커야 합니다.')
  const grams=x*(from==='kg'?1000:1)
  y=grams/n
  step('몰질량 M = 질량 m / 물질량 n')
  step(fmt(x)+' '+from+' = '+fmt(grams)+' g')
  step(fmt(grams)+' g ÷ '+fmt(n)+' mol = '+fmt(y)+' g/mol')
  step('상대 분자량 ≈ '+fmt(y)+' (무차원)')
 }else if(type==='gas'){
  check(x>=0,'물질량·질량·체적은 음수가 될 수 없습니다.')
  const need=needs(from,to)
  const M=need.mass?positive(options.M,'몰질량'):1
  const normal=options.rounding==='textbook'?22.4:standard
  let actual=1
  if(need.normal)step('표준 몰체적 = '+fmt(normal)+' m³/kmol'+(normal===22.4?' (교재 근사)':' (RT/P)'))
  if(need.actual){
   const T=numeric(options.temp,'기체 온도')+273.15
   const P=positive(options.abs,'절대압력')
   check(T>0,'이상기체 온도는 0 K보다 높아야 합니다.')
   actual=R*T/P
   step('T = '+fmt(T-273.15)+' + 273.15 = '+fmt(T)+' K')
   step('V/n = RT/P = '+fmt(R)+' × '+fmt(T)+' ÷ '+fmt(P)+' = '+fmt(actual)+' m³/kmol')
  }
  // Units of each quantity per kmol. Within one dimension the shared divisor cancels.
  const factors={mol:1000,kmol:1,g:M*1000,kg:M,'Nm³':normal,'L (표준)':normal*1000,
   'm³ (지정)':actual,'L (지정)':actual*1000}
  if(need.mass||need.actual||need.normal){
   if(need.mass)step('m = nM · 몰질량 M = '+fmt(M)+' kg/kmol')
   if(need.normal||need.actual)step('V = n × 몰체적')
   const n=x/factors[from]
   step('n = '+fmt(x)+' ÷ '+fmt(factors[from])+' = '+fmt(n)+' kmol')
   step(fmt(n)+' × '+fmt(factors[to]))
   y=n*factors[to]
  }else{
   const factor=factors[to]/factors[from]
   step('같은 물리량의 단위만 바꿉니다.')
   step(fmt(x)+' × '+fmt(factor))
   y=x*factor
  }
 }
 check(Number.isFinite(y)&&!steps.some(s=>/NaN|Infinity/.test(s)),'계산 범위를 벗어났습니다.')
 check(y!==0||x===0||type==='temperature'||type==='gauge','계산값이 너무 작습니다.')
 return {value:y,steps}
}

const optionsFor=list=>list.map(u=>'<option>'+u+'</option>').join('')
const field=(id,label,value)=>'<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'" autocomplete="off"></label>'
const dropdown=(id,label,items)=>'<label>'+label+'<select id="'+id+'">'+optionsFor(items)+'</select></label>'

export function setup(main,lesson){
 const types=Object.keys(groups)
 const requested=new URLSearchParams(location.search).get('type')
 let type=types.includes(requested)?requested:'pressure'
 const $=s=>main.querySelector(s)
 const pick=(a,b)=>types.slice(a,b).map(key=>'<option value="'+key+'">'+groups[key].name+'</option>').join('')
 main.innerHTML=`<div class="calc-title"><div><a class="eyebrow" href="../../lab/">실험실</a>　/　기초물리학
 <h1>단위환산 계산기</h1></div><a class="lesson-link" href="${lesson}">제00강 교재로 →</a></div>
 <div class="workspace"><div class="entry">
 <label>환산 종류<select id="type"><optgroup label="단위와 척도">${pick(0,10)}</optgroup>
 <optgroup label="물리량과 기준 변환">${pick(10)}</optgroup></select></label>
 <div class="calc-head"><h2></h2><button id="reset">예시로 초기화</button></div>
 <div id="values"></div><div id="conditions"></div>
 </div><div class="solution"><div id="result" role="status" aria-live="polite" aria-atomic="true"></div>
 <div class="derivation"><h2>공식과 계산 과정</h2><ol></ol></div>
 <div class="criteria"><p></p><a></a></div></div></div>`
 const val=id=>$('#'+id)?.value
 function render(){
  const g=groups[type]
  $('#type').value=type
  $('.calc-head h2').textContent=g.name
  $('#values').innerHTML=field('number',type==='molar'?'질량':'입력값',g.value)+
   '<div class="pair">'+dropdown('from','입력 단위',g.units)+
   (type==='molar'?'<span>→</span>':'<button id="swap" aria-label="입력과 결과 바꾸기" title="입력과 결과 바꾸기">⇄</button>')+
   dropdown('to','결과 단위',g.targets||g.units)+'</div>'
  $('#from').value=g.from
  $('#to').value=g.to
  const criteria=$('.criteria')
  criteria.querySelector('p').textContent=g.note||'입력 단위와 목표 단위의 기준값을 이용해 환산합니다.'
  const link=criteria.querySelector('a')
  link.href=lesson+'#'+(type==='delta'?'temperature':type)
  link.textContent='교재에서 '+g.name+' 보기 →'
  $('#conditions').innerHTML=type==='gas'?
    field('M','몰질량 (g/mol 또는 kg/kmol)',32)+
    dropdown('rounding','표준 몰체적 (m³/kmol)',['22.41397… · 이상기체','22.4 · 교재 근사'])+
    field('temp','지정 온도 (℃)',25)+field('abs','지정 절대압력 (kPa)',101.325):
   type==='gauge'?dropdown('direction','압력 기준',['계기압 → 절대압','절대압 → 계기압'])+field('atm','현지 대기압 (kPa)',101.325):
   type==='molar'?field('amount','물질량 (mol)',2):''
  if($('#swap'))$('#swap').onclick=()=>{
   const reversed=calculate()
   if(!reversed)return
   const old=val('from')
   $('#from').value=val('to')
   $('#to').value=old
   if(type==='gauge')$('#direction').selectedIndex=1-$('#direction').selectedIndex
   $('#number').value=Number(reversed.value.toPrecision(15)).toString()
   calculate()
  }
  calculate()
 }
 function calculate(){
  const from=val('from'),to=val('to')
  if(type==='gas'){
   const need=needs(from,to)
   for(const [id,show] of Object.entries({M:need.mass,rounding:need.normal,temp:need.actual,abs:need.actual})){
    $('#'+id).parentElement.hidden=!show
   }
  }
  const settings={M:val('M'),abs:val('abs'),temp:val('temp'),amount:val('amount'),atm:val('atm'),
   rounding:$('#rounding')?.selectedIndex?'textbook':'standard',
   direction:$('#direction')?.selectedIndex?'absolute':'gauge'}
  const result=$('#result'), steps=$('.derivation ol')
  steps.replaceChildren()
  const tag=type==='gauge'?(settings.direction==='absolute'?'계기압':'절대압'):type==='delta'?'온도차':type==='molar'?'몰질량':'환산 결과'
  try{
   const answer=convert(type,from,to,val('number'),settings)
   result.innerHTML='<span></span><output></output><small>최대 유효숫자 11자리로 표시</small>'
   result.querySelector('span').textContent=tag
   result.querySelector('output').textContent=fmt(answer.value)+' '+to
   for(const [i,line] of answer.steps.entries()){
    const item=document.createElement('li')
    const last=i===answer.steps.length-1&&type!=='molar'
    item.textContent=line+(last?' ≈ '+fmt(answer.value)+' '+to:'')
    steps.append(item)
   }
   if(type==='molar'&&to==='kg/kmol'){
    const item=document.createElement('li')
    item.textContent='1 g/mol = 1 kg/kmol'
    steps.append(item)
   }
   $('.derivation').hidden=false
   return answer
  }catch(err){
   result.textContent=err.message
   $('.derivation').hidden=true
  }
 }
 $('#type').onchange=()=>{
  type=val('type')
  const url=new URL(location.href)
  url.searchParams.set('type',type)
  history.replaceState(null,'',url)
  render()
 }
 $('.entry').oninput=ev=>{if(ev.target.id!=='type')calculate()}
 $('#reset').onclick=render
 render()
}
