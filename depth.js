const deepItems=bank.filter(q=>q[0]==='Profundización')
function curriculum(bio,visual=false,initial=''){
 const area=bio?'Biología':'Anatomía'
 const answer=q=>q[0]==='Atlas'?q[7].slice(6):q[3][0]
 const system=q=>visual?q[8]:bio?q[1]:q[11]
 const region=q=>visual?q[5].region:q[1]
 const unit=q=>visual?q[5].view:q[8]
 const level=q=>{
  if(visual)return q[5].level
  if(q[0]==='Biología')return [0,1,4].includes(q[10])?'Básico':'Avanzado'
  return q[10]===0?'Básico':'Avanzado'
 }
 const rows=visual?labItems.filter(q=>q[1]===area):[
  ...deepItems.filter(q=>(q[11]==='Biología')===bio),
  ...(bio?bank.filter(q=>q[0]==='Biología'):bodyItems.filter(q=>q[11]!=='Muscular'))
 ]
 const systems={Muscular:'Sistema muscular',Óseo:'Huesos y reparos óseos',Cardiovascular:'Sangre y vasos',Linfático:'Sistema linfático',Nervioso:'Sistema nervioso'}
 const fields=[['system',bio?'Tema':'Sistema',system],...bio?[]:[['region','Región',region]],['unit',visual?'Lámina':'Unidad',unit],['level','Dificultad',level]]
 const back=bio?'academic("Biología")':'anatomy()'
 page(visual?'Práctica con imágenes':area+' por niveles',`
 <p>${visual?'Identifica o localiza estructuras en las láminas.':bio?'Desde la organización celular hasta la ecología.':'Elige el sistema y después la región. Puedes estudiar todas sus unidades o concentrarte en una sola.'}</p>
 <div class="actions">${btn('Teoría','switchCourse(false)',visual?'soft':'primary')}${btn('Imágenes','switchCourse(true)',visual?'primary':'soft')}</div>
 <div class="filters curriculum">${fields.map(([id,title])=>'<label>'+title+'<select id="course-'+id+'"></select></label>').join('')}
 ${visual?'<label>Ejercicio<select id="exercise"><option>Identificar</option><option>Localizar</option><option>Mixto</option></select></label>':''}</div>
 <p class="small">Básico · reconocimiento y función general. Avanzado · detalles, relaciones y mecanismos. Los niveles son orientativos.</p>
 <label>Buscar en la selección<input type="search" id="lookup" placeholder="${bio?'Ej. mitocondria':'Ej. bíceps, surco radial'}"></label>
 <div id="summary" aria-live="polite"></div><button class="primary wide" id="practice">Preparar evaluación</button>
 <details id="review"><summary>Consultar temario y respuestas</summary><div id="syllabus"></div></details>`,back)
 const select=id=>$('#course-'+id)
 window.switchCourse=target=>{
  if(target===visual)return
  const current=select('system').value
  const next=target?systems[current]:Object.keys(systems).find(k=>systems[k]===current)
  const reg=select('region')?.value,lvl=select('level').value
  curriculum(bio,target,next||'')
  for(const [id,value] of [['region',reg],['level',lvl]]){
   const el=select(id)
   if(value&&next&&el&&Array.from(el.options).some(o=>o.value===value)){el.value=value;el.onchange()}
  }
 }
 let filtered=[]
 function update(changed=-1){
  let pool=rows
  fields.forEach(([id,title,get],i)=>{
   const el=select(id)
   if(i>changed){
    const values=unique(pool.map(get)).sort((a,b)=>a.localeCompare(b,'es'))
    if(id==='level')values.reverse()
    const keep=changed===-1&&i===0?initial:id==='level'?el.value:''
    el.innerHTML='<option value="">Todo</option>'+values.map(s=>'<option>'+esc(s)+'</option>').join('')
    if(values.includes(keep))el.value=keep
    el.onchange=()=>{ $('#lookup').value='';update(i) }
   }
   if(el.value)pool=pool.filter(q=>get(q)===el.value)
  })
  const terms=norm($('#lookup').value).split(' ')
  filtered=pool.filter(q=>{
   const hay=norm([answer(q),unit(q),q[2],q[4]].join(' '))
   return terms.every(t=>hay.includes(t))
  })
  const count=filtered.length
  $('#summary').innerHTML='<p><strong>'+count+(visual?' estaciones':' preguntas')+'</strong> · '+unique(filtered.map(q=>q[7])).length+' objetivos de estudio</p>'
  $('#practice').disabled=!count
  $('#review').hidden=!count
  $('#review').open=false
  $('#syllabus').replaceChildren()
 }
 $('#lookup').oninput=()=>update(fields.length)
 $('#practice').onclick=()=>{
  const pool=filtered.map(q=>{
   const copy=q.slice()
   copy.course=true
   if(visual)copy.labMode=$('#exercise').selectedIndex
   return copy
  })
  const title=[area,...fields.map(([id])=>select(id).value)].filter(Boolean).join(' · ')
  choose(title,pool,false,[],true)
 }
 $('#review').ontoggle=()=>{
  if(!$('#review')?.open)return
  const groups=new Map()
  for(const q of filtered){
   if(!groups.has(q[7]))groups.set(q[7],[])
   groups.get(q[7]).push(q)
  }
  const box=$('#syllabus')
  box.replaceChildren()
  for(const group of groups.values()){
   const q=group[0],entry=document.createElement('details')
   entry.innerHTML='<summary>'+esc(q[0]==='Biología'?q[7].startsWith('bio-')?unit(q)+' · '+q[2].split(' · ')[0]:q[2]:answer(q))+'</summary>'
   entry.ontoggle=()=>{
    if(entry.open&&entry.children.length===1)entry.insertAdjacentHTML('beforeend',visualHTML(group))
   }
   box.append(entry)
  }
 }
 function visualHTML(group){
  return (visual?labFigure(group[0]):'')+group.map(q=>'<p><b>'+level(q)+'</b> · '+esc(q[2])+'</p><strong>'+esc(q[3][0])+'</strong><p>'+esc(q[4])+'</p>').join('')+'<small>'+esc(group[0][9])+'</small>'
 }
 update()
}
