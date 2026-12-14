from pathlib import Path
import itertools,random,math
folder=Path(__file__).parent
def plates():
    for block in (folder/'visual.txt').read_text().split('#')[1:]:
        head,*lines=block.strip().splitlines()
        mode,topic,key,box,view=head.split('|')
        a,b,w,h=map(int,box.split())
        points={}
        for line in lines:
            xy,name,why=line.split('|')
            x,y=map(float,xy.split())
            assert a<x<a+w and b<y<b+h and name not in points,(name,x,y)
            points[name]=[x-a,y-b,why]
        yield mode,topic,key,[a,b,w,h],view,points

def stations(previous):
    rng=random.Random(647)
    used={tuple(sorted(q[3])) for q in previous if len(q)>7}
    out=[]
    for mode,topic,key,box,view,points in sorted(plates(),key=lambda p:len(p[-1])):
        a,b,w,h=box
        ref='OpenStax · '+({'bact':'Biology 2e · 4.2','plant':'Biology 2e · 4.3'}.get(key,'Anatomy and Physiology 2e · figura '+key))
        for name,(x,y,why) in points.items():
            choices=list(itertools.combinations([v for v in points if v!=name],3))
            rng.shuffle(choices)
            if len(points)==5:
                omit=list(points)[(list(points).index(name)+1)%5]
                choices=[r for r in choices if omit not in r]
            def separation(group):
                pairs=itertools.combinations([name,*group],2)
                return min(math.dist(points[i][:2],points[j][:2]) for i,j in pairs)
            for rest in sorted(choices,key=separation,reverse=True):
                options=[name,*rest]
                sig=tuple(sorted(options))
                if sig not in used:break
            else:raise ValueError(name)
            used.add(sig)
            idx=len(out)+1
            img={'lab':key+'-'+str(a)+'-'+str(b),'size':[w,h],'pins':{v:points[v][:2] for v in options},'view':view}
            subject='Biología' if mode=='B' else 'Anatomía'
            out.append(['Laboratorio visual',subject,f'Lámina {idx:03} · ¿Qué estructura señala el centro del anillo?',options,why,img,2,'lab-'+str(idx),topic,ref,0,topic])
    return out
