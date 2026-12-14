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

# Región de cada objetivo y posiciones de detalle anatómico o molecular.
tags={
'0312-56-10':('',[7,8,9]),'plant-105-57':('',[6,7,8,9]),'bact-53-33':('',[3,4,5,6]),
'0303-1-19':('',[2,3,4,6]),'0318-55-1':('',[3,4]),
'1306-29-41':('Cabeza',[]),'1313-64-12':('Dorso y columna',[3,4,5,6]),'1206-78-24':('Tejido nervioso',[5,6]),
'1105-52-22':(['Abdomen','Tórax','Miembro superior','Miembro superior','Miembro inferior','Miembro inferior'],[6]),
'1105-56-230':(['Dorso y columna','Dorso y columna']+['Miembro inferior']*4,[4,6]),
'804-66-87':('Miembro superior',[2,3,5,6]),'810-29-118':('Miembro inferior',[2,3,6]),
'1916-4-15':('Sangre periférica',[1,2,4]),'2121-102-37':('Tórax',[3,4,5,6,7]),
'2206-35-35':(['Abdomen','Tórax','Miembro superior','Tórax','Cabeza'],[3,4,5]),'2207-232-33':('Ganglio linfático',[1,2,4,5]),
'2312-62-2':('Tórax',[2,3,5,7]),'2420-81-6':('Abdomen',[3,5,6]),
'1120-10-1':('Miembro superior',[1,2,3,4]),'1106-15-16':('Cabeza',[4,5,6]),'1110-98-54':('Cuello',[1,2,3,4,5]),
'1123-195-5':('Miembro inferior',[1,2,3]),'1112-52-181':('Abdomen',[1,2,3]),
'709-40-56':('Cabeza',[1,2,3,4]),'804-188-84':('Miembro superior',[2,3,5,6]),
'0327-16-150':('',[1,2,3,4]),'1225-149-76':('',[3,4,6]),'0314-1-27':('',[2,3,4,5]),
'0321-2-14':('',[3,5]),'1209-77-2':('',[2,3,5])}

def stations(previous):
    rng=random.Random(647)
    used={tuple(sorted(q[3])) for q in previous if len(q)>7}
    out=[]
    for mode,topic,key,box,view,points in sorted(plates(),key=lambda p:(list(tags).index(p[2]+"-"+str(p[3][0])+"-"+str(p[3][1]))>=18,len(p[-1]))):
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
            region,hard=tags[img['lab']]
            pos=list(points).index(name)
            img['region']=(region[pos] if isinstance(region,list) else region) or topic
            img['level']='Avanzado' if pos+1 in hard else 'Básico'
            subject='Biología' if mode=='B' else 'Anatomía'
            out.append(['Laboratorio visual',subject,f'Lámina {idx:03} · ¿Qué estructura señala el centro del anillo?',options,why,img,2 if pos+1 in hard else 1,'lab-'+str(idx),topic,ref,0,topic])
    return out
