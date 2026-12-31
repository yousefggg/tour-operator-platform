"""Run against an isolated Compose installation."""
import json
import os
import subprocess
import time
import uuid
from datetime import date, timedelta
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

base = "http://127.0.0.1:3000/api/v1"

def call(path, body=None, token=None, key=None, expected=200, method=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if key:
        headers["Idempotency-Key"] = key
    req = Request(base + path, json.dumps(body).encode() if body is not None else None, headers, method=method)
    try:
        with urlopen(req, timeout=12) as res:
            assert res.status == expected, path
            content = res.read()
            return json.loads(content) if content else None
    except HTTPError as exc:
        if exc.code != expected:
            raise

last_error = None
for _ in range(60):
    try:
        assert call("/tours")
        call("/auth/login", {"email":"missing@example.test","password":"guest"},expected=401)
        call("/bookings",token="invalid",expected=401)
        call("/chat/admin/conversations",token="invalid",expected=401)
        break
    except (URLError, TimeoutError, ConnectionError) as error:
        last_error = error
        time.sleep(3)
else:
    raise RuntimeError("Services did not start") from last_error

account = dict(email=f"{uuid.uuid4()}@example.test", login="guest", password=str(uuid.uuid4()), role="admin")
call("/auth/register",account)
session = call("/auth/login",account)
assert session["role"] == "user"
user = call("/auth/refresh",{"refresh":session["refresh"]})["token"]
call("/auth/me",token=session["token"],expected=401)
call("/bookings?all=true",token=user,expected=403)
admin = call("/auth/login",dict(email=os.environ["ADMIN_EMAIL"],password=os.environ["ADMIN_PASSWORD"]))["token"]
tour = call("/admin/tours",dict(title="Smoke",country="Test",location="Summit",season="Winter",price=1800,capacity=2),admin)
booking = dict(tour_id=tour["id"],booking_date=str(date.today()+timedelta(days=5)),people_count=2,phone_number="000",payment_method="cash")
key = str(uuid.uuid4())
order = call("/bookings",booking,user,key)
assert order["total_price"] == 3600 and order["status"] == "pending"
assert call("/bookings",booking,user,key)["id"] == order["id"]
call("/bookings",booking,user,expected=409)
path = "/bookings/"+order["id"]
call(path+"/approve",{},user,expected=403)
assert call(path+"/approve",{},admin)["status"] == "approved"
assert call(path+"/cancel",{},user)["status"] == "cancelled"
again = call("/bookings",booking,user)
assert call("/bookings/"+again["id"]+"/reject",{},admin)["status"] == "rejected"
call("/tours/"+tour["id"],token=admin,method="DELETE")
call("/tours/"+tour["id"],expected=404)
print("Account, permissions, inventory, retries and booking transitions passed")

subprocess.run(["node","-e",r"""
const socket = new WebSocket('ws://127.0.0.1:3000/api/v1/chat/ws');
socket.onopen = () => socket.send(JSON.stringify({token:process.env.CHAT_SESSION}));
socket.onerror = () => process.exit(1);
socket.onclose = () => process.exit(1);
socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (Array.isArray(message)) socket.send(JSON.stringify({text:'hello'}));
    else process.exit(message.Text==='hello' && message.SenderRole==='user' ? 0 : 1);
};
"""], check=True, timeout=20, env={**os.environ,"CHAT_SESSION":user})
rooms = call("/chat/admin/conversations",token=admin)
assert any(call("/chat/admin/conversations/"+r["ID"],token=admin)[-1]["Text"]=="hello" for r in rooms if r["Login"]=="guest")
for _ in range(30):
    with urlopen("http://127.0.0.1:8025/api/v1/messages",timeout=4) as inbox:
        if json.load(inbox)["total"] >= 5:
            break
    time.sleep(2)
else:
    raise RuntimeError("Missing Kafka or SMTP deliveries")
print("WebSocket, support history and notifications passed")
