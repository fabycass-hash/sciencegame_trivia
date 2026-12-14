# sabe
Creado por Fabian R. Castro. Herramienta de estudio con evaluación local y gratuita en español.

[Windows](dist/sabe-Windows.zip) · [Android 8+](dist/sabe.apk) · [HTML portátil](dist/sabe.html)

Extrae el ZIP y abre sabe.html con un navegador moderno. El APK está firmado para pruebas, sin permisos de red. Para iOS, abre el sitio HTTPS en Safari y usa Compartir → Añadir a pantalla de inicio. Sin publicación en App Store.

## Privacidad
Cada perfil usa un alias sin contraseña. No introduzcas datos personales. En este navegador se conservan partidas, alias, contador de dos inicios diarios y cuestionarios guardados. Los documentos se procesan localmente con PDF.js. Cualquier usuario del mismo navegador puede consultar o borrar estos datos. Información → Borrar los datos de sabe elimina todos los perfiles y cuestionarios de esta edición. Una visita web puede generar registros técnicos en el proveedor del alojamiento. No hay pagos, analítica ni sincronización en esta edición. El servidor opcional de cuentas de la primera versión no se despliega en el sitio estático.

## Cobertura
La prueba teórica de neuroanatomía y el módulo de biología tienen, por separado, 128 perfiles con cinco atributos cada uno. Cada perfil evalúa ocho relaciones dirigidas sin repetir el mismo par a la inversa. Son 1.024 ítems de asociación por materia, no 1.024 temas independientes. A estos se agregan 12 casos clínicos, 12 ejercicios de interpretación de datos simulados y 18 estaciones de yincana con un marcador sobre nueve cortes de RM. Las imágenes se repiten con diferentes objetivos anatómicos.

Las evaluaciones integradas admiten 10, 30 y 65 preguntas. El selector prioriza preguntas aún no vistas en el perfil local, distribuye conceptos y modalidades y excluye listas de respuestas idénticas aunque cambie el orden. El tema individual puede volver a explorar un concepto desde otra relación. Las convocatorias breves se limitan al número de preguntas disponibles. En los módulos anteriores se filtran las listas idénticas y se limitan variantes antes de ofrecer la duración. No hay relleno por repetición.

Los perfiles y preguntas adicionales están en academic/. El compilador academic/build.py comprueba estructura, identificadores y opciones. test.py recorre dos simulacros consecutivos de 65 preguntas, valida identificadores y opciones, abre las estaciones y comprueba los editores. Las comprobaciones de software no equivalen a validación docente o psicométrica. Para documentos propios se admiten PDF de hasta 4 páginas y 25 MB con texto seleccionable.

Las variantes calculadas son ejercicios distintos sobre las mismas fórmulas. No representan 800 hechos independientes. El objetivo de 800 preguntas por cada tema aún está pendiente. El banco no está certificado por DEMRE. No usar como temario íntegro ni orientación jurídica o clínica.

## Fuentes

- Rouvière y Delmas, Anatomía humana descriptiva, topográfica y funcional, tomo 4, 11.ª edición, material de apoyo del sistema nervioso central. La numeración de la prueba se refiere a las páginas del archivo de 466 páginas. Los escenarios clínicos son de elaboración propia y las referencias temáticas no implican que cada caso aparezca descrito en el libro.
- Curtis, Biología, 2008, introducción, archivo de 12 páginas. Complementado con OpenStax Biology 2e. Los PDF no se redistribuyen.
- Plantilla de resonancia magnética T1 ICBM 152 no lineal simétrica 2009a de McGill, cortes reconstruidos desde el volumen distribuido con Nilearn 0.14.1. El archivo web/volume.js incluye los cortes y web/licenses.txt el aviso de derechos. No son estudios individuales, imágenes de IMAIOS ni reproducciones del atlas del libro.

- geo.json adapta world-countries 5.1.0 (ODbL). Pares alfa-2 y alfa-3 cotejados con iso-codes de Debian. Primeros 92 símbolos y números atómicos contrastados con periodic-table 0.0.8.
- sources.json registra libro, módulo, título, URL de origen y SHA-256 del texto XML de OpenStax consultado. Incluye módulos compartidos entre volúmenes. Se revisaron fragmentos sobre huesos del brazo y muslo, demografía, alcanos, fuerza y aceleración, y ley de Ohm. No se redistribuyen los libros ni se afirma una validación completa de cada respuesta. Las preguntas de la aplicación son propias.
- Temarios PAES y legislación chilena pendientes de contrastar con DEMRE y LeyChile. Listas audiovisuales editoriales, sin ranking certificado.
- Lucide, Outfit, Fluent Emoji y flag-icons en web/licenses.txt. PDF.js 4.10.38, licencia Apache 2.0 en web/pdf-license.txt.

## Desarrollo
- Python 3.10+ sin dependencias para construir y servir. Ejecuta python bank.py, python package.py y python -m http.server 3000 --directory web. web/ es la única raíz pública del sitio.
- Con Python Playwright y Chromium en /usr/bin/chromium, ejecuta python test.py contra el servidor para comprobar web y portátil.
- Para Android, SDK_DIR requiere android-15/ (Build Tools 35), android.jar de plataforma, api21.jar de android-all 5.0.2_r3-robolectric-r0 y ecj.jar 3.38. Usa Java 21 y zip. Ejecuta bash android/build.sh. La firma es de desarrollo.

## Revisión académica

[Descargar el banco para revisión](dist/sabe-banco.csv). Las columnas A a D aparecen en orden reproducible para revisar cada clave. La aplicación baraja las opciones en cada intento. Regenera con `python academic/export.py` después de construir el banco.

## Atlas 0.4
El atlas añade 307 fichas distribuidas en siete regiones y fundamentos de terminología. Cada ficha se evalúa desde tres relaciones, con 921 ejercicios en total. La yincana reúne 57 estaciones de dibujo, 24 de TAC, 18 de RM cerebral, siete de histología y cuatro de radiografía. Los filtros se aplican sucesivamente sobre las combinaciones disponibles. Fuentes, adaptaciones y licencias en web/licenses.txt. El atlas no incluye imágenes de Netter.

En Anatomía → Mis láminas abre un PDF o una fotografía de tu dispositivo. Toca una estructura, introduce su nombre y pulsa Repasar marcas para practicar. Puedes combinar páginas de un mismo PDF. Las marcas se descartan al cambiar de archivo o salir del visor. El visor lee el PDF por bloques y es independiente del generador de preguntas de cuatro páginas.

Para regenerar el banco y los paquetes ejecuta python bank.py, python academic/export.py y python package.py. Los recursos visuales están incluidos en web/atlas-media.js. Para reconstruir web/pdf.js instala pdfjs-dist 4.10.38 y esbuild y ejecuta npx esbuild pdfentry.js --bundle --format=iife --minify --platform=browser --outfile=web/pdf.js. Para probar ejecuta python -m http.server 3000 --directory web y, en otra terminal con Playwright y Chromium, python test.py.

## Anatomía patológica 0.5

En Anatomía → Anatomía patológica · Netter hay 65 preguntas originales con cuatro alternativas y referencias de lectura a páginas del PDF de Buja y Krueger. Cada área tiene 13 preguntas. La evaluación integrada ofrece 10, 30 o 65.

La yincana guiada incluye 15 estaciones de repaso, separadas del banco CSV y sin consumo de sesiones. Selecciona tu copia original de anatomia-patologica-netter.pdf de 541 páginas. El navegador valida localmente su huella SHA-256 antes de aplicar los encuadres de esta edición. Un PDF recomprimido, modificado o de otra edición requiere el visor manual Mis láminas. Las imágenes del libro no se distribuyen con la aplicación. La copia consultada contiene páginas ocultas y solo se han seleccionado temas con material visible. Las referencias son lecturas relacionadas y no constituyen una validación clínica independiente.

Para comprobar los encuadres, navegación y puntuación con el libro disponible en el equipo de prueba, ejecuta python test_pathology.py /ruta/al/archivo.pdf con el servidor local activo.

## Laboratorio visual 0.6
Biología → Laboratorio celular (38 objetivos) y Anatomía → Yincanas por sistema (80 objetivos) incluyen identificación, localización por puntos y sesiones mixtas. Cada objetivo se cuenta una sola vez aunque admita ambos sentidos. En localización, la letra apunta al centro de la estructura y el botón inferior ofrece una segunda forma de seleccionarla. Las imágenes pueden repetirse para evaluar estructuras distintas. En las sesiones cortas se ofrece el número de estaciones disponible.

Las láminas están incluidas en web/lab-media.js. Las coordenadas de academic/visual.txt se definen en una miniatura proporcional de hasta 360 × 400 antes del recorte. Si se modifican los encuadres, python academic/encode_lab.py CARPETA permite regenerar las imágenes con Pillow a partir de los originales de OpenStax indicados al final de web/licenses.txt. Después regenera el banco y los paquetes. Con el servidor local en el puerto 3000, python test_lab.py comprueba sesiones mixtas, dimensiones, ampliación, puntos interactivos y puntuación en la web y en el HTML portátil.

## Estudio por niveles 0.7
En Anatomía → Sistema muscular → Elegir región, elige una de ocho regiones, una unidad y la dificultad. Todos los sistemas incluye los demás sistemas y el atlas teórico. Biología → Biología por niveles contiene las unidades de biología y su ampliación. En ambas materias se puede cambiar de teoría a imágenes y buscar por palabras. La selección visual ofrece las combinaciones con láminas disponibles.

academic/depth.txt contiene 446 perfiles nuevos con una pista de reconocimiento y una de profundización. De ellos, 269 corresponden a músculos, grupos y porciones. No es un inventario exhaustivo de músculos ni de variantes anatómicas. El nivel depende del tipo de relación preguntada y en las imágenes se asigna por objetivo. La dificultad es editorial, sin calibración psicométrica. Las secciones de OpenStax citadas son lecturas temáticas y no acreditan por sí solas cada detalle de anatomía avanzada.

Se agregaron 68 objetivos visuales hasta completar 186 en el laboratorio. El surco del nervio radial se evalúa en teoría. El CSV académico incluye región y nivel para los módulos con selector. Para comprobar filtros, buscador y cambio de modalidad en web y HTML portátil, ejecuta python test_depth.py con el servidor local activo.
