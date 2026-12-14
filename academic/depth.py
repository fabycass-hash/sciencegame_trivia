from pathlib import Path
from itertools import combinations
from random import Random
import re

def words(text):
    return {w for w in re.findall(r"\w+",text.lower()) if len(w)>4}
from .build import key

def expand(previous):
    rng=Random(707)
    used={tuple(sorted(map(key,q[3]))) for q in previous if len(q)>7}
    out=[]
    for group in Path(__file__).with_suffix('.txt').read_text().split('#')[1:]:
        header,*lines=group.strip().splitlines()
        system,region,unit,chapter=header.split('|')
        bio=system=='Biología'
        ref='Lectura temática · OpenStax · '+('Biology 2e' if bio else 'Anatomy and Physiology 2e')+' · § '+chapter
        rows=[line.split('|') for line in lines]
        names=[r[0] for r in rows]
        assert len(set(names))==len(names)>=6
        for name,basic,advanced in rows:
            for level,clue in enumerate([basic,advanced]):
                if level:
                    stem=('¿Qué término corresponde al siguiente dato? ' if bio else '¿Qué estructura se describe? ')+clue[0].upper()+clue[1:]+'.'
                else:
                    stem=('¿Qué concepto o estructura' if bio else '¿Qué estructura')+' '+clue+'?'
                pool=list(combinations([s for s in names if s!=name],3))
                rng.shuffle(pool)
                # Preferir distractores de la misma familia anatómica.
                if level:
                    pool.sort(key=lambda t:-sum(len(words(name) & words(s)) for s in t))
                for other in pool:
                    options=[name,*other]
                    sig=tuple(sorted(map(key,options)))
                    if sig not in used:break
                else:raise ValueError(name)
                used.add(sig)
                out.append(['Profundización',region,stem,options,f'{name} · {basic[0].upper()+basic[1:]}. {advanced[0].upper()+advanced[1:]}.','',level+1,'prof-'+system+'-'+name,unit,ref,level,system])
    return out
