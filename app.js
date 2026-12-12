const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),offline=true
const icon=k=>icons[k]||'',unique=a=>[...new Set(a)],esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(s,f,c='')=>`<button class="${c}" onclick="${f}">${s}</button>`
const row=(s,f,k='')=>btn(icon(k)+esc(s)+icon('chevron-right'),f,'option')
let user={},route=0,pending=null,game=null
const categories=[
 ['Cine y series','Películas y series','Clapper_board','#e3d7ff'],
 ['Estudios','Preparación PAES','Graduation_cap','#cce8ff'],
 ['Anatomía','Cuerpo humano','Anatomical_heart','#ffd6df'],
 ['Derecho','Legislación chilena','Balance_scale','#ffebbf']]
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
 if(action==='finish')player.history.unshift([player.last.title,p.score,player.last.total])
 u[name]=player;localStorage.setItem('sabe',JSON.stringify(u));return player
}
async function api(action,p={}){return local(action,p)}
function header(){
 $('header').innerHTML=`<nav>${btn('<span class="mark">'+icon('zap')+'</span><span>sa<em>be</em></span>','go(0)','logo')}<div class="tabs">${['Inicio','Crear','Partidas','Información'].map((s,i)=>btn(icon(['house','layers','history','book-open'][i])+s,'go('+i+')',route===i?'active':'')).join('')}</div>${user.name?btn('<b class="avatar">'+esc(user.name[0].toUpperCase())+'</b><span>'+esc(user.name)+'</span>'+icon('chevron-down'),'account()','account'):btn(offline?'Crear perfil':'Crear cuenta','newProfile()','primary')}</nav>`
}
function show(html){header();main.innerHTML=html;scrollTo(0,0)}
function go(i){
 pending=null
 if(game){popup('¿Salir de la partida?','La trivia ya cuenta para el límite diario.'+btn('Salir','end('+i+')','wide primary'));return}
 route=i;[home,creator,historyPage,sources][i]()
}
function home(){
 route=0
 let stars=Array.from({length:25},(_,i)=>`<i style="left:${(i*37)%98}%;top:${(i*53)%94}%;font-size:${9+i%5*3}px;transform:rotate(${i*21}deg)">${i%3?'✦':'▪'}</i>`).join('')
 show(`<div class="spread welcome"><h1>${user.name?'¡Hola, '+esc(user.name)+'!':'¿Qué jugamos hoy?'}</h1>${btn(icon('ticket')+(user.pro?'Ilimitadas':Math.max(0,2-(user.used||0))+' de 2 trivias disponibles'),'account()','pill')}</div>
 <section class="hero"><div class="stage"><div class="ring"></div>${stars}<div class="podium"></div><img class="coin" src="Coin.png" style="width:13%;left:10%;top:44%;transform:rotate(-24deg)"><img class="coin" src="Coin.png" style="width:16%;right:8%;top:14%;transform:rotate(35deg)"><img class="cup" src="trophy.png"></div>
 <span class="badge">${icon('crown')} DESAFÍO ESTRELLA</span><h2>Reto Millonario</h2><p>10 o 15 preguntas · 3 comodines · Un millón de puntos.</p>${btn(icon('play')+'Jugar ahora','challenge()','gold')}</section>
 <div class="spread section"><h2>Explora por categoría</h2>${btn(icon("layers")+"Crear trivia","go(1)","soft create")}</div><div class="cards">${categories.map(([name,sub,img,color],i)=>btn(`<div class="art" style="--bg:${color}"><img src="${img}.png" alt=""></div><div><div class="spread"><h3>${name}</h3><span class="bubble">${icon('arrow-right')}</span></div><span class="small">${sub}</span></div>`,'category('+i+')','card')).join('')}</div>`)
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
 page('Mis partidas',!user.name?btn('Ingresar','auth(true)','wide primary'):h.length?'<p>Aciertos en tus últimas partidas</p><div class="list">'+h.map(([name,score,n])=>'<div class="spread option"><span>'+esc(name)+'</span><b>'+score+' / '+n+'</b></div>').join('')+'</div>':'<p>Completa una trivia para registrar tu primer resultado.</p>')
}
function sources(){
 page('Acerca de sabe',`<p>Creado por Fabian R. Castro · Edición local</p>
 <h2>Privacidad y uso de datos</h2>
 <p>Usa un alias, sin nombre real ni correo. Esta edición guarda perfiles, historial, cupo diario y cuestionarios guardados en este navegador o dispositivo. No incorpora anuncios, analítica ni rastreo. No pide acceso a contactos, ubicación, cámara ni micrófono.</p>
 <p>Solo se lee el PDF que eliges. Se procesa en memoria sin enviarlo a un servidor. Al guardar una trivia se conservan fragmentos en las preguntas y respuestas. Evita información personal, confidencial o ajena. Cualquier persona con acceso al mismo navegador puede ver los datos locales. No hay sincronización ni cifrado propio.</p>
 <p>La web solicita archivos al proveedor de alojamiento, que puede recibir la IP y datos técnicos de conexión. El archivo descargado y la APK permiten jugar sin red. Puedes eliminar la información desde el perfil o limpiar los datos del sitio. Los perfiles gratuitos tienen dos partidas al día. Esta edición no realiza cobros.</p>
 ${btn('Borrar los datos de sabe','erase()','soft')}
 <h2>Uso y contenido</h2><p>Para aprendizaje y entretenimiento personal. Usa únicamente material que tengas derecho a procesar. Revisa las preguntas automáticas antes de jugar. Los puntos no tienen valor económico. Los ejercicios no sustituyen orientación profesional, jurídica o médica.</p>
 <h3>Banco local · ${bank.length.toLocaleString('es-CL')} preguntas</h3>
 <p>Incluye ejercicios con parámetros calculados. Se cuentan variantes, no conceptos independientes. En cada eje PAES incluido hay 800 ejercicios generados a partir de plantillas además de las preguntas redactadas. La estructura de algunos ejercicios se repite. Las rondas de repaso vuelven a presentar preguntas sin aumentar el banco.</p>
 <details><summary>Cobertura por tema</summary>${unique(bank.map(q=>q[0])).map(m=>'<h3>'+esc(m)+'</h3>'+unique(bank.filter(q=>q[0]===m).map(q=>q[1])).map(t=>'<div class="spread"><span>'+esc(t)+'</span><b>'+bank.filter(q=>q[0]===m&&q[1]===t).length+'</b></div>').join('')).join('')}</details>
 <h3>Referencias y límites</h3><p>Geografía · world-countries 5.1.0 (ODbL), ISO 3166 y flag-icons. Símbolos químicos cotejados con periodic-table. Cine y series · selección editorial sin clasificación oficial.</p>
 <p>Consulta parcial de OpenStax, Anatomy and Physiology 2e, Biology 2e, Chemistry 2e y University Physics volúmenes 1 y 2. Preguntas de elaboración propia. Sigue pendiente verificar temarios DEMRE, derecho vigente en LeyChile, bibliografía anatómica avanzada y rankings. Esta versión no es un simulador oficial.</p>
 <a href="geo.json">Datos ODbL</a> · <a href="licenses.txt">Licencias</a> · <a href="pdf-license.txt">PDF.js</a>`)
}
function challenge(){
 page('Reto Millonario','<p>Elige tu enfoque. Cada acierto te acerca al millón. Si fallas, conservas los puntos del último seguro (preguntas 5 y 10).</p><div class="list">'+['Clásica · Cultura general','Global · Geografía mundial','Regional · América y Chile'].map((s,i)=>row(s,'prepareReto('+i+')',['shuffle','globe','map-pin'][i])).join('')+'</div>')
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
 section=i;filter=kind=0;level=1
 if(!i)return cinema()
 let labels=[[],['Biología','Química','Física','Historia','Competencia lectora','Matemáticas M1','Matemáticas M2'],['Anatomía topográfica','Anatomía sistémica'],['Derecho','Casos']][i]
 page(['','Estudios · PAES','Anatomía humana','Derecho chileno'][i],'<p class="notice">Práctica preliminar. Cobertura parcial, pendiente de revisión.</p><div class="list">'+labels.map((s,j)=>row(i===3?['Por tema','Por juicio o caso'][j]:i===1&&j<3?'Ciencias · '+s:s,"subject('"+s+"')")).join('')+'</div>')
}
const chips=(items,current,fn)=>'<div class="actions">'+items.map((s,i)=>btn(s,fn+'('+i+')',current===i?'active':'')).join('')+'</div>'
function subject(s){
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
 const lengths=reto?[10,15]:long?[10,30,65]:custom?[10,30]:[10]
 duration=n=>{
  if(qs.length<n&&custom)return error(Error('Faltan preguntas para esta duración.'))
  let selected=reto&&n===10?[...qs.slice(0,4),...qs.slice(5,8),...qs.slice(10,13)]:qs.slice(0,n)
  while(selected.length<n){
   let round=shuffle(qs)
   if(round[0]===selected.at(-1))round.reverse()
   selected.push(...round.slice(0,n-selected.length))
  }
  modal.close();ready(title,selected,reto,pool)
 }
 popup(esc(title),'<span>Elige la duración</span><div class="list">'+lengths.map((n,i)=>btn(['Rápida','Completa','Extendida'][i]+' · '+n+' preguntas'+(n>qs.length?(custom?' · faltan '+(n-qs.length):' · con repaso'):''),'duration('+n+')','option')).join('')+'</div>'+(long&&qs.length<65?'Hay '+qs.length+' preguntas en esta selección. El repaso repite el banco en distinto orden.':''))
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
 popup(esc(title),qs.length+' preguntas · '+'Usarás 1 trivia al comenzar.'+(reto?'<p>Comodines de un uso: descarta dos opciones, cambia la pregunta o activa un segundo intento antes de responder.</p>':'')+btn('Comenzar'+icon('arrow-right'),'begin()','primary wide'))
}
function question(){
 let g=game,q=g.qs[g.i]
 g.options=shuffle(q[3]);g.done=g.retry=false
 show(`<div class="box"><div class="spread section"><b>${esc(g.title)}</b>${btn(icon('x')+'Salir','go(0)')}</div><div class="panel"><div class="spread"><span class="pill">Pregunta ${g.i+1} de ${g.qs.length}</span><b>${g.reto?pts(g.i+1):g.score+' aciertos'}</b></div><progress value="${g.i+1}" max="${g.qs.length}"></progress>
 ${q[5]?'<img class="flag" alt="Bandera por identificar" src="'+flags[q[5]]+'">':''}<h2>${esc(q[2])}</h2>
 ${g.reto?'<div class="actions">'+['50/50','Cambiar','Doble intento'].map((s,i)=>btn(s,'help('+i+')',g.used.includes(i)?'spent':'')).join('')+'</div>':''}
 <div class="list">${g.options.map((s,i)=>btn('<b>'+'ABCD'[i]+'</b>'+esc(s),'answer('+i+')','option answer')).join('')}</div><div id="feedback" role="status"></div></div></div>`)
 document.querySelectorAll('.spent').forEach(b=>b.disabled=true)
}
const answers=()=>[...document.querySelectorAll('.answer')]
function help(i){
 let g=game,q=g.qs[g.i]
 if(g.done||g.used.includes(i))return
 g.used.push(i);$('.actions').children[i].disabled=true
 if(i===0)shuffle(answers().filter((b,j)=>g.options[j]!==q[3][0]&&!b.disabled)).slice(0,2).forEach(b=>b.hidden=true)
 if(i===1){g.qs[g.i]=shuffle(g.pool.filter(r=>!g.qs.includes(r)&&r[6]===q[6]))[0];question()}
 if(i===2){g.retry=true;$('#feedback').textContent='Segundo intento activo'}
}
function answer(i){
 let g=game,q=g.qs[g.i],right=q[3][0],ok=g.options[i]===right
 if(g.done)return
 if(!ok&&g.retry){g.retry=false;answers()[i].disabled=true;answers()[i].classList.add('bad');$('#feedback').textContent='Prueba una vez más.';return}
 g.done=true
 if(ok)g.score++;else g.wrong.push(q)
 answers().forEach((b,j)=>{b.disabled=true;if(g.options[j]===right)b.classList.add('good');else if(j===i)b.classList.add('bad')})
 let last=g.i===g.qs.length-1||(!ok&&g.reto)
 $('#feedback').innerHTML='<b>'+(ok?'¡Correcto!':'Respuesta correcta · '+esc(right))+'</b><p>'+esc(q[4])+'</p>'+btn(last?'Ver resultado':'Siguiente pregunta',last?'end()':'next()','primary wide')
}
function next(){game.i++;question()}
async function end(target){
 let g=game;if(!g)return
 modal.close();game=null
 try{user=await api('finish',{game:g.id,score:g.score})}catch(e){error(e)}
 if(target!==undefined)return go(target)
 let n=g.score===g.qs.length?15:Math.floor(g.score/5)*5
 page(g.title,`<div class="center"><img src="trophy.png"><h2>${g.reto?pts(n):'¡Partida completada!'}</h2><p>${g.score} de ${g.qs.length} respuestas correctas</p></div>${g.wrong.length?'<h3>Para repasar</h3>'+g.wrong.map(q=>(q[5]?'<img class="flag" src="'+flags[q[5]]+'">':'')+'<p>'+esc(q[2])+'<br><b>'+esc(q[3][0])+'</b></p>').join(''):''}${btn('Volver al inicio','home()','wide primary')}`)
}
async function init(){
 try{
 
 user=await api('me')

 }catch(e){error(e)}
 home()
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js')
}
init()
