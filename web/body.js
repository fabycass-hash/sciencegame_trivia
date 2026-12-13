const bodyItems=bank.filter(q=>q[0]==='Atlas')
const imageItems=bank.filter(q=>q[0]==='Lámina'||q[0]==='Yincana')
const isMR=q=>q[0]==='Yincana'
const facets={
 region:q=>isMR(q)?'Cabeza y cuello':q[1],
 system:q=>isMR(q)?'Nervioso':q[11],
 kind:q=>isMR(q)?'Resonancia':q[8],
 plane:q=>isMR(q)?q[1]:q[0]==='Atlas'?q[8]:q[5].view,
}
function renderPlate(img){
 const [w,h,url]=atlasMedia[img.file],[x,y]=img.at,[l,t,bw,bh]=img.box
 const r=Math.max(2.3,Math.min(5,Math.min(bw,bh)*.03))
 const [left,top,width,height]=[l,t,bw,bh]
 return `<figure class="plate"><div class="plateframe"><svg viewBox="${left} ${top} ${width} ${height}" role="img" aria-label="${esc(img.view)}. Identifica la estructura en el centro del anillo."><image x="${img.file.startsWith("vh")?0:(400-w)/2}" width="${w}" height="${h}" preserveAspectRatio="none" href="${url}"/><g transform="translate(${x} ${y}) scale(${r/6})"><circle r="6" fill="none" stroke="#042638" stroke-width="3.8"/><circle r="6" fill="none" stroke="#16efd3" stroke-width="2.1"/><circle r=".8" fill="#073643"/><circle r=".43" fill="#4effda"/></g></svg></div>
 <figcaption>${esc(img.kind)} · ${esc(img.view)}</figcaption></figure>`
}
let atlasRows=[],atlasImage=false
function atlas(mode){
 atlasImage=mode==='images'
 const data=atlasImage?imageItems:bodyItems.filter(q=>(q[11]==='Terminología')===(mode==='terms'))
 const keys={images:['kind','region','system','plane'],terms:['plane'],region:['region','system','plane'],system:['system','region','plane']}[mode]
 const names={region:'Región',system:'Sistema',kind:'Tipo de imagen',plane:atlasImage?'Vista o plano':'Unidad'}
 page({images:'Yincana visual',terms:'Terminología',region:'Anatomía regional',system:'Anatomía por sistemas'}[mode],
 `<p>${atlasImage?'Identifica la estructura en el centro del anillo. Puedes combinar modalidades o elegir una sola. La resonancia corresponde a un promedio anatómico cerebral.':'Cada ficha incluye una descripción, una relación funcional o anatómica y una referencia de lectura.'}</p>
 <div class="filters">${keys.map(k=>`<label>${names[k]}<select id="f-${k}"></select></label>`).join('')}</div>
 <div id="totals" aria-live="polite"></div>
 ${btn('Preparar evaluación '+icon('arrow-right'),'choose("Anatomía · "+atlasTitle(),atlasRows,false,[],true)','primary wide')}
 <details id="study"><summary>Repasar antes de la evaluación</summary><div id="cards"></div></details>`,'anatomy()')
 function update(changed){
  let rows=data
  keys.forEach((k,i)=>{
   const el=$('#f-'+k)
   if(i>changed){
    el.innerHTML='<option value="">Todo</option>'+unique(rows.map(facets[k])).sort((a,b)=>a.localeCompare(b,'es')).map(t=>'<option>'+esc(t)+'</option>').join('')
    el.onchange=()=>update(i)
   }
   if(el.value)rows=rows.filter(q=>facets[k](q)===el.value)
  })
  atlasRows=rows
  $('#study').open=false
  $('#totals').innerHTML='<p>'+rows.length+(atlasImage?' estaciones · '+unique(rows.map(facets.kind)).length+' modalidades':' ejercicios · '+rows.length/3+' fichas')+'</p>'
  $('#cards').innerHTML=''
  $('#study').ontoggle=()=>{if($('#study')?.open)studyCard(0)}
 }
 update(-1)
}
function atlasTitle(){
 return [...document.querySelectorAll('.filters select')].map(s=>s.value).filter(Boolean).join(' · ')||(atlasImage?'Yincana':'Teoría')
}
function studyCard(i){
 const cards=atlasImage?atlasRows:atlasRows.filter(q=>q[10]===0)
 const q=cards[i]
 $('#cards').innerHTML=`<div class="spread">${btn('Anterior','studyCard('+(i||cards.length)+ '-1)')} ${i+1} / ${cards.length} ${btn('Siguiente','studyCard('+((i+1)%cards.length)+')')}</div>
 ${visual(q)}<h3>${esc(atlasImage?q[2]:q[2].split('? ')[1])}</h3>
 <details><summary>Ver respuesta</summary><h3>${esc(q[3][0])}</h3><p>${esc(q[4])}</p><small>${esc(q[9])}</small></details>`
}
