// El documento solo vive en memoria. Se persisten únicamente las trivias guardadas.
let draft,editIndex=-1,loadId=0
const savedSets=()=>JSON.parse(localStorage.getItem('sabe-sets')||'[]')
function creator(){
 loadId++
 const sets=savedSets()
 page('Crear cuestionario',`<p>Diseña tus propias evaluaciones de 10 o 30 preguntas. Solo se guardan en este dispositivo.</p>
 <div class="list">${row('Manual · escribir preguntas','manual()','layers')}${row('Documento · generar desde PDF','documentPage()','book-open')}</div>
 <h2>Mi biblioteca</h2><div class="list">${sets.map((s,i)=>row(s.title+' · '+s.items.length+' preguntas','manual('+i+')')).join('')||'<p>Todavía no tienes trivias guardadas.</p>'}</div>`)
}
function manual(idx=-1){
 draft=idx<0?{title:'',items:[]}:savedSets()[idx]
 editIndex=idx;editor()
}
function editor(){
 const count=draft.items.length
 page('Editar cuestionario',`<p>${count} de 30 preguntas · ${count<10?'Necesitas '+(10-count)+' más para empezar':'Versión rápida disponible'}</p>
 <label>Título<input maxlength="70" placeholder="Mi cuestionario" value="${esc(draft.title)}" oninput="draft.title=this.value"></label>
 <div class="actions">${count<30?btn('Añadir pregunta','itemForm()','active'):''}${btn('Guardar','saveSet()')}${count>=10?btn(icon('play')+' Iniciar','playSet()','active'):''}${editIndex>=0?btn('Eliminar trivia','removeSet()'):''}</div>
 <p class="small">Comprueba el enunciado, las opciones y la respuesta correcta. Guarda antes de salir.</p>
 <div class="list">${draft.items.map(([q,a],i)=>btn('<span>'+ (i+1)+'. '+esc(q)+'<br><small class="muted">Correcta · '+esc(a[0])+'</small></span>'+icon('chevron-right'),'itemForm('+i+')','option')).join('')}</div>`,'creator()')
}
function saveSet(){
 if(!draft.title.trim())return error(Error('Escribe un título.'))
 const sets=savedSets()
 const pos=editIndex<0?sets.length:editIndex
 sets[pos]=draft
 try{localStorage.setItem('sabe-sets',JSON.stringify(sets));editIndex=pos;editor();popup('Guardada','Tu trivia está disponible en Crear → Mi biblioteca.')}catch{error(Error('No hay espacio disponible en este dispositivo.'))}
}
function removeSet(){
 popup('¿Eliminar la trivia?','Esta acción se aplica a la copia guardada.'+btn('Eliminar','deleteSet()','wide primary'))
}
function deleteSet(){
 let sets=savedSets();sets.splice(editIndex,1);localStorage.setItem('sabe-sets',JSON.stringify(sets));modal.close();creator()
}
function itemForm(i=-1){
 const [q,a]=draft.items[i]||['',['','','','']]
 popup('Pregunta '+(i<0?draft.items.length+1:i+1),`<form onsubmit="updateItem(event,${i})"><label>Enunciado<textarea required maxlength="700" name="prompt">${esc(q)}</textarea></label>
 <div class="small">Marca la respuesta correcta</div>
 ${a.map((v,j)=>`<label class="row"><input type="radio" name="right" aria-label="Correcta ${j+1}" value="${j}" ${j===0?'checked':''}><input name="choice" required placeholder="Opción ${j+1}" maxlength="180" value="${esc(v)}"></label>`).join('')}
 <button class="primary wide">Aplicar</button></form>${i<0?'':btn('Quitar pregunta','draft.items.splice('+i+',1);modal.close();editor()','wide')}`)
}
function updateItem(e,i){
 e.preventDefault()
 const data=new FormData(e.target),q=data.get('prompt').trim(),a=data.getAll('choice').map(x=>x.trim())
 if(!q||a.includes('')||new Set(a.map(x=>x.toLowerCase())).size<4)return error(Error('Completa el enunciado y cuatro opciones diferentes.'))
 if(draft.items.some(([t],j)=>j!==i&&t.toLowerCase()===q.toLowerCase()))return error(Error('Este enunciado ya existe.'))
 a.unshift(a.splice(Number(data.get('right')),1)[0])
 draft.items[i<0?draft.items.length:i]=[q,a];modal.close();editor()
}
function playSet(){
 choose(draft.title||'Mi cuestionario',shuffle(draft.items.map(([q,a])=>['Personal','',q,a,'','',1])),false,[],false,true)
}
function documentPage(){
 page('Cuestionario desde PDF',`<p>Selecciona un PDF de 1 a 4 páginas con texto seleccionable. Su contenido se procesa aquí. Evita datos personales.</p>
 <label>Documento<input type="file" accept="application/pdf,.pdf" id="document"></label>
 <label>Versión<select id="amount"><option value="10">Rápida · 10 preguntas</option><option value="30">Completa · 30 preguntas</option></select></label>
 ${btn('Generar preguntas','generatePDF(this)','wide primary')}<p role="status" id="status"></p>
 <p class="small">Se generan ejercicios de completar frases con cuatro alternativas extraídas del texto. No hay reconocimiento de imágenes. Revisa cada pregunta antes de guardar.</p>`,'creator()')
}
const stopWords=new Set('desde entre hacia cuando sobre hasta donde mientras durante siempre mismo misma todos todas estos estas otros otras según también puede pueden tiene tienen forma porque siendo tanto través antes después dicho dicha entonces además parte embargo como para para cada tanto algún alguna ningún aunque cuales quiere debemos serán primer entre cuatro cinco seis siete ocho nueve diez'.split(' '))
function fromText(text,n){
 let lines=text.normalize('NFC').replace(/-\s*\n/g,'').replace(/\s+/g,' ').split(/(?<=[.!?;])\s+/).map(s=>s.trim()).filter(s=>s.length>=30&&s.length<=550)
 const terms=s=>[...s.matchAll(/\p{L}{4,}/gu)].filter(m=>!stopWords.has(m[0].toLowerCase()))
 let words=unique(lines.flatMap(s=>terms(s).map(m=>m[0].toLowerCase())))
 let used=new Set(),result=[]
 for(let turn=0;turn<3;turn++)for(let line of shuffle(lines)){
  const matches=terms(line).filter(m=>!used.has(m[0].toLowerCase())&&line.toLowerCase().split(m[0].toLowerCase()).length===2)
  let m=shuffle(matches).sort((a,b)=>b[0].length-a[0].length)[0]
  if(!m)continue
  let answer=m[0].toLowerCase()
  let alternatives=shuffle(words.filter(w=>!line.toLowerCase().includes(w))).sort((a,b)=>Number(b.endsWith(answer.slice(-1)))-Number(a.endsWith(answer.slice(-1))))
  if(alternatives.length<3)continue
  used.add(answer)
  result.push(['Completa según el documento · '+line.slice(0,m.index)+'____'+line.slice(m.index+m[0].length),[answer,...alternatives.slice(0,3)]])
  if(result.length===n)return result
 }
 throw Error('El texto permite crear '+result.length+' preguntas. Prueba con más frases completas o una versión más corta.')
}
async function generatePDF(button){
 const file=$('#document').files[0],n=Number($('#amount').value),status=$('#status'),id=++loadId
 if(!file){status.textContent='Selecciona un archivo PDF.';return}
 status.textContent='Leyendo el documento en este dispositivo…';button.disabled=true
 let doc
 try{
  if(file.size>25000000)throw Error('El documento supera 25 MB. Comprime el PDF e inténtalo de nuevo.')
  doc=await openPDF(new Uint8Array(await file.arrayBuffer()))
  if(doc.numPages>4)throw Error('Se admiten hasta 4 páginas. El archivo contiene '+doc.numPages+'.')
  let text=''
  for(let i=1;i<=doc.numPages;i++){
   let content=await (await doc.getPage(i)).getTextContent()
   text+=content.items.map(r=>r.str+(r.hasEOL?'\n':' ')).join('')+' '
  }
  if(!text.trim())throw Error('No se detectó texto seleccionable. Usa un PDF con texto.')
  if(id!==loadId||!status.isConnected)return
  draft={title:'Cuestionario del documento',items:fromText(text,n)}
  editIndex=-1;editor()
 }catch(e){status.textContent=doc||e.message.includes('25 MB')?e.message:'No se pudo abrir el PDF. Usa un archivo válido, sin contraseña.'}
 finally{button.disabled=false;if(doc)await doc.destroy()}
}
