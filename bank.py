import json,random
random.seed(29)
Q=[]
def add(mode,topic,question,correct,others,detail='',image='',level=1):
    pool=sorted(set(others)-{correct})
    assert len(pool)>=3,question
    Q.append([mode,topic,question,[correct]+random.sample(pool,3),detail,image,level])
geo=json.load(open('geo.json'))
for name,city,iso,region,code,domain,borders in geo:
    group='América' if region=='Americas' else 'Mundo'
    for i,q,a,n,d in [(0,f'¿Qué país tiene como capital a {city}?',name,0,1),(1,f'¿Cuál es la capital de {name}?',city,1,2),(2,'¿A qué país pertenece esta bandera?',name,0,1),(3,f'¿Qué código ISO de tres letras corresponde a {name}?',code,4,3),(4,f'¿Qué dominio territorial de internet corresponde a {name}?',domain,5,3)]:
        add('Reto',group,q,a,[r[n] for r in geo if r[3]==region],f'{name} · {city} · {code} · {domain}',iso if i==2 else '',d)
    neighbors=[r[0] for r in geo if r[4] in borders]
    if neighbors:
        add('Reto',group,f'¿Cuál de estos países comparte frontera terrestre con {name}?',neighbors[0],[r[0] for r in geo if r[4] not in borders and r[0]!=name],level=2)
elements='H Hidrógeno He Helio Li Litio Be Berilio B Boro C Carbono N Nitrógeno O Oxígeno F Flúor Ne Neón Na Sodio Mg Magnesio Al Aluminio Si Silicio P Fósforo S Azufre Cl Cloro Ar Argón K Potasio Ca Calcio Sc Escandio Ti Titanio V Vanadio Cr Cromo Mn Manganeso Fe Hierro Co Cobalto Ni Níquel Cu Cobre Zn Zinc Ga Galio Ge Germanio As Arsénico Se Selenio Br Bromo Kr Criptón Rb Rubidio Sr Estroncio Y Itrio Zr Circonio Nb Niobio Mo Molibdeno Tc Tecnecio Ru Rutenio Rh Rodio Pd Paladio Ag Plata Cd Cadmio In Indio Sn Estaño Sb Antimonio Te Telurio I Yodo Xe Xenón Cs Cesio Ba Bario La Lantano Ce Cerio Pr Praseodimio Nd Neodimio Pm Prometio Sm Samario Eu Europio Gd Gadolinio Tb Terbio Dy Disprosio Ho Holmio Er Erbio Tm Tulio Yb Iterbio Lu Lutecio Hf Hafnio Ta Tantalio W Wolframio Re Renio Os Osmio Ir Iridio Pt Platino Au Oro Hg Mercurio Tl Talio Pb Plomo Bi Bismuto Po Polonio At Astato Rn Radón Fr Francio Ra Radio Ac Actinio Th Torio Pa Protactinio U Uranio'.split()
for i,(symbol,name) in enumerate(zip(elements[::2],elements[1::2]),1):
    add('Reto','Ciencias',f'¿Qué elemento se representa con {symbol}?',name,elements[1::2],level=1 if i<31 else 2)
    add('Reto','Ciencias',f'¿Qué elemento tiene número atómico {i}?',name,elements[1::2],level=3)
def pairs(mode,topic,query,data,level=1):
    rows=[r.split('/') for r in data.split('|')]
    for k,v in rows:add(mode,topic,query.replace('#',k),v,[a[1] for a in rows],level=level)
pairs('Reto','Letras','¿Quién escribió «#»?','Cien años de soledad/Gabriel García Márquez|La casa de los espíritus/Isabel Allende|La ciudad y los perros/Mario Vargas Llosa|Pedro Páramo/Juan Rulfo|Rayuela/Julio Cortázar|Veinte poemas de amor y una canción desesperada/Pablo Neruda|Desolación/Gabriela Mistral|Ficciones/Jorge Luis Borges|Don Quijote de la Mancha/Miguel de Cervantes|Frankenstein/Mary Shelley|Orgullo y prejuicio/Jane Austen|Hamlet/William Shakespeare|1984/George Orwell|La metamorfosis/Franz Kafka|Los miserables/Victor Hugo|La Odisea/Homero')
pairs('Reto','Chile','¿Cuál es la capital de la región de #?','Arica y Parinacota/Arica|Tarapacá/Iquique|Antofagasta/Antofagasta|Atacama/Copiapó|Coquimbo/La Serena|Valparaíso/Valparaíso|Ñuble/Chillán|Biobío/Concepción|La Araucanía/Temuco|Los Ríos/Valdivia|Los Lagos/Puerto Montt|Maule/Talca|Aysén/Coyhaique|Magallanes y de la Antártica Chilena/Punta Arenas')
media=[]
for line in open('cine.txt'):
    kind,title,year,author,actor,role,clue,hit=line.strip().split('|')
    media.append([kind,title,int(year),author,actor,role,clue,hit])
for kind,title,year,author,actor,role,clue,hit in media:
    for index,q in [(2,'¿En qué año se estrenó'),(3,'¿Quién dirigió' if kind=='Películas' else '¿Quién figura entre los creadores de'),(4,f'¿Quién interpreta a {role} en'),(5,f'¿Qué personaje interpreta {actor} en'),(6,'¿Qué pista describe la trama de')]:
        add(kind,title,f'{q} «{title}»?',str(next(r[index] for r in media if r[1]==title)),[str(r[index]) for r in media if r[0]==kind])
for line in open('study.txt'):
    mode,topic,data=line.strip().split('|',2)
    if mode.startswith('Anatomía'):
        pairs(mode,topic.split(':')[0],'¿Qué estructura corresponde a esta descripción? #',data,int(topic[-1]))
    else:
        pairs(mode,topic,'#',data)
extra=[r.strip().split('|') for r in open('extras.txt')]
for kind,title,year,author,actor,role,clue,hit in media:
    rec=next(r for r in extra if r[0]==title)
    for idx,question in [(1,'¿Qué tema se aborda'),(2,'¿Qué nombre aparece en los créditos de dirección, creación o autoría del material original'),(3,'¿A quién interpreta '+rec[4]),(4,'¿Quién interpreta a '+rec[3]),(5,'¿Qué lugar se asocia a la historia')]:
        others=[r[idx] for r in extra if r[0]!=title and r[idx] not in (author,actor,role)]
        if idx==2:
            # Las listas de autores pueden coincidir con créditos secundarios.
            question='¿En qué década se produjo el estreno'
            add(kind,title,question+' de «'+title+'»?',str(year//10*10),[str(i) for i in range(1940,2030,10)])
        else:add(kind,title,question+' en «'+title+'»?',rec[idx],others)
import exercises
exercises.create(add)
exercises.humanities(add)
from academic.build import build
Q=[q for q in Q if q[0]!="Biología"]+build()
from academic.body import build_atlas
Q+=build_atlas(Q)
from academic.pathology import cases
Q+=cases()
from academic.visual import stations
Q+=stations(Q)
from academic.depth import expand
Q+=expand(Q)
assert len(set((m,t,q,str(img)) for m,t,q,_,_,img,*_ in Q))==len(Q)
assert sum(q[0]=='Reto' for q in Q)>=800
print(len(Q),sum(q[0]=='Reto' for q in Q))
json.dump(geo,open('web/geo.json','w'),ensure_ascii=False)
open('web/data.js','w').write('const bank='+json.dumps(Q,ensure_ascii=False)+';const catalog='+json.dumps(media,ensure_ascii=False)+';')
