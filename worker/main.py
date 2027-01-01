from workers import WorkerEntrypoint, DurableObject, Response
import json, math, time, secrets
world=0
rooms={}
targets = {2:(-30.2,-21.6,2.6),3:(-28.68,-21.9,2.55),5:(2,-10,2.35),
 6:(12,-17.72,2.45),7:(23.7,-20.6,2.5),8:(25,-22,2.8),10:(-14.97,10.6,2.35),
 11:(-11.02,13.1,2.35),12:(-15,18,2.8),13:(-13.6,16.7,2.4),14:(-17.8,21.25,2.6),
 15:(30.62,33.2,2.45),16:(34.53,36.64,2.55),17:(33,40.16,3.65)}
def exchange(d):
    now=time.time()
    code=d.get('room','')
    key=d.get('key','')
    op=d.get('op')
    for name,room in list(rooms.items()):
        if now-room['time']>180: del rooms[name]
    if op=='village':
        code=next((c for c,r in rooms.items() if r.get('village') and len(r['users'])<4),'')
        op='join' if code else 'create'
    if op=='create':
        if len(rooms)>=64: raise ValueError('Room limit reached')
        while True:
            code=''.join(secrets.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(6))
            if code not in rooms: break
        rooms[code]={'village':d.get('op')=='village','frames':{},'time':now,'users':{},'events':[],'damage':{},'hits':{},'clean':0}
    if code not in rooms: raise ValueError('Room expired or unknown')
    room=rooms[code]
    users=room['users']
    for k,u in list(users.items()):
        if now-u['time']>30: del users[k]
    if op in ('join','create'):
        if len(users)>=4: raise ValueError('Room full')
        key=secrets.token_urlsafe(18)
        slot=next(i for i in range(4) if i not in [v['slot'] for v in users.values()])
        users[key]={'time':now,'slot':slot,'pose':None}
    if key not in users: raise ValueError('Rejoin room')
    if op=='leave':
        del users[key]
        return {}
    me=users[key]
    if not isinstance(d.get('profile',{}),dict):raise ValueError('Bad profile')
    info=d.get('profile',{})
    me['info']={'level':max(1,min(99,int(info.get('level',1)))),'gear':int(info.get('gear',0))&255,'boat':bool(info.get('boat')),'bottles':int(info.get('bottles',0))&31}
    me['time']=room['time']=now
    reported=int(d.get('clean',0)) & 31
    p=d.get('pose')
    if p is not None:
        if not isinstance(p,list) or len(p)!=7 or not all(type(x) in (int,float) and math.isfinite(x) for x in p): raise ValueError('Bad pose')
        x,y,z,angle,stage,area,action=p
        if abs(x)>100 or abs(z)>100 or abs(y)>50 or area not in (0,1) or stage not in range(20): raise ValueError('Off map')
        if type(stage)!=int or type(action)!=int: raise ValueError('Bad stage')
        me['pose']=p
        if stage in (2,5,7,13,17) and area==1 and me.get('down',0)<=now:
            tx,tz,_=targets[stage]
            if math.hypot(x-tx,z-tz)<18:
                frame=room['frames'].get(stage)
                if not frame or frame[0]==key or frame[0] not in users or now-frame[1]>.85:
                    accepted=[]
                    rows=d.get('units')
                    for row in rows[:3] if isinstance(rows,list) else []:
                        if not isinstance(row,list) or len(row)!=13 or not all(type(v) in (int,float) and math.isfinite(v) and abs(v)<1000 for v in row):continue
                        slot,ux,uz,ang,phase,wait,kind,ax,az,radius,width,count,dur=row
                        if type(slot)!=int or type(phase)!=int or type(kind)!=int or slot not in range(3) or phase not in range(3) or kind not in range(5):continue
                        if math.hypot(ux-tx,uz-tz)>16 or math.hypot(ax-tx,az-tz)>22 or not 0<=radius<=6 or not 0<=width<=1.3 or not 0<dur<=2:continue
                        accepted.append(row)
                    if accepted:room['frames'][stage]=(key,now,accepted)
        totals=d.get('damage')
        if isinstance(totals,dict) and stage in (2,5,7,13,17) and area==1 and me.get('down',0)<=now:
            start=(2,5,7,13,17).index(stage)*3
            tx,tz,_=targets[stage]
            if math.hypot(x-tx,z-tz)<18:
                sent=me.setdefault('damage',{})
                for slot in range(start,start+3):
                    n=totals.get(str(slot),0)
                    if type(n) is not int or not 0<n<=100000: continue
                    delta=n-sent.get(slot,0)
                    budget=min(200,me.get('budget',200)+120*(now-me.get('sample',now)))
                    if delta>0 and delta<=budget:
                        me.update(budget=budget-delta,sample=now)
                        sent[slot]=n
                        room['damage'][slot]=room['damage'].get(slot,0)+delta
        if action==45 and stage in (2,5,7,13,17) and area==1 and me.get('down',0)<=now and now-me.get('ring',-12)>=11.8:
            tx,tz,_=targets[stage]
            if math.hypot(x-tx,z-tz)<17:
                me['ring']=now
                me['pulse']=[now,stage,x,z]
        if action==39:
            me['down']=now+6
        elif action==38:
            me['down']=0
        elif action in range(40,44) and me.get('down',0)<=now:
            for u in users.values():
                if u['slot']==action-40 and u.get('down',0)>now and u['pose'][5]==area and math.hypot(x-u['pose'][0],z-u['pose'][2])<2.6:
                    u.update(down=0,rescued=True)
        if stage in (2,5,13,17) and action==20+stage and area==1 and now-me.get('hit',-10)>.9:
            tx,tz,r=targets[stage]
            if math.hypot(x-tx,z-tz)<=r+.02 and me.get('down',0)<=now:
                me['hit']=now
                room['hits'][stage]=min(4,room['hits'].get(stage,0)+1)
        if action in targets and action==stage and area==1 and me.get('down',0)<=now:
            tx,tz,r=targets[action]
            if math.hypot(x-tx,z-tz)<=r+.02 and action not in room['events']:
                room['events'].append(action)
    room['clean'] |= reported
    frame=room['frames'].get(p[4]) if p and p[5] else None
    units=frame[2] if frame and frame[0]!=key and now-frame[1]<.65 else []
    pulses=[u['pulse'] for uid,u in users.items() if uid!=key and 'pulse' in u and now-u['pulse'][0]<.65]
    return dict(room=code,key=key,pulses=pulses,units=units,unitStage=p[4] if p else -1,profiles={u['slot']:u.get('info',{}) for u in users.values()},damage=room['damage'],clean=room['clean']|world,hits=room['hits'],
        down=[u['slot'] for u in users.values() if u.get('down',0)>now],rescued=me.pop('rescued',False),slot=me['slot'],events=room['events'],others=[
        [u['slot'],*u['pose']] for k,u in users.items() if k!=key and u['pose'] and now-u['time']<7])

class Default(WorkerEntrypoint):
    async def fetch(self,request):
        if request.method!='POST' or request.headers.get("Origin")!="https://lofi-yeti-river.vercel.app":
            return Response("Forbidden",status=403)
        return await self.env.RIVER.getByName("village").fetch(request)

class River(DurableObject):
    async def fetch(self,request):
        global world
        sql=self.ctx.storage.sql
        try:
            text=await request.text()
            if len(text)>1600:raise ValueError()
            d=json.loads(text)
            if not isinstance(d,dict):raise ValueError()
            if request.url.split('?')[0].endswith('/river-work'):
                res=self.work(d,sql)
            else:
                if not hasattr(self,'loaded'):
                    sql.exec("CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY,mask INTEGER)")
                    world=sql.exec("SELECT coalesce(max(mask),0) as mask FROM state").one().mask
                    self.loaded=True
                res=exchange(d)
                if res and res['clean']!=world:
                    world=res['clean']
                    sql.exec("INSERT OR REPLACE INTO state VALUES(1,?)",world)
        except (TypeError,ValueError,OverflowError,KeyError) as e:
            res={'error':str(e)[:60] or 'Invalid message'}
        return Response(json.dumps(res),headers={'Content-Type':'application/json','Cache-Control':'no-store'})
    def work(self,d,sql):
        import re
        now=int(time.time())
        h,w=now//3600,(now+259200)//604800
        uid=d.get('uid','')
        if not re.fullmatch('[a-f0-9]{32}',uid) or d['week']!=w or d['hour']!=h:raise ValueError()
        help,damage=d['help'],d['damage']
        if any(type(x)!=int or not 0<=x<=1000000 for x in (help,damage)):raise ValueError()
        sql.exec('CREATE TABLE IF NOT EXISTS work(uid TEXT PRIMARY KEY,week INTEGER,help INTEGER,hour INTEGER,damage INTEGER,stamp INTEGER)')
        sql.exec('DELETE FROM work WHERE week<?',w)
        old=sql.exec('SELECT coalesce(max(help),0) as count_,coalesce(max(case when hour=? then damage else 0 end),0) as prev,coalesce(max(stamp),?) as ts FROM work WHERE uid=?',h,now,uid).one()
        hits=min(1800,max(old.prev,min(damage,old.prev+250+max(0,now-old.ts)*120))) if now%3600<900 else 0
        sql.exec('INSERT OR REPLACE INTO work VALUES(?,?,?,?,?,?)',uid,w,max(old.count_,min(30,help)),h,hits,now)
        t=sql.exec('SELECT sum(help) as total,sum(case when hour=? then damage else 0 end) as loss FROM work',h).one()
        return dict(hour=h,hp=max(0,1800-t.loss),clean=t.total)

