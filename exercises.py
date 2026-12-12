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

def humanities(add):
    """Textos sintéticos de práctica. Las situaciones no son noticias ni estudios reales."""
    from itertools import permutations,combinations
    rng=random.Random(2081)
    names='Luz Pedro Ana Mario Lara Juan Elisa Diego Clara Bruno Elena Héctor Sara Pablo Nadia Inés'.split()
    places='biblioteca cancha plaza cafetería escuela sala terraza oficina estación piscina galería librería'.split()
    hours=[f'{h}:00' for h in range(9,20)]
    teams='naranja azul violeta verde rojo blanco gris amarillo turquesa'.split()
    venues='lectura debate escritura natación teatro astronomía ajedrez fotografía danza cine'.split()
    groups=rng.sample(list(permutations(names,4)),800)
    for i in range(800):
        person,other,third,fourth=groups[i]
        loc=places[i%len(places)]
        otherplace=rng.choice([p for p in places if p!=loc])
        hour,later=sorted(rng.sample(hours,2),key=lambda h:int(h.split(':')[0]))
        activity=venues[i//80]
        side=rng.choice(teams)
        prompt=f'«El taller de {activity} del grupo {side} empezará a las {hour} en la {loc}. A las {later} nos reuniremos en la {otherplace} para cerrar la jornada», escribió {person}. '
        if i%3==0:
            q,a,options='¿A qué hora comienza el taller?',hour,hours
        elif i%3==1:
            q,a,options='¿Dónde se realizará el cierre?',otherplace,places
        else:
            q,a,options='¿Quién comunicó el horario?',person,names
        add('Competencia lectora','Localizar',prompt+q,a,options,'Distingue el inicio del taller del encuentro de cierre.')
        group=[person,other,third,fourth]
        desc=f'«En el concurso de {activity}, {third} terminó justo después de {other}. {person} se adelantó a {other}, mientras que {fourth} llegó al final. Solo participaron esas cuatro personas». '
        rank=i%4
        q=['¿Quién llegó primero?','¿Quién ocupó el segundo lugar?','¿Quién llegó justo antes de la última persona?','¿Quién llegó después de las otras tres personas?'][rank]
        add('Competencia lectora','Interpretar',desc+q,group[rank],group,'Orden de llegada: '+' → '.join(group))
        # El tamaño muestral y el número de respuestas cambian la conclusión válida.
        size=50+2*(i//20)
        votes=1+i%20+(size//2 if i%2==0 else 0)
        votes=min(size-1,votes)
        prompt=f'«De {size} integrantes del taller de {activity}, {votes} eligieron el horario de las {hour}. Los demás eligieron el de las {later}». ¿Qué conclusión está respaldada solo por estos datos?'
        verdict=['La primera opción tuvo más votos en el taller.','La segunda opción tuvo más votos en el taller.','Las dos opciones empataron en el taller.']
        correct=verdict[0 if 2*votes>size else 1 if 2*votes<size else 2]
        add('Competencia lectora','Evaluar',prompt,correct,verdict+['Toda la ciudad prefiere el primer horario.','El segundo horario reduce la asistencia.','La votación explica por qué eligieron ese horario.'],f'Compara {votes} y {size-votes} votos. No hay evidencia de causas ni de preferencias fuera del taller.')
        price=500+50*(i//20); quantity=2+i%20
        if i%2:
            prompt=f'Una cooperativa vende {quantity} unidades a ${price} cada una. Con un costo total de ${price}, ¿cuál es su beneficio?'
            amount=price*(quantity-1)
            explanation='Resta el costo total al ingreso por ventas.'
        else:
            prompt=f'Una canasta costaba ${price*2}. Si su precio aumenta {quantity} %, ¿cuál es el nuevo costo?'
            amount=price*2*(100+quantity)//100
            explanation='Multiplica el precio original por uno más la tasa de aumento.'
        add('Historia','Sistema económico',prompt,f'${amount}',[f'${amount+k}' for k in [-100,-50,10,20,100]],explanation)
        electorate=1000+100*(i//20)
        invalid=10+i%20
        threshold=electorate//2+1
        if i%2==0:
            prompt=f'En una elección ficticia hay {electorate+invalid} sufragios emitidos. {invalid} son blancos o nulos. Si se exige más de la mitad de los votos válidos, ¿cuál es el mínimo para ganar?'
            result=threshold
            reason='Excluye blancos y nulos y suma uno a la mitad de los votos válidos.'
        else:
            prompt=f'Una asamblea de {electorate} integrantes exige dos tercios del total para reformar sus reglas. Si faltan {invalid} personas, ¿cuántos votos afirmativos como mínimo se requieren?'
            result=(2*electorate+2)//3
            reason='El quórum se calcula sobre el total, aunque haya ausencias. Redondea hacia arriba.'
        add('Historia','Formación ciudadana',prompt,str(result),[str(k) for k in (result-1,result+1,result+invalid,result-invalid)],reason)
    timelines={
    'Historia de Chile':[(1541,'fundación de Santiago por Pedro de Valdivia'),(1598,'batalla de Curalaba'),(1810,'Primera Junta Nacional de Gobierno'),(1814,'desastre de Rancagua'),(1817,'batalla de Chacabuco'),(1818,'batalla de Maipú'),(1833,'promulgación de la Constitución de 1833'),(1842,'ley de creación de la Universidad de Chile'),(1879,'inicio de la Guerra del Pacífico'),(1891,'guerra civil entre Balmaceda y el Congreso'),(1907,'matanza de la Escuela Santa María de Iquique'),(1925,'promulgación de la Constitución impulsada por Alessandri Palma'),(1939,'creación de la CORFO'),(1949,'ley de sufragio femenino en elecciones presidenciales'),(1960,'gran terremoto de Valdivia'),(1970,'elección presidencial de Salvador Allende'),(1971,'nacionalización de la gran minería del cobre bajo Allende'),(1973,'golpe de Estado contra Salvador Allende'),(1988,'plebiscito sobre la continuidad de Pinochet'),(1990,'inicio del gobierno de Patricio Aylwin')],
    'Historia mundial':[(1453,'caída de Constantinopla'),(1492,'primer viaje de Colón al Caribe'),(1517,'difusión de las 95 tesis de Lutero'),(1648,'Paz de Westfalia'),(1776,'declaración de independencia de Estados Unidos'),(1789,'toma de la Bastilla'),(1804,'independencia de Haití'),(1815,'batalla de Waterloo'),(1848,'publicación del Manifiesto Comunista'),(1871,'proclamación del Imperio alemán en Versalles'),(1914,'inicio de la Primera Guerra Mundial'),(1917,'Revolución rusa de Octubre'),(1919,'firma del Tratado de Versalles tras la Gran Guerra'),(1929,'crac de Wall Street'),(1939,'invasión alemana de Polonia'),(1945,'fundación de las Naciones Unidas'),(1948,'adopción de la Declaración Universal de Derechos Humanos'),(1961,'construcción del Muro de Berlín'),(1989,'caída del Muro de Berlín'),(1991,'disolución de la Unión Soviética')]}
    for topic,events in timelines.items():
        for idx,group in enumerate(rng.sample(list(combinations(events,4)),800)):
            label=['primero','en segundo lugar','en tercer lugar','en último lugar'][idx%4]
            ordered=[t for _,t in group]
            presentation=' · '.join(rng.sample(ordered,4))
            add('Historia',topic,f'Secuencia histórica · {presentation}. ¿Qué hecho ocurrió {label}?',ordered[idx%4],ordered,' → '.join(f'{year} · {event}' for year,event in group))
