from pathlib import Path
from base64 import b64encode
import zipfile
web=Path('web')
dist=Path('dist')
dist.mkdir(exist_ok=True)
def url(name,typ):
 return 'data:'+typ+';base64,'+b64encode((web/name).read_bytes()).decode()
html=(web/'offline.html').read_text().replace('<link rel="manifest" href="manifest.json">','').replace('<link rel="apple-touch-icon" href="icon.png">','')
css=(web/'style.css').read_text().replace('font.woff2',url('font.woff2','font/woff2'))
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for name in ['assets.js','data.js','pdf.js','create.js','app.js']:
 script=(web/name).read_text()
 if name=='app.js':
  script=script.replace("offline=location.protocol==='file:'||location.pathname.endsWith('offline.html')||!navigator.onLine","offline=true").replace("if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js')","")
  script=script.replace('src="${img}.png"','src="${images[img]}"')
  import json
  script='const images='+json.dumps({f.stem:url(f.name,'image/png') for f in web.glob('*.png')})+';'+script
  for img in ['Coin','trophy']:script=script.replace('src="'+img+'.png"','src="${images.'+img+'}"')
  script=script.replace('href="licenses.txt"','download="licenses.txt" href="'+url('licenses.txt','text/plain')+'"').replace('href="geo.json"','download="geo.json" href="'+url('geo.json','application/json')+'"')
  script=script.replace('href="pdf-license.txt"','download="pdf-license.txt" href="'+url('pdf-license.txt','text/plain')+'"')
 html=html.replace(f'<script src="{name}"></script>','<script>'+script+'</script>')
(dist/'sabe.html').write_text(html)
with zipfile.ZipFile(dist/'sabe-Windows.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write(dist/'sabe.html','sabe.html')
 z.writestr('LEEME.txt','Extrae sabe.html y abre el archivo con Edge o Chrome. El perfil se guarda en el navegador. Mantén el archivo en la misma ubicación. Sin pagos ni sincronización. Contenido académico provisional.')
