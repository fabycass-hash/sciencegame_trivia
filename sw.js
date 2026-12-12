const cache='sabe-v3'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','offline.html','style.css','font.woff2','app.js','create.js','pdf.js','pdf-license.txt','data.js','assets.js','trophy.png','Coin.png','Clapper_board.png','Graduation_cap.png','Anatomical_heart.png','Balance_scale.png','icon.png','manifest.json','licenses.txt','geo.json'])))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.match(e.request.mode==="navigate"?"offline.html":e.request)))}
