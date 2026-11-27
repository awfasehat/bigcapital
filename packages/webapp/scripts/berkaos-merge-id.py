"""Berkaos: merge translated chunks into src/lang/id/index.json (en key order) and
check that placeholders like {name} and HTML tags survive translation.
Usage: python3 -I scripts/berkaos-merge-id.py <chunk.json> [...]"""
import json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
en = json.loads((root / 'src/lang/en/index.json').read_text())
out_path = root / 'src/lang/id/index.json'
current = json.loads(out_path.read_text()) if out_path.exists() else {}
for chunk in sys.argv[1:]:
    current.update(json.loads(pathlib.Path(chunk).read_text()))
ph = lambda s: sorted(re.findall(r'\{[a-zA-Z_]+\}|<[^>]+>', s))
bad = [k for k, v in current.items()
       if k in en and isinstance(en[k], str) and ph(en[k]) != ph(v)]
unknown = [k for k in current if k not in en]
ordered = {k: current[k] for k in en if k in current}
out_path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + '\n')
print(f'{len(ordered)}/{len(en)} translated; placeholder mismatches: {bad}; unknown keys: {unknown}')
