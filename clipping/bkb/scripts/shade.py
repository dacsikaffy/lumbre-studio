#!/usr/bin/env python3
"""List / download files from the public BKB Shade collection (read-only, public link)."""
import json, sys, urllib.request, urllib.parse
API = "https://api.shade.inc"
COLL = "ed0b20bf-12d1-4366-932c-772e7caa8cbb"
DRIVE = "aa3a00bf-b9b2-46c4-ad2a-054149f18de3"
H = {"shade-collection-id": COLL, "content-type": "application/json", "referer": "https://app.shade.inc/"}

def req(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method, headers=H)
    with urllib.request.urlopen(r, timeout=60) as f:
        return json.load(f)

def files(path):
    out, page = [], 0
    while True:
        a = req("POST", "/search/files", {"path": path, "drive_id": DRIVE, "recursive": False, "query": "", "page": page, "limit": 50, "filters": []})
        out += a
        if len(a) < 50: return out
        page += 1

def folders(path):
    q = urllib.parse.urlencode({"path": path, "drive_id": DRIVE, "recursive": "false", "query": "", "page": 0, "limit": -1})
    return req("GET", "/search/folders?" + q)

def walk(path, depth=0):
    for f in files(path):
        yield f
    for d in folders(path):
        p = d if isinstance(d, str) else d.get("path")
        yield from walk(p, depth + 1)

def roots():
    return req("GET", f"/collections/{COLL}/directories")

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "ls"
    if cmd == "ls":
        allf = []
        for r in roots():
            for f in walk(r):
                allf.append(f)
        for f in req("POST", "/search", {"drive_id": DRIVE, "filters": [], "sort": "custom", "query": "", "collection_id": COLL, "page": 0, "limit": 50}):
            allf.append(f)
        json.dump(allf, open(sys.argv[2] if len(sys.argv) > 2 else "library.json", "w"))
        for f in allf:
            print(f"{f['id']}  {(f.get('size_bytes') or 0)/1e6:9.1f} MB  {f['path'].split(DRIVE,1)[1]}")
    elif cmd == "url":
        print(json.dumps(req("GET", f"/assets/{sys.argv[2]}/download?drive_id={DRIVE}"), indent=1))

def link(asset_id, origin="SOURCE"):
    return req("GET", f"/assets/{asset_id}/download?drive_id={DRIVE}&origin_type={origin}")

if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] == "get":
    # get <asset_id> <out_path> [SOURCE|PROXY]
    import shutil
    u = link(sys.argv[2], sys.argv[4] if len(sys.argv) > 4 else "SOURCE")
    with urllib.request.urlopen(u, timeout=600) as r, open(sys.argv[3], "wb") as f:
        shutil.copyfileobj(r, f, 1 << 20)
    print("saved", sys.argv[3])
elif __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] == "link":
    print(link(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "PROXY"))
