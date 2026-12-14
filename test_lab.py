from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for offline in (False,True):
  p=b.new_page(viewport={'width':375,'height':820})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  if offline:p.route('**/*',lambda r:r.fulfill(path='dist/sabe.html',content_type='text/html') if r.request.is_navigation_request() else r.abort())
  p.goto('http://localhost:3000/',timeout=90000)
  def click(t):p.get_by_text(t,exact=True).first.click()
  assert p.evaluate("""()=>labItems.length===118&&labItems.every(q=>{
   const img=q[5], [w,h]=img.size
   return labMedia[img.lab]&&q[3].every(v=>{let [x,y]=img.pins[v];return x>0&&y>0&&x<w&&y<h})&&!labFigure(q,q[3]).includes('NaN%')
  })""")
  p.evaluate("user=local('register',{name:'Lab'})")
  for subject in ['Biología','Anatomía']:
   click(subject)
   click(('Laboratorio celular' if subject=='Biología' else 'Yincanas por sistema')+' · Identificar y localizar')
   p.select_option('#labMode',index=2)
   p.get_by_text('Todos los temas ·',exact=False).first.click()
   click('Rápida · 10 estaciones')
   click('Comenzar')
   assert p.evaluate('new Set(game.qs.map(q=>q[7])).size')==10
   for i in range(10):
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert p.locator('.pinBoard svg').bounding_box()['height']>100
    if i==0:
     click('Ampliar');assert p.evaluate('document.querySelector(".labScroll").scrollWidth>document.querySelector(".labScroll").clientWidth');click('Ajustar')
    key=p.evaluate('game.options.indexOf(game.qs[game.i][3][0])')
    if i==1:p.locator('.panel').screenshot(path='/tmp/'+subject+'.png')
    p.locator('.pin' if i%2 else '.answer').nth(key).click()
    assert p.evaluate('game.score')==i+1
    click('Siguiente pregunta' if i<9 else 'Ver resultado')
   click('Volver al inicio')
  assert not errors,errors
  print('OK',offline)
