#!/usr/bin/env python3
"""Is the paywall really closed? Visits the running app as a stranger. No wallet and no payment involved.
   python check.py http://localhost:5080 --page / --paid /api/state --admin /api/settings"""
import argparse, json, sys, urllib.error, urllib.request

p = argparse.ArgumentParser()
p.add_argument("url")
for a in ("--page", "--paid", "--admin"):
    p.add_argument(a, nargs="*", default=[])
o = p.parse_args()
base, bad = o.url.rstrip("/"), 0


def ask(path, data=None, headers=None):
    r = urllib.request.Request(base + path, None if data is None else json.dumps(data).encode(), dict({"Content-Type": "application/json"}, **(headers or {})))
    try:
        with urllib.request.urlopen(r, timeout=15) as x:
            return x.status, x.read().decode("utf-8", "replace"), x.headers
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace"), e.headers
    except OSError as e:
        sys.exit("The app does not answer at %s (%s)" % (base, e))


def ok(v, t):
    global bad
    bad += not v
    print("PASS" if v else "FAIL", t)


code, text, _ = ask("/mrs/me")
me = json.loads(text) if code == 200 else {}
ok(me.get("connected") is False, "MrStableCoin %s is installed" % me.get("version", "?"))
ok(ask("/mrs/mrs.js")[0] == 200 and ask("/mrs/qrcode.js")[0] == 200, "browser files load")
ok(me.get("ready") is True, "an admin wallet is set")
print("     networks switched on:", ", ".join(me.get("networks") or ["sol"]))
for path in o.page or ["/"]:
    code, text, h = ask(path)
    ok(code == 200, "%s opens for everyone" % path)
    for need in ('data-mrs="connect"', 'data-mrs="gate"', 'data-mrs="admin"', "/mrs/mrs.js"):
        ok(need in text, "%s has %s" % (path, need))
    ok(h.get("X-Frame-Options") == "DENY", "%s can't be framed by another site" % path)
for path in o.paid:
    for q in (path, "/" + path, path + "/x"):
        ok(ask(q)[0] == 402, "%s is locked for strangers" % q)
    ok(ask(path, headers={"Cookie": "mrs_session=A.99999999999999.00"})[0] == 402, "%s refuses a made-up sign-in" % path)
for path in o.admin:
    ok(ask(path)[0] == 403 and ask(path, {})[0] == 403, "%s is closed to everyone but the admin" % path)
ok(ask("/mrs/admin/data", {}, {"Origin": base})[0] in (401, 403), "Admin data is closed")
ok(ask("/mrs/logout", {}, {"Origin": "https://evil.example"})[0] == 403, "requests from other sites are refused")
print("All good." if not bad else "%d problem(s)." % bad)
sys.exit(1 if bad else 0)
