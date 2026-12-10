"""BriefReady's single-instance HTTP API and static site."""
import argparse
import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import threading
import time
from collections import deque
from contextlib import closing
from http.cookies import SimpleCookie, CookieError
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PAGES = {'/', '/dashboard', '/request', '/review', '/brief', '/login', '/signup'}
ASSETS = {'/styles.css', '/workspace.css', '/app.mjs', '/workspace.mjs', '/rules.mjs', '/city-courier.webp'}
SESSION_TTL = 7 * 86400
PASSWORD_ROUNDS = 600_000
AUTH_LIMIT = 30
AUTH_WINDOW = 60
MAX_BODY = 1_000_000
auth_attempts = deque()
auth_lock = threading.Lock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    salt TEXT NOT NULL, password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS briefs (
    id TEXT NOT NULL, user_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL,
    data TEXT NOT NULL, updated INTEGER NOT NULL, revision INTEGER NOT NULL,
    PRIMARY KEY (user_id, id)
);
"""


def password_hash(password, salt):
    return hashlib.pbkdf2_hmac('sha256', password.encode(), bytes.fromhex(salt), PASSWORD_ROUNDS).hex()


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


class ApiError(Exception):
    def __init__(self, status, message):
        self.status = status
        self.message = message


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.dispatch('GET')

    def do_POST(self):
        self.dispatch('POST')

    def do_PUT(self):
        self.dispatch('PUT')

    def do_DELETE(self):
        self.dispatch('DELETE')

    def response(self, status, content, content_type, cookie=None):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'same-origin')
        self.send_header(
            'Content-Security-Policy',
            "default-src 'self'; style-src 'self' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; "
            "base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
        )
        if cookie:
            self.send_header('Set-Cookie', cookie)
        self.end_headers()
        self.wfile.write(content)

    def json_response(self, status, value, cookie=None):
        self.response(status, json.dumps(value).encode(), 'application/json; charset=utf-8', cookie)

    def dispatch(self, method):
        path = urlsplit(self.path).path.rstrip('/') or '/'
        try:
            if path.startswith('/api/'):
                with closing(sqlite3.connect(self.server.database)) as db, db:
                    db.row_factory = sqlite3.Row
                    db.execute('PRAGMA foreign_keys=ON')
                    value, cookie = self.api(db, method, path)
                self.json_response(200, value, cookie)
            elif method == 'GET' and path in PAGES | ASSETS:
                file = ROOT / ('index.html' if path in PAGES else path[1:])
                content_type = 'text/javascript' if file.suffix == '.mjs' else mimetypes.guess_type(file)[0]
                self.response(200, file.read_bytes(), content_type if content_type.startswith('image/') else content_type + '; charset=utf-8')
            else:
                raise ApiError(404, 'Page not found.')
        except ApiError as error:
            self.json_response(error.status, {'error': error.message})
        except sqlite3.Error:
            self.json_response(503, {'error': 'Storage is temporarily unavailable.'})

    def body(self):
        if self.headers.get('Sec-Fetch-Site') == 'cross-site' or self.headers.get_content_type() != 'application/json':
            raise ApiError(415, 'Use a same-site JSON request.')
        length = self.headers.get('Content-Length', '')
        if not length.isdecimal() or not 0 < int(length) <= MAX_BODY:
            raise ApiError(413, 'Request is empty or too large.')
        try:
            value = json.loads(self.rfile.read(int(length)))
        except (ValueError, UnicodeError):
            raise ApiError(400, 'Invalid JSON.') from None
        if not isinstance(value, dict):
            raise ApiError(400, 'Expected a JSON object.')
        return value

    def session(self):
        try:
            cookie = SimpleCookie(self.headers.get('Cookie', '')).get('briefready')
        except CookieError:
            return ''
        return digest(cookie.value) if cookie else ''

    def cookie(self, token, max_age):
        secure = '; Secure' if self.server.secure_cookie or self.headers.get('X-Forwarded-Proto') == 'https' else ''
        return f'briefready={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age}{secure}'

    def api(self, db, method, path):
        body = self.body() if method != 'GET' else {}
        session = self.session()
        if method == 'POST' and path in {'/api/signup', '/api/login'}:
            return self.authenticate(db, path, body, session)

        user = db.execute(
            'SELECT users.id, email, name FROM sessions JOIN users ON users.id = user_id '
            'WHERE token_hash = ? AND expires > ?', (session, int(time.time()))
        ).fetchone()
        if method == 'GET' and path == '/api/session':
            return {'user': dict(user) if user else None}, None
        if method == 'POST' and path == '/api/logout':
            db.execute('DELETE FROM sessions WHERE token_hash = ?', (session,))
            return {'user': None}, self.cookie('', 0)
        if user is None:
            raise ApiError(401, 'Sign in to access saved briefs.')
        if path == '/api/briefs' and method == 'GET':
            rows = db.execute(
                'SELECT id, title, updated, revision FROM briefs WHERE user_id = ? ORDER BY updated DESC, rowid DESC',
                (user['id'],)
            )
            return {'briefs': [dict(row) for row in rows]}, None
        match = re.fullmatch(r'/api/briefs/([0-9a-f-]{36})', path)
        if not match:
            raise ApiError(404, 'Page not found.')
        return self.brief(db, method, user['id'], match[1], body), None

    def authenticate(self, db, path, body, session):
        now = int(time.time())
        with auth_lock:
            while auth_attempts and auth_attempts[0] <= now - AUTH_WINDOW:
                auth_attempts.popleft()
            if len(auth_attempts) >= AUTH_LIMIT:
                raise ApiError(429, 'Too many sign-in attempts. Try again in a minute.')
            auth_attempts.append(now)
        email = body.get('email')
        password = body.get('password')
        if not isinstance(email, str) or not isinstance(password, str):
            raise ApiError(400, 'Enter an email and password.')
        email = email.strip().lower()
        if len(email) > 254 or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', email) or not 8 <= len(password) <= 128:
            raise ApiError(400, 'Enter a valid email and a password of 8–128 characters.')
        if path == '/api/signup':
            name = body.get('name')
            if not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
                raise ApiError(400, 'Enter your name.')
            name = name.strip()
            salt = secrets.token_hex(16)
            try:
                uid = db.execute(
                    'INSERT INTO users (email,name,salt,password_hash) VALUES (?,?,?,?)',
                    (email, name, salt, password_hash(password, salt))
                ).lastrowid
            except sqlite3.IntegrityError:
                raise ApiError(409, 'An account already exists for this email.') from None
        else:
            row = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
            candidate = password_hash(password, row['salt'] if row else '0' * 32)
            if not row or not hmac.compare_digest(candidate, row['password_hash']):
                raise ApiError(401, 'Email or password is incorrect.')
            uid, name = row['id'], row['name']
        token = secrets.token_urlsafe(32)
        db.execute('DELETE FROM sessions WHERE token_hash = ? OR expires <= ?', (session, now))
        db.execute('INSERT INTO sessions VALUES (?,?,?)', (digest(token), uid, now + SESSION_TTL))
        return {'user': {'id': uid, 'email': email, 'name': name}}, self.cookie(token, SESSION_TTL)

    def brief(self, db, method, uid, brief_id, body):
        key = (uid, brief_id)
        if method == 'GET':
            row = db.execute(
                'SELECT id,title,data,revision FROM briefs WHERE user_id=? AND id=?', key
            ).fetchone()
            if not row:
                raise ApiError(404, 'Brief not found.')
            return {**dict(row), 'data': json.loads(row['data'])}
        revision = body.get('revision')
        if type(revision) is not int or not 0 <= revision < 2**53:
            raise ApiError(400, 'Invalid brief revision.')
        if method == 'DELETE':
            changed = db.execute('DELETE FROM briefs WHERE user_id=? AND id=? AND revision=?', (*key, revision))
        elif method == 'PUT':
            title = body.get('title')
            data = body.get('data')
            if not isinstance(title, str) or not 1 <= len(title.strip()) <= 100 or not isinstance(data, dict):
                raise ApiError(400, 'A brief needs a title and workspace data.')
            if not isinstance(data.get('source'), str) or not 1 <= len(data['source']) <= 12000:
                raise ApiError(400, 'A brief needs an original client request.')
            values = (title.strip(), json.dumps(data), time.time_ns() // 1_000_000)
            if revision == 0:
                changed = db.execute(
                    'INSERT INTO briefs (user_id,id,title,data,updated,revision) VALUES (?,?,?,?,?,1) '
                    'ON CONFLICT (user_id,id) DO NOTHING', (*key, *values)
                )
            else:
                changed = db.execute(
                    'UPDATE briefs SET title=?, data=?, updated=?, revision=revision+1 '
                    'WHERE user_id=? AND id=? AND revision=?', (*values, *key, revision)
                )
        else:
            raise ApiError(405, 'Method not allowed.')
        if changed.rowcount != 1:
            raise ApiError(409, 'This brief changed elsewhere. Reopen it from the dashboard.')
        return {'id': brief_id, 'revision': revision + 1}

    def log_message(self, *_args):
        # Avoid logging email addresses, message content, and per-user brief URLs.
        pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--host', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=3000)
    parser.add_argument('--database', type=Path, default=ROOT / '.briefready.sqlite3')
    parser.add_argument('--secure-cookie', action='store_true')
    args = parser.parse_args()
    os.umask(0o077)
    with closing(sqlite3.connect(args.database)) as db:
        db.execute('PRAGMA journal_mode=WAL')
        db.executescript(SCHEMA)
    with ThreadingHTTPServer((args.host, args.port), Handler) as server:
        server.database = args.database
        server.secure_cookie = args.secure_cookie
        print(f'BriefReady listening on {args.host}:{args.port}', flush=True)
        server.serve_forever()
