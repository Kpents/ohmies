import sqlite3
import threading
import uuid
from pathlib import Path


class Store:
    def __init__(self, directory):
        Path(directory).mkdir(parents=True,exist_ok=True)
        self.db = sqlite3.connect(str(Path(directory)/'ohmies.sqlite'),check_same_thread=False)
        self.lock = threading.Lock()
        self.db.executescript('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS quotas(key TEXT PRIMARY KEY,count INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY,type TEXT NOT NULL,text TEXT NOT NULL,course TEXT,created_at INTEGER NOT NULL);')

    def consume(self, key, limit):
        with self.lock, self.db:
            return self.db.execute('INSERT INTO quotas(key,count) VALUES(?,1) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count < ? RETURNING count',(key,limit)).fetchone() is not None

    def feedback(self, kind, text, course, at):
        record = str(uuid.uuid4())
        with self.lock, self.db:
            self.db.execute('INSERT INTO feedback VALUES(?,?,?,?,?)',(record,kind,text,course,at))
        return record

    def close(self):
        self.db.close()
