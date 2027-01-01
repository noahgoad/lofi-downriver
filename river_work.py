"""Community progress for one game server. This ledger never grants wallet assets."""
from contextlib import closing
from pathlib import Path
import json, os, re, sqlite3, time

DB = Path(os.environ.get('LOFI_WORK_DB', Path.home()/'.lofi-river'/'cleanup.sqlite'))

def status(payload, stamp):
    hour, week = stamp//3600, (stamp+259200)//604800
    uid = payload.get('uid')
    if not isinstance(uid,str) or not re.fullmatch('[0-9a-f]{32}', uid):
        raise ValueError('Invalid profile')
    if payload.get('hour') != hour or payload.get('week') != week:
        raise ValueError('Clock mismatch')
    help_count, damage = payload.get('help'), payload.get('damage')
    if any(type(n) is not int or not 0 <= n <= 1000000 for n in (help_count,damage)):
        raise ValueError('Invalid counters')
    DB.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(DB,timeout=4)) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS river(uid TEXT PRIMARY KEY, week INTEGER, help INTEGER, hour INTEGER, damage INTEGER, stamp INTEGER)')
        db.execute('BEGIN IMMEDIATE')
        db.execute('DELETE FROM river WHERE week < ?', (week,))
        old = db.execute('SELECT help,hour,damage,stamp FROM river WHERE uid=?',(uid,)).fetchone()
        previous = old[2] if old and old[1]==hour else 0
        elapsed = max(0,stamp-old[3]) if old else 0
        hits = min(1800,max(previous, min(damage,previous+250+elapsed*120))) if stamp%3600<900 else 0
        db.execute('INSERT OR REPLACE INTO river VALUES (?,?,?,?,?,?)',
                   (uid,week,max(old[0] if old else 0,min(30,help_count)),hour,hits,stamp))
        total,loss=db.execute('SELECT SUM(help),SUM(CASE WHEN hour=? THEN damage ELSE 0 END) FROM river',(hour,)).fetchone()
        return dict(hour=hour,hp=max(0,1800-loss),clean=total)

def handle(handler):
    try:
        n=int(handler.headers.get('Content-Length',0))
        if not 0<n<600:raise ValueError()
        payload=json.loads(handler.rfile.read(n))
        if not isinstance(payload,dict):raise ValueError()
        body=json.dumps(status(payload,int(time.time()))).encode()
        handler.send_response(200)
    except (ValueError,TypeError,OSError,sqlite3.Error):
        body=b'{}'
        handler.send_response(400)
    handler.send_header('Content-Type','application/json')
    handler.send_header('Content-Length',str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)
