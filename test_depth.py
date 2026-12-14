from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for offline in (False,True):
  p=b.new_page(viewport={'width':375 if offline else 1320,'height':860})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  if offline:p.route('**/*',lambda r:r.fulfill(path='dist/sabe.html',content_type='text/html') if r.request.is_navigation_request() else r.abort())
  p.goto('http://localhost:3000/',timeout=90000)
  def click(t):p.get_by_text(t,exact=True).first.click()
  def pick(field,value):p.select_option('#course-'+field,value)
  p.evaluate("user=local('register',{name:'Taller'})")
  click('Anatomía');click('Sistema muscular · Elegir región')
  for region in ['Cabeza','Cuello','Miembro inferior','Miembro superior']:
   pick('region',region)
   for level in ['Básico','Avanzado']:
    pick('level',level)
    assert int(p.inner_text('#summary').split()[0])>20
  p.fill('#lookup','cabeza corta')
  click('Consultar temario y respuestas')
  p.get_by_text('Cabeza corta del bíceps braquial',exact=True).first.wait_for()
  assert 'Cabeza corta del bíceps braquial' in p.inner_text('#syllabus')
  click('Imágenes')
  assert p.input_value('#course-region')=='Miembro superior'
  assert p.input_value('#course-level')=='Avanzado'
  p.select_option('#exercise',index=1)
  click('Preparar evaluación')
  p.locator('dialog .option').first.click();click('Comenzar')
  assert p.evaluate("game.qs.every(q=>q[5].level==='Avanzado'&&q[5].region==='Miembro superior')")
  p.locator('.pin').first.click()
  p.evaluate('end(0)')
  click('Biología');click('Biología por niveles · Básico y avanzado')
  pick('system','Genética y división');pick('level','Avanzado')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  click('Preparar evaluación');click('Extendida · 65 preguntas');click('Comenzar')
  assert p.evaluate('new Set(game.qs.map(q=>signature(q))).size===65')
  assert not errors,errors
  print('OK',offline)
