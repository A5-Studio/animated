"""Assemble index.html from the shared carousel style + body.html + the extra CSS below.

Usage (from repo root): python3 deploy/build.py && NODE_PATH=$(npm root -g) node deploy/export.mjs
"""
from pathlib import Path

here = Path(__file__).parent
shared = (here.parent / "carousel-meta-tags" / "index.html").read_text()
style = shared[shared.index("<style>") + 7 : shared.index("</style>")]

extra = """
/* ---- shared extras (from git-vs-github) ---- */
.big-ic { margin: 26px auto 0; width: 200px; height: 200px; background: var(--bg2); border: 5px solid var(--ink); border-radius: 30px; display: grid; place-items: center; }
.big-ic svg { width: 130px; height: 130px; }
.fan-sub { font-size: 26px; font-weight: 600; color: var(--muted); margin-top: 6px; text-align: center; }
.neq { position: absolute; left: 50%; top: 210px; transform: translateX(-50%); width: 120px; height: 120px; border-radius: 50%; background: var(--acc); color: var(--white); border: 6px solid var(--ink); font-family: var(--head); font-size: 76px; line-height: 104px; text-align: center; z-index: 3; box-shadow: 0 14px 30px rgba(20,20,20,.2); }
.ic-tile { flex: none; width: 170px; height: 170px; background: var(--bg2); border: 5px solid var(--ink); border-radius: 26px; display: grid; place-items: center; }
.ic-tile svg { width: 100px; height: 100px; }
.tl { display: flex; flex-direction: column; gap: 52px; padding: 16px 0; }
.tl-row { display: flex; gap: 22px; align-items: center; font-size: 38px; font-weight: 600; }
.inline-tag { font-family: var(--head); font-size: 24px; background: var(--acc); color: var(--white); border-radius: 12px; padding: 6px 14px; margin-left: 4px; white-space: nowrap; }
.tl-row svg { width: 58px; height: 58px; flex: none; }
.cmd { display: flex; gap: 18px; align-items: baseline; background: var(--ink); color: var(--white); border-radius: 22px; padding: 22px 28px; }
.cmd .mono { font-size: 40px; color: var(--acc-l); font-weight: 700; }
.cmd b { font-family: var(--head); font-weight: 400; font-size: 40px; text-transform: uppercase; }
.flow { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.node { width: 270px; background: var(--white); border: var(--b) solid var(--ink); border-radius: 26px; box-shadow: 10px 10px 0 var(--ink); padding: 22px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.node svg { width: 120px; height: 120px; }
.node b { font-family: var(--head); font-weight: 400; font-size: 34px; text-transform: uppercase; }
.node span { font-size: 24px; color: var(--muted); font-weight: 600; }
.arrows { display: flex; flex-direction: column; gap: 30px; align-items: center; }
.arr { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.arr .mono { font-size: 30px; font-weight: 700; color: var(--acc); }
.arr em { font-style: normal; font-size: 22px; color: var(--muted); font-weight: 600; }
.sum { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.sum-col { background: var(--white); border: var(--b) solid var(--ink); border-radius: 26px; box-shadow: 10px 10px 0 var(--ink); padding: 30px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.sum-ic svg { width: 140px; height: 140px; margin: 16px 0; }
.sum-col b { font-family: var(--head); font-weight: 400; font-size: 40px; text-transform: uppercase; }
.sum-col span { font-size: 30px; font-weight: 600; }
.fact { background: var(--ink); color: var(--white); border-radius: 26px; padding: 34px 40px; font-family: var(--head); font-size: 46px; line-height: 1.2; text-transform: uppercase; }
.fact u { text-decoration: none; background: var(--acc); padding: 0 10px; border-radius: 8px; }
.need { display: flex; gap: 28px; align-items: center; background: var(--white); border: var(--b) solid var(--ink); border-radius: 26px; box-shadow: 10px 10px 0 var(--ink); padding: 24px 30px; }
.ic-tile.sm { width: 120px; height: 120px; border-radius: 22px; }
.ic-tile.sm svg { width: 76px; height: 76px; }
.need-t { font-family: var(--head); font-size: 40px; text-transform: uppercase; }
.need-t span { font-family: var(--body); font-weight: 700; text-transform: none; color: var(--acc); font-size: 34px; }
.need p { font-size: 28px; font-weight: 500; margin-top: 6px; }
.pill { display: flex; gap: 12px; align-items: center; background: var(--white); border: 5px solid var(--ink); border-radius: 999px; box-shadow: 6px 6px 0 var(--ink); padding: 14px 28px; font-family: var(--head); font-size: 32px; text-transform: uppercase; }
"""

html = f"""<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Apa Itu Deploy</title>
<style>{style}{extra}</style>
</head>
<body>
{(here / "body.html").read_text()}
</body>
</html>
"""
(here / "index.html").write_text(html)
print("wrote", here / "index.html")
