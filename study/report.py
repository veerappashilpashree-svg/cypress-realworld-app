"""Combine all result files and print the study tables in Markdown."""
import csv, glob, re, collections, math, sys
rows = [r for f in glob.glob("all/**/results.csv", recursive=True) for r in csv.reader(open(f))]
with open("all-results.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["test", "condition", "run", "outcome", "seconds"]); w.writerows(sorted(rows))
runs = collections.defaultdict(list)
for t, c, n, o, s in rows: runs[t, c].append(o)
stories = [f"M{i:02d}" for i in range(1, 21)]
def status(t, mode):
    r = runs.get((t, mode))
    if not r: return "missing"
    p = r.count("pass")
    return "stable" if p == len(r) else "never" if p == 0 else "flaky"
def final(story, g):
    fix = f"{story}-{g}-fix"
    return fix if (fix, "normal") in runs else f"{story}-{g}"
def caught(t, story):
    # A bug counts only if the test was stable on the app without bugs.
    return status(t, "normal") == "stable" and runs.get((t, "B" + story[1:])) == ["fail"]
def mcnemar(a, b):
    x = sum(p and not q for p, q in zip(a, b)); y = sum(q and not p for p, q in zip(a, b)); n = x + y
    p = min(1, 2 * sum(math.comb(n, k) for k in range(min(x, y) + 1)) / 2 ** n) if n else 1
    return f"only A {x}, only B {y}, exact p = {p:.2g}"
print("# Study results\n")
print(f"{len(rows)} test runs in total.\n")
for title, pick in (("First attempt", lambda s, g: f"{s}-{g}"), ("After one repair", final)):
    print(f"## {title}\n\n| Measure | A: story only | B: with snapshots | Paired comparison |\n| --- | --- | --- | --- |")
    for name, fn in (("Stable without delay", lambda t, s: status(t, "normal") == "stable"),
                     ("Flaky without delay", lambda t, s: status(t, "normal") == "flaky"),
                     ("Stable with delay", lambda t, s: status(t, "delayed") == "stable"),
                     ("Flaky with delay", lambda t, s: status(t, "delayed") == "flaky"),
                     ("Caught its story's bug", caught)):
        a = [fn(pick(s, "A"), s) for s in stories]; b = [fn(pick(s, "B"), s) for s in stories]
        print(f"| {name} | {sum(a)} of 20 | {sum(b)} of 20 | {mcnemar(a, b)} |")
    print()
print("## Every test\n\n| Test | Without delay | With delay | Bugs caught |\n| --- | --- | --- | --- |")
for t in sorted({t for t, _ in runs}):
    cell = lambda m: f"{runs[t, m].count('pass')}/{len(runs[t, m])}" if (t, m) in runs else "-"
    bugs = [c for (u, c), o in sorted(runs.items()) if u == t and c[0] == "B" and o == ["fail"]]
    print(f"| {t} | {cell('normal')} | {cell('delayed')} | {', '.join(bugs) or '-'} |")
expected = {(t, m) for t in {t for t, _ in runs} for m in ("normal", "delayed")}
missing = sorted(k for k in expected if k not in runs)
if missing: print("\n**Missing results:**", missing)
