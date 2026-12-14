from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 pdf=b.new_page()
 def sample(n):
  pdf.set_content('<style>p{font-size:10pt;margin:4px}</style>'+''.join('<div style="break-before:page">'+''.join(f'<p>El componente numero{j} contiene el elemento prueba{chr(97+i)}{chr(97+j)} dentro del sistema.</p>' for j in range(15))+'</div>' for i in range(n)))
  return dict(name='ejemplo.pdf',mimeType='application/pdf',buffer=pdf.pdf())
 for standalone in [False,True]:
  p=b.new_page(viewport={'width':370 if standalone else 1440,'height':950})
  errors=[]
  p.set_default_timeout(25000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  if standalone:p.route('**/*',lambda r:r.fulfill(path='dist/sabe.html',content_type='text/html') if r.request.is_navigation_request() else r.abort())
  p.goto('http://localhost:3000/')
  def click(text):p.get_by_text(text,exact=True).first.click()
  p.wait_for_selector('.subjects')
  p.screenshot(path='/tmp/sabe'+str(standalone)+'.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.evaluate('bank.every(q=>new Set(q[3]).size===4&&(!q[5]||typeof q[5]==="object"||flags[q[5]]))')
  click('Anatomía');click('Anatomía patológica · Netter')
  assert p.evaluate("pathologyCases.length===65 && netterStations.every(r=>new Set(r.slice(5,9)).size===4)")
  click('Evaluación integrada · 10, 30 o 65')
  assert '65 preguntas' in p.locator('dialog').inner_text()
  p.evaluate('modal.close();modal.replaceChildren()')
  p.set_input_files('#netFile',sample(1))
  p.wait_for_function("document.querySelector('#netStatus').innerText.includes('No se pudo')")
  p.evaluate('home()')
  click('Anatomía');click('Yincana por imagen, región o sistema')
  p.select_option('#f-kind','TAC')
  assert p.evaluate('atlasRows.length')==24
  p.select_option('#f-region','Cabeza y cuello')
  click('Repasar antes de la evaluación')
  p.wait_for_selector('.plate svg')
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  click('Volver');click('Anatomía por sistemas')
  p.select_option('#f-system','Muscular')
  assert p.evaluate('atlasRows.every(q=>q[11]==="Muscular")')
  click('Volver');click('Mis láminas · PDF, fantomas y cortes')
  p.set_input_files('#book',sample(5))
  p.wait_for_selector('#surface canvas')
  click('Siguiente')
  p.wait_for_function("book.page===2")
  p.once('dialog',lambda d:d.accept('Estructura'))
  p.locator('#surface canvas').click()
  click('Repasar marcas (1)');click('Ver respuesta')
  assert 'Estructura' in p.locator('#marks').inner_text()
  p.evaluate('home()')
  click('Crear cuestionario');p.locator('.option').last.click()
  for n,count in [(5,10),(1,10),(4,30)]:
   p.set_input_files('#document',sample(n));p.select_option('#amount',str(count))
   click('Generar preguntas')
   p.wait_for_function("!document.querySelector('#status') || !document.querySelector('#status').innerText.startsWith('Leyendo')")
   if n==5:
    assert 'hasta 4' in p.locator('#status').inner_text(),p.locator('#status').inner_text()
    continue
   assert p.locator('.list .option').count()==count,p.locator('main').inner_text()[:400]
   if n==1:p.evaluate('documentPage()')
  click('Guardar');p.evaluate('modal.close();modal.replaceChildren()');click('Iniciar');click('Completa · 30 preguntas')
  p.fill('[name=nickname]','jugador');click('Continuar');click('Comenzar')
  assert p.evaluate('game.qs.length')==30
  p.evaluate('end(0)');click('Cultura general');p.locator('.option').first.click()
  click('Completa · 15 preguntas');click('Comenzar')
  click('Cambiar');click('50/50');assert p.locator('.answer:visible').count()==2
  click('Doble intento')
  for i in range(15):
   p.evaluate('answer(game.options.indexOf(game.qs[game.i][3][0]))')
   click('Siguiente pregunta' if i<14 else 'Ver resultado')
  click('Volver al inicio');click('Biología');click('Evaluación integrada · Todos los temas');click('Extendida · 65 preguntas');click('Comenzar')
  assert 'dos trivias' in p.locator('.error').inner_text()
  p.reload();click('Crear');p.locator('.option').first.click()
  click('Añadir pregunta');p.fill('textarea','¿Cuál es la capital de Chile?')
  for i,value in enumerate(['Lima','Santiago','Buenos Aires','Montevideo']):p.locator('[name=choice]').nth(i).fill(value)
  p.check('[value="1"][type=radio]');click('Aplicar')
  assert p.evaluate('draft.items[0][1][0]')=='Santiago'
  assert not errors,errors
  print('OK',standalone)
  p.evaluate('purge()')
  for session in range(2):
   click('Biología');click('Evaluación integrada · Todos los temas');click('Extendida · 65 preguntas')
   if not session:
    p.fill('[name=nickname]','alumno');click('Continuar')
   click('Comenzar')
   assert p.locator('.question').inner_text()==p.evaluate('game.qs[0][2]')
   assert p.evaluate('new Set(game.qs.map(signature)).size===65')
   assert p.evaluate('new Set(game.qs.map(q=>q[7])).size===65')
   p.evaluate("""()=>{for(let i=0;i<65;i++){
     if(document.querySelector('.question').textContent!==game.qs[i][2])throw Error('Enunciado')
     answer(game.options.indexOf(game.qs[i][3][0]))
     if(!document.querySelector('.reference'))throw Error('Fuente')
     if(i<64)next()
    }}""")
   assert p.evaluate('game.score')==65
   click('Ver resultado');click('Volver al inicio')
   p.reload()
  assert p.evaluate('user.seen.length')==130
  p.evaluate('purge()')
  click('Anatomía');click('Yincana · Resonancia magnética');click('Elegir estaciones');click('Completa · 18 estaciones')
  p.fill('[name=nickname]','alumno');click('Continuar');click('Comenzar')
  assert p.locator('.scan image').get_attribute('href').startswith('data:image/png')
  assert p.evaluate('new Set(game.qs.map(q=>q[2])).size')==18
  p.evaluate('end(0)')
  click('Anatomía');click('Prueba teórica · Neuroanatomía');click('Médula y tronco');click('Completa · 30 preguntas');click('Comenzar')
  assert p.evaluate('new Set(game.qs.map(q=>q[7])).size')==30
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  p.evaluate('end(0)')
  assert p.evaluate("""()=>{
    const all=bank.filter(q=>q[7])
    if(all.length!==2137+deepItems.length+labItems.length+bodyItems.length+imageItems.length||new Set(all.map(signature)).size!==all.length||new Set(all.map(q=>norm(q[2]))).size!==all.length)return false
    for(let m of ['Biología','Anatomía']){
      const data=all.filter(q=>q[0]===m)
      for(let t of unique(data.map(q=>q[1]))){
        const subset=data.filter(q=>q[1]===t)
        for(let n of [10,30,65].filter(v=>v<=subset.length)){
          const first=selectItems(subset,[],n),second=selectItems(subset,first.map(academicId),n)
          if(first.length!==n||new Set(first.map(signature)).size!==n||second.length!==n)return false
          if(subset.length>=2*n&&first.some(q=>second.includes(q)))return false
        }
      }
    }
    return all.filter(q=>q[5]?.label).every(q=>visual(q).includes('<rect'))
   }""")
  assert not errors,errors
  print('Academic checks passed',standalone)
