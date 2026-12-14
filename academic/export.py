"""Exportación para revisión académica en hoja de cálculo."""
from pathlib import Path
import csv,json,random
def export():
    root=Path(__file__).parent.parent
    rows=json.loads((root/'web/data.js').read_text().split('const bank=',1)[1].split(';const catalog=',1)[0])
    rng=random.Random(420)
    keys={q[2]:q[3][0] for q in rows if len(q)>7}
    letters='ABCD'
    output=root/'dist/sabe-banco.csv'
    with output.open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['Identificador','Materia','Eje','Unidad','Enunciado',*letters,'Clave','Explicación','Referencia','Recurso visual','Sistema','Región o eje','Nivel'])
        for q in rows:
            if len(q)<11: continue
            mode,topic,question,options,why,image,_,concept,unit,ref,num=q[:11]
            area=topic
            level=''
            if mode=='Laboratorio visual':
                area=image['region']
                level=image['level']
            elif mode in ('Atlas','Profundización','Biología'):
                basic=num in (0,1,4) if mode=='Biología' else num==0
                level='Básico' if basic else 'Avanzado'
            expected=options[0]
            rng.shuffle(options)
            writer.writerow([f'{concept}-{num}',mode,topic,unit,question,*options,letters[options.index(expected)],why,ref,json.dumps(image,ensure_ascii=False) if image else '',q[11] if len(q)>11 else '',area,level])
    with output.open(encoding='utf-8-sig') as f:
        records=list(csv.reader(f,delimiter=';'))[1:]
        assert len(records)==len(keys)==len(set(r[0] for r in records))
        assert all(r[5+letters.index(r[9])] ==keys[r[4]] and len(set(r[5:9]))==4 for r in records)
if __name__=='__main__':export()
