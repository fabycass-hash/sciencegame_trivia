"""Ejercicios procedimentales con resultados deterministas y cuatro alternativas."""
import random
rng=random.Random(987)
def create(add):
    def emit(mode,axis,statement,result,unit,why):
        opts=[result-1,result+1,result+2,result+3,result*2,result+5,result+10]
        fmt=lambda n:f'{n} {unit}'.strip()
        add(mode,axis,statement,fmt(result),[fmt(v) for v in opts if v>=0],why)
    for a in range(2,42):
        for b in range(1,21):
            x,y=a+b,2*a+b
            def exercise(m,t,q,r,u='',why=''):
                emit(m,t,q,r,u,why)
            m='Matemáticas M1'
            exercise(m,'Números',f'Una compra de ${a*1000} tiene un descuento del {b} %. ¿Cuánto se paga?',a*10*(100-b),'pesos','Multiplica el precio por (100 − descuento) y divide por 100.')
            exercise(m,'Álgebra y funciones',f'Si {a}x + {b} = {a*x+b}, ¿cuál es el valor de x?',x,'',f'Resta {b} y divide entre {a}.')
            exercise(m,'Geometría',f'Un triángulo tiene base {2*a} cm y altura perpendicular {b} cm. ¿Cuál es su área?',a*b,'cm²','Área = base × altura ÷ 2.')
            exercise(m,'Probabilidad y estadística',f'¿Qué media aritmética tienen las mediciones {a}, {a+b} y {a+2*b}?',a+b,'','Suma los tres datos y divide entre tres.')
            m='Matemáticas M2'
            exercise(m,'Números',f'¿Cuánto vale log₂(2^{a} × 2^{b})?',a+b,'','Al multiplicar potencias de igual base, suma los exponentes.')
            exercise(m,'Álgebra y funciones',f'¿Cuál es la raíz mayor de x² − {2*a+b}x + {a*x} = 0?',x,'',f'Factoriza como (x − {a})(x − {x}).')
            exercise(m,'Geometría',f'El vector ({a}, {b}) se rota 90° en sentido antihorario y luego se traslada por (0, {b}). ¿Qué ordenada se obtiene?',x,'','El giro lleva (x,y) a (−y,x). Luego suma el desplazamiento vertical.')
            exercise(m,'Probabilidad y estadística',f'Un comité debe incluir dos de {a} estudiantes y uno de {b} docentes. ¿Cuántos comités distintos existen?',a*(a-1)*b//2,'','Combina pares de estudiantes y multiplica por las opciones de docente.')
            m='Física'
            exercise(m,'Ondas',f'Una onda periódica de {a} Hz tiene longitud de onda {b} m. ¿A qué rapidez se propaga?',a*b,'m/s','Rapidez = frecuencia × longitud de onda.')
            exercise(m,'Mecánica',f'Sobre un cuerpo de {a} kg actúa una fuerza neta de {a*b} N. ¿Cuál es la magnitud de su aceleración?',b,'m/s²','Segunda ley de Newton. Divide fuerza neta por masa.')
            exercise(m,'Electricidad',f'Una resistencia óhmica de {a} Ω conduce {b} A. ¿Cuál es el voltaje entre sus extremos?',a*b,'V','Ley de Ohm. V = I × R.')
            exercise(m,'Energía y Tierra',f'En la Tierra se elevan {a} kg de agua {b} m. Con g = 10 m/s², ¿cuánto aumenta la energía potencial gravitatoria?',10*a*b,'J','Variación de energía potencial = masa × g × altura.')
            m='Química'
            exercise(m,'Reacciones y estequiometría',f'Se mezclan {a} mol de H₂ y {b} mol de O₂. En 2 H₂ + O₂ → 2 H₂O, ¿qué cantidad máxima de agua se forma?',min(a,2*b),'mol','Compara los moles de H₂ con el doble de los moles de O₂. El menor valor limita el producto.')
            exercise(m,'Química orgánica',f'¿Cuántos moles de átomos de hidrógeno hay en {b} mol de un alcano acíclico de {a} carbonos por molécula?',b*(2*a+2),'mol','Un alcano acíclico saturado tiene fórmula CₙH₂ₙ₊₂.')
            exercise(m,'Estructura atómica',f'Una muestra de {b} mol de átomos neutros de número atómico {a} contiene ¿cuántos moles de electrones?',a*b,'mol','Cada átomo neutro contiene tantos electrones como protones.')
            m='Biología'
            exercise(m,'Organismo y ambiente',f'Una población de {a*10} individuos registra {b} nacimientos, 3 muertes y 2 inmigraciones. Sin otros cambios, ¿cuántos individuos quedan?',a*10+b-1,'','Suma nacimientos e inmigraciones y resta muertes.')
            exercise(m,'Herencia y evolución',f'En una población diploide hay {a} individuos AA y {b} individuos Aa. ¿Cuántas copias del alelo A aportan en conjunto?',2*a+b,'','Cada AA aporta dos copias y cada Aa una.')
            exercise(m,'Organización celular',f'En una muestra de {a} células somáticas en G1 hay {2*b} cromosomas por célula. ¿Cuántos cromosomas suman los núcleos de la muestra?',2*b*a,'','Multiplica el número de células por la dotación cromosómica de cada una.')
            exercise(m,'Procesos biológicos',f'En una medición de ventilación pulmonar, el volumen corriente es {a*20} mL y se registran {b+8} respiraciones por minuto. ¿Cuál es la ventilación minuto?',a*20*(b+8),'mL/min','Multiplica el volumen corriente por la frecuencia respiratoria.')
