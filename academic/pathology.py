from pathlib import Path

def cases():
    rows=[]
    for line in Path(__file__).with_suffix('.txt').read_text().splitlines():
        if line.startswith('#'):
            topic=line[1:]
            continue
        page,stem,a,b,c,d,why=line.split('|')
        assert len({v.strip().casefold() for v in (a,b,c,d)})==4
        ref=f'Buja y Krueger · Netter. Anatomía patológica · PDF p. {page} · Lectura relacionada'
        rows.append(['Anatomía patológica',topic,stem,[a,b,c,d],why,'',2,f'pat-{len(rows)+1:03}',topic,ref,0,topic])
    return rows
