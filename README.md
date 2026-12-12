# sabe
Creado por Fabian R. Castro. Edición local y gratuita de trivia en español.

[Windows](dist/sabe-Windows.zip) · [Android 8+](dist/sabe.apk) · [HTML portátil](dist/sabe.html)

Extrae el ZIP y abre sabe.html con un navegador moderno. El APK está firmado para pruebas, sin permisos de red. Para iOS, abre el sitio HTTPS en Safari y usa Compartir → Añadir a pantalla de inicio. Sin publicación en App Store.

## Privacidad
Cada perfil usa un alias sin contraseña. No introduzcas datos personales. En este navegador se conservan partidas, alias, contador de dos inicios diarios y cuestionarios guardados. Los documentos se procesan localmente con PDF.js. Cualquier usuario del mismo navegador puede consultar o borrar estos datos. Información → Borrar los datos de sabe elimina todos los perfiles y cuestionarios de esta edición. Una visita web puede generar registros técnicos en el proveedor del alojamiento. No hay pagos, analítica ni sincronización en esta edición. El servidor opcional de cuentas de la primera versión no se despliega en el sitio estático.

## Cobertura
La vista Información muestra el recuento del banco propio por tema. El modo rápido utiliza diez preguntas. El concurso de puntos ofrece también quince. Estudios, anatomía y derecho incluyen treinta y sesenta y cinco con aviso previo de repaso cuando faltan preguntas distintas. Cine tiene diez por título. El editor admite hasta treinta preguntas y el PDF con texto seleccionable hasta cuatro páginas y 25 MB. El generador crea ejercicios de completar frases que requieren revisión humana.

Las variantes calculadas son ejercicios distintos sobre las mismas fórmulas. No representan 800 hechos independientes. El objetivo de 800 preguntas por cada tema aún está pendiente. El banco no está certificado por DEMRE. No usar como temario íntegro ni orientación jurídica o clínica.

## Fuentes
- geo.json adapta world-countries 5.1.0 (ODbL). Pares alfa-2 y alfa-3 cotejados con iso-codes de Debian. Primeros 92 símbolos y números atómicos contrastados con periodic-table 0.0.8.
- sources.json registra libro, módulo, título, URL de origen y SHA-256 del texto XML de OpenStax consultado. Incluye módulos compartidos entre volúmenes. Se revisaron fragmentos sobre huesos del brazo y muslo, demografía, alcanos, fuerza y aceleración, y ley de Ohm. No se redistribuyen los libros ni se afirma una validación completa de cada respuesta. Las preguntas de la aplicación son propias.
- Temarios PAES y legislación chilena pendientes de contrastar con DEMRE y LeyChile. Listas audiovisuales editoriales, sin ranking certificado.
- Lucide, Outfit, Fluent Emoji y flag-icons en web/licenses.txt. PDF.js 4.10.38, licencia Apache 2.0 en web/pdf-license.txt.

## Desarrollo
- Python 3.10+ sin dependencias para construir y servir. Ejecuta python bank.py, python package.py y python -m http.server 3000 --directory web. web/ es la única raíz pública del sitio.
- Con Python Playwright y Chromium en /usr/bin/chromium, ejecuta python test.py contra el servidor para comprobar web y portátil.
- Para Android, SDK_DIR requiere android-15/ (Build Tools 35), android.jar de plataforma, api21.jar de android-all 5.0.2_r3-robolectric-r0 y ecj.jar 3.38. Usa Java 21 y zip. Ejecuta bash android/build.sh. La firma es de desarrollo.
