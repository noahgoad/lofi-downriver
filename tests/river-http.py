import json,sys,os,threading,tempfile,urllib.request
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
with tempfile.TemporaryDirectory() as tmp:
 os.environ['LOFI_WORLD']=str(Path(tmp)/'world')
 import server,river_party as r
 class Test(server.LofiHandler):
  def log_message(self,*a):pass
 with server.http.server.ThreadingHTTPServer(('127.0.0.1',0),Test) as service:
  threading.Thread(target=service.serve_forever,daemon=True).start()
  host='http://127.0.0.1:'+str(service.server_port)
  def post(op='sync',client=None,**opts):
   payload={'op':op,**opts}
   if client:payload.update(room=client['room'],key=client['key'])
   req=urllib.request.Request(host+'/river',json.dumps(payload).encode(),{'Origin':host})
   return json.load(urllib.request.urlopen(req,timeout=4))
  pose=[-31,0,-22,0,2,1,-1]
  unit=[0,-31,-22,1,1,.7,0,-31,-22,5.8,1.25,1,1.13]
  a=post('village',pose=pose,units=[unit],clean=1)
  b,c,d=[post('village',pose=pose,profile=dict(level=4,gear=5,bottles=9,boat=True)) for i in range(3)]
  assert d['units']==[unit] and len(d['others'])==3
  assert post('join',room=a['room'])['error']=='Room full'
  assert post(client=a,pose=pose)['profiles']['1']['boat']
  assert post(client=b,pose=pose,damage={'0':9999})['damage']=={}
  assert post(client=c,pose=pose,damage={'0':15})['damage']=={'0':15}
  r.rooms[a['room']]['users'][b['key']]['time']-=31
  assert post(client=b,pose=pose)['error']=='Rejoin room'
  assert post('join',room=a['room'],pose=pose)['damage']=={'0':15}
  assert post(client=a,pose=pose)['units']==[]
  assert post(client=d,pose=[3,0,-10,0,5,1,-1])['units']==[]
  post('leave',client=a)
  assert post(client=c,pose=pose,units=[unit])['units']==[]
  assert post(client=d,pose=pose)['units']==[unit]
  service.shutdown()
  r.rooms.clear()
  assert r.read_world()==1
  print('4 clients, village, late join, profile, frame, rate cap, reconnect and disk read passed')
