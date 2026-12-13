"""Prueba opcional con el PDF del usuario. Ejecutar con el servidor local activo."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

source=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for portable in [False,True]:
        page=browser.new_page(viewport={'width':375,'height':800})
        if portable:
            page.route('**/*',lambda r:r.fulfill(path='dist/sabe.html',content_type='text/html') if r.request.is_navigation_request() else r.abort())
        page.goto('http://localhost:3000/',timeout=90000)
        page.evaluate('pathology()')
        page.set_input_files('#netFile',source)
        page.get_by_text('Todas las estaciones · 15').click()
        stems=set()
        for i in range(15):
            page.wait_for_selector('#netView canvas')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            stem=page.locator('#netView h3').inner_text()
            assert stem not in stems
            stems.add(stem)
            key=page.evaluate("stem=>netterStations.find(r=>r[4]===stem)[5]",stem)
            page.get_by_text(key,exact=True).click()
            page.locator('#netView summary').click()
            assert page.locator('#netView canvas').count()==2
            page.locator('#netView .primary').click()
        assert '15 de 15 aciertos' in page.locator('#netView').inner_text()
        page.close()
        print('OK',portable)
