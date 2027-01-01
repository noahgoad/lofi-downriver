"""Local sandbox only. Separate ledger, never converts to blockchain items."""
import secrets, sqlite3, os, time
from pathlib import Path
from contextlib import closing
import json
from urllib.parse import urlsplit
DB=Path(os.environ.get("RIVER_DEMO_DB",Path.home()/".lofi-river"/"market-demo.sqlite"))
def exchange(d):
    DB.parent.mkdir(parents=True,exist_ok=True)
    with closing(sqlite3.connect(DB,timeout=5)) as c, c:
        c.row_factory=sqlite3.Row
        c.executescript("""
        create table if not exists players(id integer primary key,token text unique,amount integer default 100);
        create table if not exists goods(id integer primary key,owner integer,kind integer,qty integer,price integer default 0,used integer default 0);
        create table if not exists bids(id integer primary key autoincrement,owner integer,kind integer,price integer);
        create table if not exists deposits(ref text primary key,owner integer,kind integer);
        create table if not exists rewards(owner integer,step integer,primary key(owner,step));
        create table if not exists trades(id integer primary key,seller integer,buyer integer,kind integer,qty integer,total integer);
        """)
        c.execute("begin immediate")
        token=d.get("token")
        if not token and d["op"]=="state":
            token=secrets.token_hex(24)
            uid=c.execute("insert into players(token) values(?)",(token,)).lastrowid
            c.executemany("insert into goods(owner,kind,qty) values(?,?,1)",[(uid,k) for k in range(18)])
        user=c.execute("select * from players where token=?",(token,)).fetchone()
        if not user:raise ValueError("Unknown demo session")
        uid=user["id"]
        op=d["op"]
        def need(cond,msg):
            if not cond:raise ValueError(msg)
        if op=="state":
            # Offline progress is accepted only on this isolated TEST ledger.
            step=d.get("step",0)
            need(type(step)==int and 0<=step<=100,"Invalid progress")
            for level,kind in [(7,0),(14,1),(18,2)]:
                if step>=level and c.execute("insert or ignore into rewards values(?,?)",(uid,level)).rowcount:
                    c.execute("insert into goods(owner,kind,qty) values(?,?,1)",(uid,kind))
        elif op=="deposit":
            ref,kind=d.get("id"),d.get("kind")
            need(type(kind)==int and kind in (4,12,13,14) and isinstance(ref,str) and 6<len(ref)<70,"Invalid material")
            old=c.execute("select owner,kind from deposits where ref=?",(ref,)).fetchone()
            if old:need(tuple(old)==(uid,kind),"Transfer already used")
            else:
                c.execute("insert into deposits values(?,?,?)",(ref,uid,kind))
                c.execute("insert into goods(owner,kind,qty) values(?,?,1)",(uid,kind))
        elif op=="order":
            kind,p=d.get("kind"),d.get("price")
            need(type(kind)==int and 0<=kind<18 and type(p)==int and 0<p<=user["amount"] and p<=100000,"Check item and balance")
            c.execute("update players set amount=amount-? where id=?",(p,uid))
            c.execute("insert into bids(owner,kind,price) values(?,?,?)",(uid,kind,p))
        elif op in ("refund","fill"):
            bid=c.execute("select * from bids where id=?",(d.get("id"),)).fetchone()
            need(bid and bid["price"]==d.get("price") and bid["kind"]==d.get("kind"),"Order changed")
            buyer=bid["owner"]
            if op=="refund":
                need(uid==buyer,"Only buyer can cancel")
            else:
                need(uid!=buyer,"Cannot fill your order")
                lot=c.execute("select id from goods where owner=? and kind=? and price=0 and used=0 and qty=1 order by id limit 1",(uid,bid["kind"])).fetchone()
                need(lot,"Single item required")
                c.execute("update goods set owner=?,used=1 where id=?",(buyer,lot["id"]))
                c.execute("insert into trades(seller,buyer,kind,qty,total) values(?,?,?,1,?)",(uid,buyer,bid["kind"],bid["price"]))
            c.execute("delete from bids where id=?",(bid["id"],))
            c.execute("update players set amount=amount+? where id=?",(bid["price"],uid))
        else:
            row=c.execute("select * from goods where id=?",(d.get("id"),)).fetchone()
            need(row,"Item unavailable")
            mine=row["owner"]==uid
            p=row["price"]
            if op=="list":
                price=d.get("price")
                need(type(price)==int and 0<price<=100000 and mine and not p and not row["used"],"Check price and stock")
                c.execute("update goods set price=? where id=?",(price,row["id"]))
            elif op=="cancel":
                need(mine and p,"Only the seller can cancel")
                c.execute("update goods set price=0 where id=?",(row["id"],))
            elif op=="buy":
                need(not mine and p and d.get("price")==p,"Listing changed")
                need(user["amount"]>=p,"Insufficient TEST")
                c.execute("update players set amount=amount-? where id=?",(p,uid))
                c.execute("update players set amount=amount+? where id=?",(p,row["owner"]))
                c.execute("update goods set owner=?,price=0,used=1 where id=?",(uid,row["id"]))
                c.execute("insert into trades(seller,buyer,kind,qty,total) values(?,?,?,?,?)",(row["owner"],uid,row["kind"],row["qty"],p))
            elif op=="use":
                need(mine and not p and row["used"],"Purchase required")
                c.execute("delete from goods where id=?",(row["id"],))
            else:raise ValueError("Unknown action")
        return dict(token=token,user=uid,balance=c.execute("select amount from players where id=?",(uid,)).fetchone()[0],
           orders=[dict(r,qty=1) for r in c.execute("select * from bids order by price desc,id")],
           goods=[dict(r) for r in c.execute("select * from goods where owner=? or price>0 order by price,id",(uid,))],
           trades=[dict(r) for r in c.execute("select * from trades where seller=? or buyer=? order by id desc limit 20",(uid,uid))])
def handle(h):
    if h.client_address[0] not in ("::1","127.0.0.1") or h.headers.get('Origin')!='http://'+h.headers.get('Host',''):
        h.send_error(403);return
    try:
        length=int(h.headers.get('Content-Length',0))
        if not 0<length<2048:raise ValueError()
        data=json.loads(h.rfile.read(length))
        if not isinstance(data,dict):raise ValueError()
        result=exchange(data)
    except (TypeError,KeyError,ValueError,sqlite3.Error,OverflowError) as ex:
        result={"error":str(ex) if type(ex)==ValueError and str(ex) else "Request failed"}
    body=json.dumps(result).encode()
    h.send_response(200);h.send_header("Content-Type","application/json");h.send_header("Cache-Control","no-store")
    h.send_header("Content-Length",str(len(body)));h.end_headers();h.wfile.write(body)
