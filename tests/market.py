import unittest,tempfile,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import river_exchange as m
class Market(unittest.TestCase):
 def test_exchange(self):
  with tempfile.TemporaryDirectory() as d:
   m.DB=Path(d)/"test.db"
   def act(u=None,op="state",id=1,price=9):
    return m.exchange(dict(token=u,op=op,id=id,price=price))
   a,b,c=[act()["token"] for _ in range(3)]
   act(a,"list")
   for args in [(a,"buy"),(b,"cancel"),(c,"buy",1,2),(a,"list",1,-1),(b,"use")]:
    self.assertRaises(ValueError,act,*args)
   def buy(u):
    try: return act(u,"buy")["balance"]
    except ValueError: return None
   with ThreadPoolExecutor(2) as pool:
    self.assertCountEqual(pool.map(buy,[b,c]),[91,None])
   self.assertEqual(act(a)["balance"],109)
   self.assertEqual(sum(act(t)["balance"] for t in (a,b,c)),300)
   buyer=next(t for t in (b,c) if act(t)["balance"]==91)
   act(buyer,"use")
   self.assertRaises(ValueError,act,buyer,"use")
   act(a,"list",2)
   act(a,"cancel",2)
   self.assertRaises(ValueError,act,c,"buy",2)
   def bid(u,op):
    return m.exchange(dict(token=u,op=op,price=10,kind=1,id=1))
   self.assertEqual(bid(b,"order")["orders"][0]["price"],10)
   self.assertRaises(ValueError,bid,b,"fill")
   self.assertRaises(ValueError,bid,c,"refund")
   self.assertEqual(bid(a,"fill")["balance"],119)
   self.assertRaises(ValueError,bid,c,"fill")
   bid(c,"order")
   m.exchange(dict(token=c,op="refund",price=10,kind=1,id=2))
   self.assertEqual(sum(act(t)["balance"] for t in (a,b,c)),300)
   n=len(act(a)["goods"])
   for i in range(2):
    self.assertEqual(len(m.exchange(dict(token=a,op="state",step=18))["goods"]),n+3)
   deposit=dict(op='deposit',token=a,id='workshop-00001',kind=14)
   one=m.exchange(deposit)
   self.assertEqual(len(one['goods']),n+4)
   self.assertEqual(m.exchange(deposit)['goods'],one['goods'])
   self.assertRaises(ValueError,m.exchange,dict(deposit,token=b))
   lot=max(one['goods'],key=lambda g:g['id'])
   self.assertEqual(lot['kind'],14)
   act(a,'list',lot['id'],7)
   act(b,'buy',lot['id'],7)
   act(b,'use',lot['id'],7)
   self.assertRaises(ValueError,act,b,'use',lot['id'],7)
if __name__=="__main__":unittest.main()
