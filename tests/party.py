import sys, pathlib, unittest
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import river_party as r
class Parties(unittest.TestCase):
 def setUp(self):
  # Each scenario starts in a fresh room without the local player world mask.
  from unittest.mock import patch
  scope=patch.multiple(r,world=0,rooms={})
  scope.start()
  self.addCleanup(scope.stop)

 def test_rescue(self):
  host=r.exchange(dict(op='create'))
  guest=r.exchange(dict(op='join',room=host['room']))
  def act(who,n,x=-30):
   return r.exchange(dict(op='sync',room=host['room'],key=who['key'],pose=[x,0,-21,0,2,1,n],clean=5))
  self.assertEqual(act(host,22)['hits'],{2:1})
  self.assertEqual(act(guest,22,0)['hits'],{2:1})
  self.assertEqual(act(guest,22)['hits'],{2:2})
  self.assertEqual(act(host,39)['down'],[0])
  self.assertEqual(act(guest,40,0)['down'],[0])
  self.assertEqual(act(guest,40)['down'],[])
  self.assertTrue(act(host,-1)['rescued'])
  self.assertFalse(act(host,-1)['rescued'])
  self.assertEqual(act(guest,-1)['clean'],5)
 def test_ring(self):
  a=r.exchange(dict(op='create'))
  b=r.exchange(dict(op='join',room=a['room']))
  def cast(who,action,x=-31):
   return r.exchange(dict(op='sync',room=a['room'],key=who['key'],pose=[x,0,-22,0,2,1,action]))['pulses']
  cast(a,45,0)
  self.assertFalse(cast(b,-1))
  self.assertFalse(cast(a,45))
  self.assertEqual(cast(b,-1)[0][1:],[2,-31,-22])
  cast(a,45,-30)
  self.assertEqual(cast(b,-1)[0][1:],[2,-31,-22])
 def test_machine(self):
  a=r.exchange(dict(op='create'))
  b=r.exchange(dict(op='join',room=a['room']))
  def fire(who,n,x=-31,step=2):
   return r.exchange(dict(op='sync',room=a['room'],key=who['key'],pose=[x,0,-22,0,step,1,-1],damage={'0':n}))['damage'].copy()
  self.assertEqual(fire(a,10),{0:10})
  self.assertEqual(fire(a,10),{0:10})
  self.assertEqual(fire(b,15,x=2),{0:10})
  self.assertEqual(fire(b,15,step=5),{0:10})
  self.assertEqual(fire(b,15),{0:25})
  self.assertEqual(fire(a,20),{0:35})
 def test_room(self):
  host=r.exchange(dict(op='create'))
  code=host['room']
  def join():return r.exchange(dict(op='join',room=code))
  def send(member,x=-30,z=-21,action=3,stage=3,area=1):
   return r.exchange(dict(op='sync',key=member['key'],room=code,pose=[x,0,z,0,stage,area,action]))
  self.assertEqual(send(host,x=18)['events'],[])
  self.assertEqual(send(host,area=0)['events'],[])
  self.assertEqual(send(host,stage=2)['events'],[])
  self.assertEqual(send(host)['events'],[3])
  self.assertEqual(send(host)['events'],[3])
  guest=join()
  self.assertEqual(guest['events'],[3])
  self.assertEqual(len(guest['others']),1)
  join();join()
  with self.assertRaisesRegex(ValueError,'Room full'):join()
  send(guest,34.5,36.6,16,16)
  self.assertEqual(send(host,30.6,33.2,15,15)['events'],[3,16,15])
  r.exchange(dict(op='leave',room=code,key=guest['key']))
  self.assertEqual(join()['slot'],guest['slot'])
  self.assertNotEqual(r.exchange(dict(op='create'))['room'],code)
if __name__=='__main__': unittest.main()
