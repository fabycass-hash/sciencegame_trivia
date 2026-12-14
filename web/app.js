const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),offline=true
const icon=k=>icons[k]||'',unique=a=>[...new Set(a)],esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(s,f,c='')=>`<button class="${c}" onclick="${esc(f)}">${s}</button>`
const row=(s,f,k='')=>btn(icon(k)+esc(s)+icon('chevron-right'),f,'option')
let user={},route=0,pending=null,game=null
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function local(action,p){
 let u=JSON.parse(localStorage.getItem('sabe')||'{}'),day=new Date().toDateString()
 if(action==='logout')localStorage.removeItem('sabe-profile')
 if(action==='register'){localStorage.setItem('sabe-profile',p.name)}
 const name=localStorage.getItem('sabe-profile')
 if(!name)return {}
 let player=Object.prototype.hasOwnProperty.call(u,name)?u[name]:{name,history:[],used:0}
 if(player.day!==day){player.day=day;player.used=0}
 if(action==='start'){if(player.used>=2)throw Error('Has usado las dos trivias de hoy.');player.used++;player.last=p}
 if(action==='finish')player.history.unshift([player.last.title,p.score,p.count||player.last.total])
 if(action==='seen')player.seen=[...new Set([...(player.seen||[]).filter(k=>k!==p.id),p.id])].slice(-6000)
 u[name]=player;localStorage.setItem('sabe',JSON.stringify(u));return player
}
async function api(action,p={}){return local(action,p)}
function header(){
 $('header').innerHTML=`<nav>${btn('<span class="mark">'+icon('layers')+'</span><span>sa<em>be</em></span>','go(0)','logo')}<div class="tabs">${['Estudiar','Crear','Historial','Información'].map((s,i)=>btn(icon(['house','layers','history','book-open'][i])+s,'go('+i+')',route===i?'active':'')).join('')}</div>${user.name?btn('<b class="avatar">'+esc(user.name[0].toUpperCase())+'</b><span>'+esc(user.name)+'</span>'+icon('chevron-down'),'account()','account'):btn(offline?'Crear perfil':'Crear cuenta','newProfile()','primary')}</nav>`
}
function show(html){closeReader();header();main.innerHTML=html;scrollTo(0,0)}
function go(i){
 pending=null
 if(game){popup('¿Finalizar la sesión?','La sesión ya cuenta para el límite diario.'+btn('Salir','end('+i+')','wide primary'));return}
 route=i;[home,creator,historyPage,sources][i]()
}
function home(){
 route=0;pending=null
 const h=user.history||[],done=h.reduce((n,r)=>n+r[2],0),hits=h.reduce((n,r)=>n+r[1],0)
 show(`<div class="welcome spread"><div><div class="overline">Biblioteca académica</div><h1>Área de estudio</h1></div>
 ${btn(icon('clock-3')+Math.max(0,2-(user.used||0))+' de 2 sesiones disponibles hoy','account()','pill')}</div>
 <div class="subjects">
 ${btn('<div class="science-art"><img alt="" src="'+volume[0][2]+'"></div><span class="subtag">Ciencias de la salud</span><strong>Anatomía</strong><span class="caption">Atlas regional, sistemas, terminología y yincana con imágenes.</span><span class="access">Ver modalidades '+icon('arrow-right')+'</span>','anatomy()','subject neuro')}
 ${btn('<div class="science-art">'+helix()+'</div><span class="subtag">Ciencias naturales</span><strong>Biología</strong><span class="caption">Laboratorio celular con imágenes y cuatro ejes de evaluación.</span><span class="access">Explorar temario '+icon('arrow-right')+'</span>','academic("Biología")','subject life')}</div>
 <div class="dashboard"><section><h2>Otras materias</h2><div class="others">${[['Preparación PAES','graduation-cap','category(1)'],['Derecho chileno','scale','category(3)'],['Cine y series','clapperboard','category(0)'],['Cultura general','globe','challenge()']].map(([s,k,f])=>row(s,f,k)).join('')}</div></section>
 <section><div class="spread"><h2>Mi progreso</h2>${btn('Historial '+icon('chevron-right'),'go(2)','link')}</div><div class="stats"><div><b>${h.length}</b><span>Sesiones</span></div><div><b>${hits}</b><span>Aciertos</span></div><div><b>${done?Math.round(hits/done*100)+' %':'—'}</b><span>Resultado</span></div></div></section></div>
 <div class="author spread"><div class="row">${icon('book-open')}<div><h3>Cuestionarios propios</h3><span class="small">Redacta tus preguntas o importa un PDF de hasta cuatro páginas.</span></div></div>${btn('Crear cuestionario '+icon('arrow-right'),'go(1)','primary')}</div>
 <footer>sabe · Fabian R. Castro ${btn('Fuentes y privacidad','go(3)','link')}</footer>`)
}
function newProfile(){pending=null;auth()}
function popup(title,html){modal.innerHTML='<div class="spread"><h2>'+title+'</h2>'+btn(icon('x'),'modal.close()')+'</div><p>'+html+'</p><div class="error" role="alert"></div>';if(!modal.open)modal.showModal()}
function error(e){if(!modal.open)popup('Aviso','');$('.error').textContent=e.message}
function auth(){
 popup('Perfil local','Elige un alias sin datos personales. Usa el mismo alias para volver en este navegador. No es una contraseña.<form onsubmit="identify(event)"><label>Alias<input name="nickname" autocomplete="off" required minlength="2" maxlength="18" pattern="[a-zA-Z0-9áéíóúñÁÉÍÓÚÑ]{2,18}"></label><button class="wide primary">Continuar</button></form>'+btn('Privacidad y datos','modal.close();go(3)','wide'))
}
async function identify(e){
 e.preventDefault()
 try{user=await api('register',{name:e.target.nickname.value.toLowerCase()})
 modal.close();header()
 if(pending){let fn=pending;pending=null;fn()}else go(route)
 }catch(e){error(e)}
}
function account(){
 pending=null
 if(!user.name)return auth()
 popup(esc(user.name),'Perfil local · Dos partidas diarias en este dispositivo.'+btn('Cambiar perfil','logout()','wide soft')+btn('Borrar todos los datos locales','erase()','wide error'))
}
function erase(){
 popup('¿Borrar todo?','Se eliminarán todos los perfiles, historiales y trivias creadas en este navegador para sabe.'+btn('Sí, eliminar','purge()','wide primary'))
}
function purge(){for(const k of ['sabe','sabe-profile','sabe-sets'])localStorage.removeItem(k);user={};game=null;pending=null;modal.close();home()}
async function logout(){user=await api('logout');game=null;modal.close();home()}
function page(name,body,back='home()'){show('<div class="box">'+btn(icon('arrow-left')+'Volver',back,'back')+'<div class="panel"><h1>'+esc(name)+'</h1>'+body+'</div></div>')}
function historyPage(){
 let h=user.history||[]
 page('Historial de sesiones',!user.name?btn('Ingresar','auth(true)','wide primary'):h.length?'<p>Aciertos en tus últimas sesiones</p><div class="list">'+h.map(([name,score,n])=>'<div class="spread option"><span>'+esc(name)+'</span><b>'+score+' / '+n+'</b></div>').join('')+'</div>':'<p>Completa una sesión para registrar tu primer resultado.</p>')
}
function sources(){
 page('Acerca de sabe',`<p>Creado por Fabian R. Castro · Edición local</p>
 <h2>Privacidad y uso de datos</h2>
 <p>Usa un alias, sin nombre real ni correo. Esta edición guarda perfiles, historial, cupo diario y cuestionarios guardados en este navegador o dispositivo. No incorpora anuncios, analítica ni rastreo. No pide acceso a contactos, ubicación, cámara ni micrófono.</p>
 <p>Solo se leen los archivos que eliges. Las láminas personales y sus marcas se descartan al salir del visor. Se procesa en memoria sin enviarlo a un servidor. Al guardar una trivia se conservan fragmentos en las preguntas y respuestas. Evita información personal, confidencial o ajena. Cualquier persona con acceso al mismo navegador puede ver los datos locales. No hay sincronización ni cifrado propio.</p>
 <p>La web solicita archivos al proveedor de alojamiento, que puede recibir la IP y datos técnicos de conexión. El archivo descargado y la APK permiten jugar sin red. Puedes eliminar la información desde el perfil o limpiar los datos del sitio. Los perfiles gratuitos tienen dos partidas al día. Esta edición no realiza cobros.</p>
 ${btn('Borrar los datos de sabe','erase()','soft')}
 <h2>Uso y contenido</h2><p>Para aprendizaje y entretenimiento personal. Usa únicamente material que tengas derecho a procesar. Revisa las preguntas automáticas antes de jugar. Los puntos no tienen valor económico. Los ejercicios no sustituyen orientación profesional, jurídica o médica.</p>
 <p>Estudio por niveles · Preguntas originales y referencias de lectura temática. La dificultad es orientativa. Algunas fichas agrupan músculos seriados y otras distinguen porciones de un mismo músculo. Los temas no cubren todas las variantes anatómicas.</p>
 <h3>Banco local · ${bank.length.toLocaleString('es-CL')} preguntas</h3>
 <p>Anatomía y Biología incluyen 1.024 preguntas de asociación por disciplina a partir de 128 perfiles cada una, además de 12 casos clínicos y 12 ejercicios con gráficos. El atlas añade ${bodyItems.length} ejercicios sobre ${bodyItems.length/3} conceptos. La yincana reúne ${imageItems.length} estaciones. Dibujos y micrografías de OpenStax, Anatomy and Physiology 2e. TAC de Visible Human Male, University of Denver / NLM, doi 10.56902/COB.vh.2022.2. Adaptaciones y marcadores bajo CC BY 4.0. Créditos en Licencias. En otros módulos existen variantes numéricas. Las duraciones se ajustan al contenido disponible sin rellenar sesiones con repeticiones.</p>
 <p>Buja y Krueger, Netter. Anatomía patológica. Selección de lecturas y 65 ejercicios originales con referencias a páginas del PDF. Las 15 estaciones de este libro requieren una copia local compatible.</p><p>Laboratorio visual · OpenStax, Biology 2e y Anatomy and Physiology 2e. Frotis de la Universidad de Michigan. Encuadres y señalización adaptados bajo CC BY 4.0.</p><h3>Lecturas y material visual</h3><p>Rouvière y Delmas, Anatomía humana, 11.ª ed., tomo 4, sistema nervioso central. Las referencias de teoría indican páginas del PDF. Curtis, Biología (2008), introducción, pp. 2–12 del PDF. OpenStax, Biology 2e, capítulos indicados en cada corrección. Ejercicios originales de asociación, sin validación psicométrica ni revisión docente independiente.</p>
 <p>RM T1 de referencia ICBM 152 no lineal simétrica 2009a, MNI, McGill University, vía Nilearn 0.14.1. Cortes reconstruidos y señalización propia. No se incluyen láminas de IMAIOS ni copias de los libros.</p>
 <details><summary>Cobertura por tema</summary>${unique(bank.map(q=>q[0])).map(m=>'<h3>'+esc(m)+'</h3>'+unique(bank.filter(q=>q[0]===m).map(q=>q[1])).map(t=>'<div class="spread"><span>'+esc(t)+'</span><b>'+bank.filter(q=>q[0]===m&&q[1]===t).length+'</b></div>').join('')).join('')}</details>
 <h3>Referencias y límites</h3><p>Geografía · world-countries 5.1.0 (ODbL), ISO 3166 y flag-icons. Símbolos químicos cotejados con periodic-table. Cine y series · selección editorial sin clasificación oficial.</p>
 <p>Consulta parcial de OpenStax, Anatomy and Physiology 2e, Biology 2e, Chemistry 2e y University Physics volúmenes 1 y 2. Preguntas de elaboración propia. Sigue pendiente verificar temarios DEMRE, derecho vigente en LeyChile, bibliografía anatómica avanzada y rankings. Esta versión no es un simulador oficial.</p>
 <a href="geo.json">Datos ODbL</a> · <a href="licenses.txt">Licencias</a> · <a href="pdf-license.txt">PDF.js</a>`)
}
function challenge(){
 page('Cultura general','<p>Evaluación progresiva con tres ayudas. Si fallas, conservas los puntos del último seguro (preguntas 5 y 10).</p><div class="list">'+['Clásica · Cultura general','Global · Geografía mundial','Regional · América y Chile'].map((s,i)=>row(s,'prepareReto('+i+')',['shuffle','globe','map-pin'][i])).join('')+'</div>')
}
function prepareReto(i){
 let pool=bank.filter(([m,t])=>m==='Reto'&&(!i||['América',i===1?'Mundo':'Chile'].includes(t)))
 let seen=new Set(),qs=[]
 for(let d=1;d<=3;d++){
 let candidates=shuffle(pool.filter(q=>q[6]===d))
 if(i===0)candidates=[...shuffle(candidates.filter(q=>!['Mundo','América'].includes(q[1]))).slice(0,d===3?2:3),...candidates]
 if(i===2&&d===1)candidates=[...candidates.filter(q=>q[1]==='Chile').slice(0,2),...candidates]
 for(let q of candidates){let key=q[4]||q[2];if(!seen.has(key)){seen.add(key);qs.push(q)}if(qs.length===d*5)break}
 }
 choose('Reto · '+['Clásica','Global','Regional'][i],qs,true,pool)
}
let section=0,kind=0,filter=0,level=1,mode,topics
function category(i){
 if(i===2)return anatomy()
 section=i;filter=kind=0;level=1
 if(!i)return cinema()
 let labels=[[],['Biología','Química','Física','Historia','Competencia lectora','Matemáticas M1','Matemáticas M2'],['Anatomía topográfica','Anatomía sistémica'],['Derecho','Casos']][i]
 page(['','Estudios · PAES','Anatomía humana','Derecho chileno'][i],'<p class="notice">Práctica preliminar. Cobertura parcial, pendiente de revisión.</p><div class="list">'+labels.map((s,j)=>row(i===3?['Por tema','Por juicio o caso'][j]:i===1&&j<3?'Ciencias · '+s:s,"subject('"+s+"')")).join('')+'</div>')
}
const chips=(items,current,fn)=>'<div class="actions">'+items.map((s,i)=>btn(s,fn+'('+i+')',current===i?'active':'')).join('')+'</div>'
function subject(s){
 if(s==="Biología")return academic(s)
 mode=s;topics=unique(bank.filter(q=>q[0]===s).map(q=>q[1]))
 page(s,(section===2?chips(['Básico','Universidad 1','Universidad 2'],level-1,'difficulty'):'')+'<div class="list">'+row(section===1?'Todos los ejes disponibles':'Todos los temas','study(-1)','layers')+topics.map((s,i)=>row(s,'study('+i+')')).join('')+'</div>','category('+section+')')
}
function difficulty(n){level=n+1;subject(mode)}
function study(i){
 let sets=topics.filter((t,j)=>i<0||i===j).map(t=>bank.filter(q=>q[0]===mode&&q[1]===t&&(section!==2||q[6]===level)))
 let mixed=sets.map(set=>[...shuffle(set.filter(q=>!q[4])),...shuffle(set.filter(q=>q[4])).slice(0,65)])
 let qs=[]
 while(mixed.some(s=>s.length))for(let s of shuffle(mixed))if(s.length)qs.push(s.shift())
 choose(mode+' · '+(topics[i]||'Todos los temas'),qs,false,[],true)
}
function cinema(){
 page('Cine y series',chips(['Películas','Series'],kind,'setKind')+chips(['Mejores de siempre',kind?'Populares':'Taquilla','1990–2000','2000–2010','2010–2020','2020–2026'],filter,'setFilter')+'<p>Selección editorial · Elige un título o combina la lista.</p><input placeholder="Buscar título" oninput="films(this.value)"><div id="films" class="list"></div>')
 films('')
}
function setKind(i){kind=i;cinema()}
function setFilter(i){filter=i;cinema()}
let matches
function films(term){
 matches=catalog.filter(([k,t,y,,,,,hit])=>k===(kind?'Series':'Películas')&&t.toLowerCase().includes(term.toLowerCase())&&(!filter||(filter===1?hit==='1':y>=1970+filter*10&&y<=Math.min(2026,1980+filter*10))))
 $('#films').innerHTML=matches.length?(matches.length>1?row('Trivia mixta','film(-1)','shuffle'):'')+matches.map((r,i)=>row(r[1]+' · '+r[2],'film('+i+')')).join(''):'Sin coincidencias'
}
function film(i){choose(matches[i]?.[1]||'Cine y series',shuffle(bank.filter(q=>(i<0?matches:[matches[i]]).some(r=>r[1]===q[1]))))}
let duration
function choose(title,qs,reto=false,pool=[],long=false,custom=false){
 const scientific=!!qs[0]?.[7],station=['Yincana','Lámina','Laboratorio visual'].includes(qs[0]?.[0])
 if(!scientific&&!custom)qs=cleanSession(qs)
 const targets=qs[0]?.course?unique([10,30,65,Math.min(qs.length,65)]):qs[0]?.[0]==='Anatomía patológica'&&qs.length===13?[10,13]:station?unique([10,30,65,qs.length]):qs.length===12&&scientific?[10,12]:reto?[10,15]:long?[10,30,65]:custom?[10,30]:[10]
 const lengths=targets.filter(n=>n<=qs.length)
 if(!lengths.length&&qs.length&&!custom)lengths.push(qs.length)
 duration=n=>{
  if(!lengths.includes(n))return
  if(!user.name){pending=()=>duration(n);return auth()}
  let selected=scientific?selectItems(qs,user.seen,n):reto&&n===10?[...qs.slice(0,4),...qs.slice(5,8),...qs.slice(10,13)]:qs.slice(0,n)
  if(selected.length!==n)return error(Error('No hay suficientes preguntas distintas para esta duración.'))
  modal.close();ready(title,selected,reto,pool)
 }
 const label=n=>n===10?'Rápida':n===65?'Extendida':n<10?'Práctica breve':'Completa'
 popup(esc(title),'<span>Elige la duración de la evaluación.</span><div class="list">'+lengths.map(n=>btn(label(n)+' · '+n+(station?' estaciones':' preguntas'),'duration('+n+')','option')).join('')+'</div>'+(scientific?'Se priorizan preguntas inéditas en tu perfil.':custom&&qs.length<30?'Para la versión completa añade preguntas hasta llegar a 30.':qs.length<targets.at(-1)?'Se muestran solo las duraciones que evitan repetir preguntas y listas de opciones.':''))
}
const prizes=[0,100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000]
const pts=n=>prizes[n===10&&game?.reto&&game.qs.length===10?15:n].toLocaleString('es-CL')+' pts'
let starting=false
function ready(title,qs,reto=false,pool=[]){
 let start=async()=>{
 if(starting)return
 starting=true
 try{
 user=await api('start',{title,total:qs.length})
 game={title,qs,reto,pool,i:0,score:0,used:[],id:user.game,wrong:[]};modal.close();question()
 }catch(e){error(e)}finally{starting=false}
 }
 pending=()=>ready(title,qs,reto,pool)
 if(!user.name)return auth()
 window.begin=start
 popup(esc(title),qs.length+' preguntas · '+'Usarás 1 sesión al comenzar.'+(reto?'<p>Comodines de un uso: descarta dos opciones, cambia la pregunta o activa un segundo intento antes de responder.</p>':'')+btn('Comenzar'+icon('arrow-right'),'begin()','primary wide'))
}
function question(){
 let g=game,q=g.qs[g.i]
 if(q[7])user=local("seen",{id:academicId(q)})
 const locate=locating(q,g.i)
 g.options=shuffle(q[3]);g.done=g.retry=false
 show(`<div class="box"><div class="spread section"><b>${esc(g.title)}</b>${btn(icon('x')+'Salir','go(0)')}</div><div class="panel"><div class="spread"><span class="pill">Pregunta ${g.i+1} de ${g.qs.length}</span><b>${g.reto?pts(g.i+1):g.score+(g.score===1?' acierto':' aciertos')}</b></div><progress value="${g.i+1}" max="${g.qs.length}"></progress>
 ${q[8]?'<div class="overline">'+esc(q[8])+'</div>':''}<h2 class="question">${locate?'Localiza la estructura · '+esc(q[3][0]):esc(q[2])}</h2>${locate?labFigure(q,g.options):visual(q)}
 ${g.reto?'<div class="actions">'+['50/50','Cambiar','Doble intento'].map((s,i)=>btn(s,'help('+i+')',g.used.includes(i)?'spent':'')).join('')+'</div>':''}
 <div class="list${locate?" letters":""}">${g.options.map((s,i)=>btn(locate?"ABCD"[i]:'<b>'+'ABCD'[i]+'</b>'+esc(s),'answer('+i+')','option answer')).join('')}</div><div id="feedback" role="status"></div></div></div>`)
 document.querySelectorAll('.spent').forEach(b=>b.disabled=true)
}
const answers=()=>[...document.querySelectorAll('.answer')]
function help(i){
 let g=game,q=g.qs[g.i]
 if(g.done||g.used.includes(i))return
 g.used.push(i);$('.actions').children[i].disabled=true
 if(i===0)shuffle(answers().filter((b,j)=>g.options[j]!==q[3][0]&&!b.disabled)).slice(0,2).forEach(b=>b.hidden=true)
 if(i===1){let fresh=shuffle(g.pool.filter(r=>r[6]===q[6]&&!g.qs.some(x=>x===r||signature(x)===signature(r)||r[4]&&x[4]===r[4])))[0];if(fresh)g.qs[g.i]=fresh;question()}
 if(i===2){g.retry=true;$('#feedback').textContent='Segundo intento activo'}
}
function answer(i){
 let g=game,q=g.qs[g.i],right=q[3][0],ok=g.options[i]===right
 if(g.done)return
 if(!ok&&g.retry){g.retry=false;answers()[i].disabled=true;answers()[i].classList.add('bad');$('#feedback').textContent='Prueba una vez más.';return}
 g.done=true;g.written=(g.written||0)+1
 if(ok)g.score++;else g.wrong.push(q)
 answers().forEach((b,j)=>{b.disabled=true;if(g.options[j]===right)b.classList.add('good');else if(j===i)b.classList.add('bad')})
 if(locating(q,g.i)){
  $('.labFrame').outerHTML=labFigure(q)
  $('#feedback').setAttribute('tabindex','-1')
  right='ABCD'[g.options.indexOf(right)]+' · '+right
 }
 let last=g.i===g.qs.length-1||(!ok&&g.reto)
 $('#feedback').innerHTML='<b>'+(ok?'¡Correcto!':'Respuesta correcta · '+esc(right))+'</b><p>'+esc(q[4])+'</p>'+(locating(q,g.i)?'<p>Tu selección · '+esc(g.options[i])+'</p>':'')+(q[9]?'<div class="reference">'+icon('book-open')+esc(q[9])+'</div>':'')+btn(last?'Ver resultado':'Siguiente pregunta',last?'end()':'next()','primary wide')
}
function next(){game.i++;question()}
async function end(target){
 let g=game;if(!g)return
 modal.close();game=null
 if(!g.written)return go(target??0)
 try{user=await api('finish',{game:g.id,score:g.score,count:g.written})}catch(e){error(e)}
 if(target!==undefined)return go(target)
 let n=g.score===g.qs.length?15:Math.floor(g.score/5)*5
 page(g.title,`<div class="center"><div class="overline">Resultado de la evaluación</div><h1>${g.reto?pts(n):Math.round(100*g.score/g.qs.length)+' %'}</h1><p>${g.score} de ${g.qs.length} respuestas correctas</p></div>${g.wrong.length?'<h3>Conceptos para revisar</h3>'+g.wrong.map(q=>visual(q)+'<p>'+esc(q[2])+'<br><b>'+esc(q[3][0])+'</b><br>'+esc(q[4])+'<br><small>'+esc(q[9]||'')+'</small></p>').join(''):''}${btn('Volver al inicio','home()','wide primary')}`)
}
async function init(){
 try{
 
 user=await api('me')

 }catch(e){error(e)}
 home()
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js')
}
init()
