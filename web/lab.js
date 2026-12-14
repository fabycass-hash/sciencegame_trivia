const labItems=bank.filter(q=>q[0]==='Laboratorio visual')
function lab(subject){
 const rows=labItems.filter(q=>q[1]===subject),topics=unique(rows.map(q=>q[8])).sort((a,b)=>a.localeCompare(b,'es'))
 const bio=subject==='Biología'
 page(bio?'Laboratorio celular':'Yincanas por sistema',`<p>Practica con imágenes sin rótulos. Tras cada respuesta podrás revisar el punto correcto y la explicación.</p>
 <div class="labPreview">${(bio?['Célula animal','Célula vegetal','Membrana y núcleo']:['Sistema muscular','Sangre y vasos','Sistema nervioso']).map(t=>{
 const q=rows.find(r=>r[8]===t)
 return '<img alt="'+esc(t)+'" src="'+labMedia[q[5].lab]+'">'
 }).join('')}</div>
 ${btn(bio?'Filtrar por tema y nivel':'Filtrar por región y nivel','curriculum('+bio+',true)','soft wide')}
 <h3>Tipo de cuestionario</h3><div class="filters"><select id="labMode" aria-label="Tipo de cuestionario"><option>Identificar la estructura marcada</option><option>Localizar en la imagen</option><option>Mixto</option></select></div>
 <p id="labHint"></p><div class="list">${[null,...topics].map((topic,i)=>row((topic||'Todos los temas')+' · '+rows.filter(q=>!topic||q[8]===topic).length,'launchLab('+i+')','layers')).join('')}</div>`,bio?'academic("Biología")':'anatomy()')
 const mode=$('#labMode')
 mode.onchange=()=>$('#labHint').textContent=['Elige el nombre de la estructura que está en el centro del anillo.','Pulsa la letra que apunta a la estructura solicitada. También puedes usar los botones bajo la imagen.','Alterna entre reconocer un nombre y ubicar una estructura.'][mode.selectedIndex]
 mode.onchange()
 window.launchLab=i=>{
  const topic=topics[i-1]
  const pool=rows.filter(q=>!topic||q[8]===topic).map(q=>{
   const copy=q.slice()
   copy.labMode=mode.selectedIndex
   return copy
  })
  choose((topic||subject)+' · '+['Identificar','Localizar','Mixto'][mode.selectedIndex],pool,false,[],true)
 }
}
function locating(q,i){
 return q.labMode===1||q.labMode===2&&i%2===1
}
function labFigure(q,options=null){
 const {lab,size:[w,h],pins,view}=q[5]
 const scale=Math.min(320/w,398/h)
 const H=Math.max(150,h*scale+56),dx=(376-w*scale)/2,dy=(H-h*scale)/2
 const coords=name=>[dx+pins[name][0]*scale,dy+pins[name][1]*scale]
 const [x,y]=coords(q[3][0])
 const ring=`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#083646" stroke-width="5"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#43ffe6" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2" fill="#062b35" stroke="white"/>`
 let marks='',buttons=''
 if(options){
  const anchors=options.map(coords),placed=[]
  anchors.forEach(([a,b],i)=>{
   let best=Infinity,left,top
   for(const radius of [36,50,68,85,112])for(let j=0;j<24;j++){
    const t=j*Math.PI/12,u=a+radius*Math.cos(t),v=b+radius*Math.sin(t)
    if(u<20||u>356||v<20||v>H-20)continue
    const gap=(arr,min)=>arr.reduce((s,[r,c])=>s+Math.max(0,min-Math.hypot(r-u,c-v)),0)
    const score=radius+gap(placed,47)*100+gap(anchors,29)*20
    if(score<best){best=score;left=u;top=v}
   }
   placed.push([left,top])
   marks+=`<path d="M${a} ${b} L${left} ${top}" stroke="white" stroke-width="4"/><path d="M${a} ${b} L${left} ${top}" stroke="#0b3443" stroke-width="2"/><circle cx="${a}" cy="${b}" r="4" fill="#002838" stroke="#52ffde" stroke-width="2"/>`
   buttons+=`<button class="pin" style="left:${left/3.76}%;top:${top*100/H}%" aria-label="Punto ${'ABCD'[i]}" onclick="answer(${i})">${'ABCD'[i]}</button>`
  })
 }
 return `<figure class="labFrame"><div class="labScroll"><div class="pinBoard"><svg viewBox="0 0 376 ${H}" role="img" aria-label="${esc(view)}"><image href="${labMedia[lab]}" x="${dx}" y="${dy}" width="${w*scale}" height="${h*scale}" preserveAspectRatio="none"/>${options?marks:ring}</svg>${buttons}</div></div><figcaption>${esc(view)} <button type="button" aria-pressed="false" onclick="zoomLab(this)">Ampliar</button></figcaption></figure>`
}
function zoomLab(button){
 const pane=button.closest('figure').querySelector('.labScroll')
 const zoom=pane.classList.toggle('zoomed')
 button.textContent=zoom?'Ajustar':'Ampliar'
 button.setAttribute('aria-pressed',String(zoom))
 const focus=pane.querySelector('circle')
 pane.scrollLeft=zoom?(pane.scrollWidth*(pane.querySelector('.pin') ? 0.5 : parseFloat(focus.getAttribute('cx'))/376)-pane.clientWidth/2):0
}
