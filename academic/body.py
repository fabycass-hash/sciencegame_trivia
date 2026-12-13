"""Compilación del atlas por región y sistema."""
import itertools,random,json
from pathlib import Path
folder=Path(__file__).parent
def build_atlas(previous):
    rng=random.Random(7159)
    entries={};out=[]
    sources=json.loads((folder.parent/'sources.json').read_text())['anatomy-and-physiology-2e']
    used={tuple(sorted(q[3])) for q in previous if len(q)>7}
    def options(correct,others):
        groups=list(itertools.combinations(others,3));rng.shuffle(groups)
        for rest in groups:
            sig=tuple(sorted([correct,*rest]))
            if sig not in used and len(set(sig))==4:
                used.add(sig)
                return [correct,*rest]
        raise ValueError(correct)
    for block in (folder/'body.txt').read_text().split('#')[1:]:
        header,*lines=block.strip().splitlines()
        region,system,unit,sections=header.split('|')
        ref='OpenStax · Anatomy and Physiology 2e · '+' / '.join(sources[int(i)][1].strip() for i in sections.split(','))
        rows=[s.split('|') for s in lines]
        for name,clue,function in rows:
            assert name not in entries,name
            why=f'{name} · {clue}. {function}.'
            ident='atlas-'+name
            terms=[r[0] for r in rows if r[0]!=name]
            entries[name]=(region,system,why,terms)
            for level,(stem,answer,pool) in enumerate([
                ('¿Qué término corresponde a esta descripción? '+clue+'.',name,terms),
                (name+' · ¿Qué relación anatómica o funcional le corresponde?',function,[r[2] for r in rows if r[0]!=name]),
                ('¿A qué término se asocia el siguiente dato? '+function+'.',name,terms)]):
                out.append(['Atlas',region,stem,options(answer,pool),why,'',level+1,ident,unit,ref,level,system])
    for line in (folder/'landmarks.txt').read_text().splitlines():
        name,region,system,why,choices=line.split('|')
        entries[name]=(region,system,why,choices.split(';'))
    for block in (folder/'plates.txt').read_text().split('#')[1:]:
        header,*lines=block.strip().splitlines()
        file,box,kind,view=header.split('|')
        for line in lines:
            pos,name=line.split('|')
            region,system,why,terms=entries[name]
            if file.startswith('vh'):
                src='Visible Human Male · TAC '+file[2:]+' · University of Denver / NLM · CC BY 4.0'
            else:
                src='OpenStax · Anatomy and Physiology 2e · recurso '+file+' · CC BY 4.0'
            x,y=map(float,pos.split());l,t,w,h=map(float,box.split())
            assert l<x<l+w and t<y<t+h,name
            plate={'file':file,'view':view,'box':[l,t,w,h],'at':[x,y],'kind':kind}
            idx=sum(q[0]=='Lámina' for q in out)+1
            out.append(['Lámina',region,f'Estación {idx:02} · ¿Qué estructura está en el centro del marcador?',options(name,terms),why,plate,2,'placa-'+file+'-'+name,kind,src,0,system])
    return out
