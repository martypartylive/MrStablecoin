"""A small Flask app behind MrStableCoin 2: a free page, one paid API path, one admin path and one paid extra.
   pip install flask pynacl
   MRS_ADMIN_WALLET=<your Solana wallet> python3 example/app.py      then open http://localhost:5080"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kit"))
from flask import Flask, jsonify
from mrstablecoin import MrStableCoin, extra_guard

app = Flask(__name__)
mrs = MrStableCoin("Example App", data=os.environ.get("MRS_DATA", "data/mrstablecoin.db"), admin=os.environ.get("MRS_ADMIN_WALLET", ""),
                   price=5.0, days=30, networks=("sol", "sui", "eth", "arb", "hyper"))
# What can be sold as a paid extra. The owner sets the price and length in Admin > Paid extras and ties it here.
mrs.extra_points = {"report": {"name": "Download the report", "paths": ["/api/report"], "sel": ["#report"]}}

PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Example App</title><style>
:root{--mrs-accent:#2f6df6;--mrs-accent-ink:#fff;--mrs-bg:#0f1115;--mrs-card:#171a21;--mrs-ink:#e8eaf0;--mrs-mute:#9aa3b2;--mrs-line:#2a2f3a}
body{margin:0;background:var(--mrs-bg);color:var(--mrs-ink);font:15px/1.5 system-ui,sans-serif}
header{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;border-bottom:1px solid var(--mrs-line)}
main{max-width:760px;margin:0 auto;padding:18px}button{font:inherit}
</style></head><body>
<header><b>Example App</b><div data-mrs="connect"></div></header>
<main>
  <div data-mrs="gate" data-title="Example App" data-text="Live numbers for subscribers."></div>
  <div data-mrs-show="paid"><h2>Live numbers</h2><pre id="live">Loading...</pre>
    <button id="report" type="button">Download the report</button></div>
  <div data-mrs="admin"></div>
</main>
<script>
document.addEventListener('mrs:change', function (e) {
  var out = document.getElementById('live');
  if (!e.detail.active) { out.textContent = ''; return }
  fetch('/api/live', {credentials: 'same-origin'}).then(function (r) { return r.json() }).then(function (j) { out.textContent = JSON.stringify(j) });
});
document.getElementById('report').addEventListener('click', function () {
  fetch('/api/report', {credentials: 'same-origin'}).then(function (r) { return r.json() }).then(function (j) { alert(j.report || j.error) });
});
</script>
<script src="/mrs/mrs.js"></script>
</body></html>"""


@app.get("/")
def page():
    return PAGE


@app.get("/api/live")
def live():
    return jsonify(price=101.5, note="Only subscribers see this.")


@app.get("/api/report")
def report():
    return jsonify(report="Only buyers of the extra see this.")


@app.get("/api/settings")
def settings():
    return jsonify(ok=True)


app.wsgi_app = extra_guard(mrs, mrs.wrap(app.wsgi_app, paid=["/api/live"], admin=["/api/settings"]))

if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5080)))
