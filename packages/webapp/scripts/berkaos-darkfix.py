"""Find (and optionally fix) light-mode values overridden by dark-mode values in the same CSS block.

Upstream Bigcapital v0.25.48 lost its `.bp4-dark &` wrappers, so blocks look like:
    color: #555;
    color: var(--color-light-gray4);   <- dark value now applies in light mode too
Fix: move the later (dark) declarations of a duplicated property into `.bp4-dark & { ... }`
inside the same block, so light mode keeps the first value and dark mode still works.

Also reports "lone" dark values (no light counterpart) for manual review.
Usage: python3 darkfix.py <src_dir> [--fix]
"""
import re
import sys
import glob

DARKISH = re.compile(
    r"rgba\(\s*255\s*,\s*255\s*,\s*255|var\(--color-light-gray\d\)|var\(--color-dark-gray\d\)"
    r"|\$dark-gray\d|\$light-gray\d|var\(--color-muted-text\)|#fff\b|#ffffff\b|\bwhite\b|transparent",
    re.I,
)
DECL = re.compile(r"^(\s*)([\w-]+)\s*:\s*([^;{}]+);\s*(//.*)?$")


def mask_interpolations(text: str) -> str:
    """Replace ${...} (balanced) with same-length spaces so braces inside don't confuse parsing."""
    out = list(text)
    i = 0
    while i < len(text):
        if text.startswith("${", i):
            depth = 0
            j = i + 1
            while j < len(text):
                if text[j] == "{":
                    depth += 1
                elif text[j] == "}":
                    depth -= 1
                    if depth == 0:
                        break
                j += 1
            for k in range(i, min(j + 1, len(text))):
                if out[k] != "\n":
                    out[k] = " "
            i = j + 1
        else:
            i += 1
    return "".join(out)


def css_regions(path: str, text: str):
    """Yield (start, end) of CSS text: whole file for scss/css, styled/css template literals for tsx."""
    if path.endswith((".scss", ".css")):
        yield 0, len(text)
        return
    for m in re.finditer(r"(styled(\.\w+|\([^)]*\))(\.attrs\([^`]*\))?|css|createGlobalStyle|keyframes)`", text):
        start = m.end()
        end = text.find("`", start)
        if end != -1:
            yield start, end


def analyse(path: str, text: str):
    """Return list of fixes: (insert_pos, indent, [(line_start, line_end, decl_text)]) and lone reports."""
    masked = mask_interpolations(text)
    fixes, lones = [], []
    for rs, re_ in css_regions(path, masked):
        region = masked[rs:re_]
        # stack of blocks: each {selector, decls: {prop: [(abs_line_start, abs_line_end, value, indent)]}, end}
        stack = [{"sel": "", "decls": {}, "dark": False}]
        pos = 0
        for line in region.split("\n"):
            abs_start = rs + pos
            abs_end = abs_start + len(line)
            stripped = line.strip()
            dm = DECL.match(line)
            if dm and "{" not in line and "}" not in line:
                prop, val = dm.group(2), dm.group(3).strip()
                stack[-1]["decls"].setdefault(prop, []).append((abs_start, abs_end, val, dm.group(1)))
            else:
                for ch_i, ch in enumerate(line):
                    if ch == "{":
                        sel = line[:ch_i].strip()
                        stack.append({"sel": sel, "decls": {}, "dark": "dark" in sel.lower() or stack[-1]["dark"]})
                    elif ch == "}":
                        if len(stack) > 1:
                            blk = stack.pop()
                            collect(blk, abs_start + ch_i, fixes, lones, path)
            pos += len(line) + 1
        while stack:
            blk = stack.pop()
            collect(blk, re_, fixes, lones, path)
    return fixes, lones


def collect(blk, close_pos, fixes, lones, path):
    if blk["dark"]:
        return
    moves = []
    for prop, occ in blk["decls"].items():
        if len(occ) > 1:
            later = [o for o in occ[1:] if DARKISH.search(o[2])]
            if later:
                moves.extend(later)
        elif prop.startswith("--") or prop in ("color", "border-color", "background", "background-color"):
            v = occ[0][2]
            if re.search(r"var\(--color-light-gray\d\)|rgba\(\s*255\s*,\s*255\s*,\s*255|var\(--color-dark-gray\d\)", v):
                lones.append((path, prop, v, blk["sel"][-60:]))
    if moves:
        indent = moves[0][3]
        fixes.append((close_pos, indent, sorted(moves)))


def apply(text: str, fixes):
    # Apply from the end so positions stay valid.
    edits = []
    for close_pos, indent, moves in fixes:
        body = "\n".join(f"{indent}  {text[s:e].strip()}" for s, e, _, _ in moves)
        block = f"\n{indent}// Berkaos: dark-only values (upstream lost the .bp4-dark wrapper)\n{indent}.bp4-dark & {{\n{body}\n{indent}}}\n"
        # insert before the closing brace line start
        line_start = text.rfind("\n", 0, close_pos) + 1
        edits.append((line_start, line_start, block.lstrip("\n")))
        for s, e, _, _ in moves:
            edits.append((s, e + 1 if text[e:e + 1] == "\n" else e, ""))
    for s, e, rep in sorted(edits, key=lambda x: (x[0], x[1]), reverse=True):
        text = text[:s] + rep + text[e:]
    return text


def main():
    root = sys.argv[1]
    do_fix = "--fix" in sys.argv
    files = [f for f in glob.glob(f"{root}/**/*", recursive=True)
             if f.endswith((".scss", ".css", ".tsx", ".ts")) and "berkaos" not in f.lower()
             and not f.endswith("_variables.scss")]
    total, changed, all_lones = 0, [], []
    for f in files:
        text = open(f, encoding="utf-8").read()
        fixes, lones = analyse(f, text)
        all_lones += lones
        n = sum(len(m) for _, _, m in fixes)
        if n:
            total += n
            changed.append((f.replace(root + "/", ""), n))
            if do_fix:
                open(f, "w", encoding="utf-8").write(apply(text, fixes))
    print(f"{total} deklarasi gelap di {len(changed)} file" + (" (DIPERBAIKI)" if do_fix else ""))
    for f, n in changed:
        print(f"  {n:3} {f}")
    print(f"\nnilai gelap tanpa pasangan terang: {len(all_lones)}")
    for l in all_lones:
        print("  ", l[0].replace(root + "/", ""), l[1], "=", l[2][:40], "|", l[3])


main()
