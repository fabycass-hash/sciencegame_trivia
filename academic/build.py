"""Banco relacional. Una evaluación no debe volver a usar el enunciado ni la lista de distractores."""
from itertools import combinations
from pathlib import Path
import random,unicodedata
root=Path(__file__).parent
def key(v):
    return ''.join(c for c in unicodedata.normalize('NFD',v.lower()) if c.isalnum())
def build():
    out=[]; opts=set(); stems=set()
    rng=random.Random(391)
    for file,mode in [('bio','Biología'),('neuro','Anatomía')]:
        for group in (root/(file+'.txt')).read_text().split('#')[1:]:
            head,*lines=group.strip().splitlines()
            topic,unit,ref,*attributes=head.split('|')
            if file=='neuro':ref='Lectura de apoyo · Rouvière y Delmas · Anatomía humana, 11.ª ed., t. 4 · PDF '+ref
            elif not ref.startswith('Curtis'):ref='OpenStax · Biology 2e · § '+ref
            else:ref=ref.replace('Curtis ','Curtis · Biología (2008) · PDF ').replace('OpenStax ','OpenStax · Biology 2e · § ')
            rows=[l.split('|') for l in lines]
            assert len(rows)==8 and all(len(r)==5 for r in rows)
            for column in zip(*rows):assert len(set(map(key,column)))==8,(unit,column)
            for r,row in enumerate(rows):
                # Pares no recíprocos: cada ítem examina una relación diferente.
                for n,(a,b,c) in enumerate([(0,1,2),(0,3,2),(1,2,0),(1,4,0),(2,0,1),(2,3,0),(3,4,0),(4,0,2)]):
                    evidence=row[a];target=attributes[b]
                    if a==0:q=f'{evidence} · ¿Qué opción describe correctamente {target}?'
                    elif a==1:q=f'El dato de partida es «{evidence}». Identifique {target} compatible con este hallazgo.'
                    elif a==2:q=f'¿Qué opción identifica {target} que corresponde a «{evidence}»?'
                    elif a==3:q=f'Se documenta «{evidence}». ¿Qué alternativa describe mejor {target}?'
                    else:q=f'A partir del siguiente indicio, identifique {target} correspondiente. Indicio: {evidence}.'
                    choices=list(combinations([z[b] for z in rows if z!=row],3));rng.shuffle(choices)
                    for rest in choices:
                        answers=[row[b],*rest];signature=tuple(sorted(map(key,answers)))
                        if signature not in opts:break
                    assert signature not in opts and key(q) not in stems,q
                    opts.add(signature);stems.add(key(q))
                    def describe(j):
                        return attributes[j].split(' ',1)[1].capitalize()+' · '+row[j]
                    explanation='. '.join(describe(j) for j in sorted({0,a,b,c}))+'.'
                    identity=f'{file}-{unit}-{r}'
                    out.append([mode,topic,q,answers,explanation,'',1+n%3,identity,unit,ref,n])
    for line in (root/'stations.txt').read_text().splitlines():
        k,x,y,q,*tail=line.split('|')
        ans=tail[:4];plane=['Sagital','Coronal','Axial'][int(k)//3]
        out.append(['Yincana',plane,q,ans,tail[-1],[int(k),int(x),int(y)],2,'rm-'+k+'-'+x,plane+' · RM T1','MNI ICBM 152, plantilla T1 simétrica 2009a · Atlas IRM, Rouvière, t. 4, pp. 383–390.',0])
    for idx,line in enumerate((root/'clinical.txt').read_text().splitlines()):
        q,*a,why,ref=line.split('|')
        out.append(['Anatomía','Casos clínicos',q,a,why,'',3,f'caso-{idx}','Localización clínica','Lectura de apoyo · Rouvière y Delmas, t. 4 · PDF '+ref,8])
    for idx,line in enumerate((root/'data_cases.txt').read_text().splitlines()):
        label,cats,values,q,*a,why,ref=line.split('|')
        chart=dict(label=label,cats=cats.split(';'),values=list(map(int,values.split(','))))
        assert len(chart['cats'])==len(chart['values'])
        out.append(['Biología','Lectura de gráficos',q,a,why,chart,3,f'chart-{idx}','Interpretación de datos','Datos simulados · OpenStax, Biology 2e · § '+ref,8])
    return out
