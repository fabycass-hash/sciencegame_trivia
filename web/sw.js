const cache='sabe-v10'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','offline.html','style.css','font.woff2','app.js','create.js','volume.js','academic.js','atlas-media.js','body.js','pathology.js','lab-media.js','lab.js','depth.js','reader.js','pdf.js','pdf-license.txt','data.js','assets.js','icon.png','manifest.json','licenses.txt','geo.json'])))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.match(e.request.mode==="navigate"?"offline.html":e.request)))}
