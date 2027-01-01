import sys, pathlib, tempfile
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import river_work as w
with tempfile.TemporaryDirectory() as tmp:
    w.DB=pathlib.Path(tmp)/'test.db'
    t=20834*86400
    def send(name,at,help_count,damage):
        return w.status(dict(uid=name*32,week=(at+259200)//604800,hour=at//3600,help=help_count,damage=damage),at)
    assert send('a',t,14,200)['hp']==1600
    assert send('a',t,14,200)['hp']==1600
    assert send('b',t,16,100)==dict(hour=t//3600,clean=30,hp=1500)
    assert send('a',t+20,14,1700)['hp']==0
    assert send('b',t+3600,16,0)['hp']==1800
    assert send('a',t+7*86400,1,0)['clean']==1
    print('Two scouts, shared HP, repeated sync, weekly reset passed')
