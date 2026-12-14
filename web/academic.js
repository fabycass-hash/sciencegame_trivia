const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
const signature=q=>q[3].map(norm).sort().join('|')
const academicId=q=>q[7]+'-'+q[10]
function selectItems(rows,seen=[],limit=65){
 const used=new Set(seen),items=[],signatures=new Set(),stems=new Set(),concepts=new Map(),units=new Map(),skills=new Map()
 let candidates=shuffle(rows)
 // Priorizar contenidos inéditos, alternar unidades y evitar dos preguntas seguidas sobre la misma relación.
 for(let turn=0;turn<limit&&candidates.length;turn++){
  let best,score=Infinity
  for(const q of candidates){
   let concept=q[7],unit=q[8],skill=q[10],last=items.at(-1)
   const cost=(used.has(academicId(q))?10000:0)+(concepts.get(concept)||0)*100+(units.get(unit)||0)*5+(skills.get(skill)||0)*2+(last?.[8]===unit?10:0)+(last?.[10]===skill?10:0)
   if(cost<score){score=cost;best=q}
  }
  candidates=candidates.filter(q=>q!==best)
  if(stems.has(best[2])||signatures.has(signature(best))){turn--;continue}
  items.push(best);stems.add(best[2]);signatures.add(signature(best))
  for(let [map,index] of [[concepts,7],[units,8],[skills,10]])map.set(best[index],(map.get(best[index])||0)+1)
 }
 return items
}
function cleanSession(qs){
 const seenOptions=new Set(),seenQuestions=new Set(),formulas=new Set()
 return qs.filter(q=>{
  const stem=norm(q[2])+JSON.stringify(q[5]),answers=signature(q)
  const formula=!q[7]&&q[0]!=='Reto'&&q[4]&&q[0]!=='Personal'?q[2].replace(/[0-9]+/g,'#'):null
  if(seenOptions.has(answers)||seenQuestions.has(stem)||formula&&formulas.has(formula))return false
  seenOptions.add(answers);seenQuestions.add(stem);if(formula)formulas.add(formula)
  return true
 })
}
function anatomy(){
 section=2;level=1
 page('Anatomía humana',`<p>Estudia por región o sistema y practica la identificación de estructuras.</p>
 <h3>Estudio por niveles</h3><div class="list">
 ${row('Sistema muscular · Elegir región','curriculum(false,false,"Muscular")','layers')}
 ${row('Todos los sistemas · Básico y avanzado','curriculum(false)','book-open')}
 ${row('Yincanas por región y nivel','curriculum(false,true)','layers')}
 </div>
 <div class="list">${row('Yincanas por sistema · Identificar y localizar','lab("Anatomía")','layers')}</div>
 <h3>Atlas y teoría</h3><div class="list">
 ${row('Anatomía regional','atlas("region")','layers')}
 ${row('Anatomía por sistemas','atlas("system")','layers')}
 ${row('Terminología y movimientos','atlas("terms")','book-open')}
 ${row('Anatomía patológica · Netter','pathology()','book-open')}
 ${row('Prueba teórica · Neuroanatomía','academic("Anatomía")','book-open')}
 </div><h3>Reconocimiento visual</h3><div class="list">
 ${row('Yincana por imagen, región o sistema','atlas("images")','layers')}
 ${row('Mis láminas · PDF, fantomas y cortes','reader()','book-open')}
 ${row('Yincana · Resonancia magnética','stations()','layers')}</div>
 <h3>Práctica por nivel</h3><p>Selecciones breves por región, sistema y dificultad.</p>
 <div class="list">${row('Anatomía topográfica','subject("Anatomía topográfica")')}${row('Anatomía sistémica','subject("Anatomía sistémica")')}</div>`)
}
let academicMode
function academic(m){
 academicMode=m;section=m==='Biología'?1:2
 let rows=bank.filter(q=>q[0]===m)
 let topics=unique(rows.map(q=>q[1]))
 page(m==='Biología'?m:'Prueba teórica',`<p>${m==='Biología'?'Biología celular, genética, fisiología y razonamiento científico.':'Neuroanatomía funcional y localización clínica.'} 1.024 preguntas de asociación sobre 128 perfiles y 12 ejercicios de aplicación.</p>
 ${m==='Biología'?'<div class="list">'+row('Biología por niveles · Básico y avanzado','curriculum(true)','book-open')+row('Imágenes por tema y nivel','curriculum(true,true)','layers')+row('Laboratorio celular · Identificar y localizar','lab("Biología")','layers')+'</div><h3>Pruebas teóricas</h3>':''}
 <div class="list">${row('Evaluación integrada · Todos los temas','startAcademic(-1)','layers')}
 ${topics.map((t,i)=>`<div class="syllabus">${row(t,'startAcademic('+i+')','book-open')}<p>${unique(rows.filter(q=>q[1]===t).map(q=>q[8])).join(' · ')}</p></div>`).join('')}</div>`,m==='Anatomía'?'anatomy()':'home()')
}
function startAcademic(i){
 const m=academicMode,topics=unique(bank.filter(q=>q[0]===m).map(q=>q[1]))
 const rows=bank.filter(q=>q[0]===m&&(i===-1||q[1]===topics[i]))
 choose(m+' · '+(topics[i]||'Evaluación integrada'),rows,false,[],true)
}
function stations(){
 const rows=bank.filter(q=>q[0]==='Yincana')
 page('Yincana de anatomía',`<p>Localiza la estructura en el centro del anillo turquesa. Cada estación corresponde a un objetivo distinto. El corte puede reaparecer con otra referencia.</p>
 <div class="preview">${[0,3,6].map(i=>'<div><img src="'+volume[i][2]+'" alt=""><span>'+['Sagital','Coronal','Axial'][i/3]+'</span></div>').join('')}</div>
 <p class="small">RM T1 · Promedio anatómico MNI ICBM 152, 2009a. Uso docente. No corresponde al estudio de un paciente. Los cortes axiales y coronales muestran la derecha anatómica a la derecha de la imagen.</p>
 ${btn('Elegir estaciones'+icon('arrow-right'),'startStations()','primary wide')}`,'anatomy()')
}
function startStations(){choose('Yincana · RM T1',bank.filter(q=>q[0]==='Yincana'))}
function chartView({label,cats,values}){
 const lo=Math.min(0,...values),hi=Math.max(...values),y=v=>150-(v-lo)*110/(hi-lo),w=320/cats.length
 return `<figure class="plot"><figcaption>${esc(label)}</figcaption>
 <svg role="img" aria-label="${esc(cats.map((c,i)=>c+' '+values[i]).join(', '))}" viewBox="0 0 340 202">
 <path d="M10 ${y(0)}H330" stroke="#82979a"/>
 ${values.map((v,i)=>`<g transform="translate(${10+(i+.5)*w} 0)"><rect fill="${v<0?'#b77253':'#257e79'}" x="${-w*.24}" width="${w*.48}" y="${Math.min(y(v),y(0))}" height="${Math.abs(y(v)-y(0))}" rx="2"/><text y="${y(v)+(v<0?14:-7)}">${v}</text><text y="185">${esc(cats[i])}</text></g>`).join('')}</svg>
 <small>Datos simulados para el ejercicio</small></figure>`
}
function visual(q){
 if(q[5]?.lab)return labFigure(q)
 if(q[5]?.file)return renderPlate(q[5])
 if(q[5]?.values && !Array.isArray(q[5]))return chartView(q[5])
 if(!q[5])return ''
 if(!Array.isArray(q[5]))return '<img class="flag" alt="Bandera por identificar" src="'+flags[q[5]]+'">'
 let [index,x,y]=q[5],[w,h,url]=volume[index]
 return `<figure class="scan"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="RM T1, plano ${q[1]}, estructura centrada en el marcador"><image width="${w}" height="${h}" href="${url}"/><g transform="translate(${x} ${y})"><circle r="8" fill="none" stroke="#001a20" stroke-width="4"/><circle r="8" fill="none" stroke="#4df5d2" stroke-width="2"/><path d="M-19 0h7M12 0h7M0 12v7M0 -19v7" stroke="#4df5d2" stroke-width="2"/></g></svg><figcaption>RM T1 · ${q[1]} · ${index<3?'Anterior a la derecha':'Convención neurológica'}</figcaption></figure>`
}
function helix(){
 let a='',b='',bars=''
 for(let i=0;i<=100;i++){
  let y=i*2.7,x=100+65*Math.cos(y/36),z=200-x
  a+=(i?'L':'M')+x+' '+y;b+=(i?'L':'M')+z+' '+y
  if(i%4===0)bars+='<path d="M'+x+' '+y+'H'+z+'" stroke-width="3" opacity=".52"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="currentColor"/>'
 }
 return '<svg class="helix" viewBox="0 0 200 270" stroke="currentColor" stroke-width="4" fill="none">'+bars+'<path d="'+a+'"/><path d="'+b+'"/></svg>'
}
