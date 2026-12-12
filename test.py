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
  p.set_default_timeout(4500)
  p.on('pageerror',lambda e:errors.append(str(e)))
  if standalone:p.route('**/*',lambda r:r.fulfill(path='dist/sabe.html',content_type='text/html') if r.request.is_navigation_request() else r.abort())
  p.goto('http://localhost:3000/')
  def click(text):p.get_by_text(text,exact=True).first.click()
  p.wait_for_selector('.hero')
  p.screenshot(path='/tmp/sabe'+str(standalone)+'.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.evaluate('bank.every(q=>new Set(q[3]).size===4&&(!q[5]||flags[q[5]]))')
  click('Crear trivia');p.locator('.option').last.click()
  for n,count in [(5,10),(1,10),(4,30)]:
   p.set_input_files('#document',sample(n));p.select_option('#amount',str(count))
   click('Generar preguntas')
   p.wait_for_function("!document.querySelector('#status') || !document.querySelector('#status').innerText.startsWith('Leyendo')")
   if n==5:
    assert 'hasta 4' in p.locator('#status').inner_text(),p.locator('#status').inner_text()
    continue
   assert p.locator('.list .option').count()==count,p.locator('main').inner_text()[:400]
   if n==1:p.evaluate('documentPage()')
  click('Guardar');p.evaluate('modal.close()');click('Jugar');click('Completa · 30 preguntas')
  p.fill('[name=nickname]','jugador');click('Continuar');click('Comenzar')
  assert p.evaluate('game.qs.length')==30
  p.evaluate('end(0)');click('Jugar ahora');p.locator('.option').first.click()
  click('Completa · 15 preguntas');click('Comenzar')
  click('Cambiar');click('50/50');assert p.locator('.answer:visible').count()==2
  click('Doble intento')
  for i in range(15):
   p.evaluate('answer(game.options.indexOf(game.qs[game.i][3][0]))')
   click('Siguiente pregunta' if i<14 else 'Ver resultado')
  click('Volver al inicio');click('Estudios');click('Matemáticas M1');click('Números');click('Extendida · 65 preguntas');click('Comenzar')
  assert 'dos trivias' in p.locator('.error').inner_text()
  p.reload();click('Crear');p.locator('.option').first.click()
  click('Añadir pregunta');p.fill('textarea','¿Cuál es la capital de Chile?')
  for i,value in enumerate(['Lima','Santiago','Buenos Aires','Montevideo']):p.locator('[name=choice]').nth(i).fill(value)
  p.check('[value="1"][type=radio]');click('Aplicar')
  assert p.evaluate('draft.items[0][1][0]')=='Santiago'
  assert not errors,errors
  print('OK',standalone)
  counts=p.evaluate("""()=>{
   const result={};let n=0
   const original=ready
   ready=(title,qs)=>{n=qs.length;if(new Set(qs).size!==n)throw Error('Repetición inesperada')}
   section=1
   for(let s of ['Biología','Química','Física','Historia','Competencia lectora','Matemáticas M1','Matemáticas M2']){
    subject(s)
    for(let i=-1;i<topics.length;i++){
      const label=s+' · '+(topics[i]||'global')
      const size=bank.filter(q=>q[0]===s&&(i<0||q[1]===topics[i])).length
      if(size<800)throw Error(label)
      result[label]=size
      for(const length of [10,30,65]){
        study(i);duration(length)
        if(n!==length)throw Error(label)
      }
    }
   }
   for(let i of [0,1,2])for(let length of [10,15]){
    prepareReto(i);duration(length)
    if(n!==length)throw Error('Concurso incompleto')
   }
   ready=original
   return result
  }""")
  print('PAES',len(counts)-7,'ejes','mínimo',min(counts.values()))
