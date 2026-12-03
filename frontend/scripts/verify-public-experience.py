"""Check exported public navigation and FAQ references without live submissions."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import json
import sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "out").resolve()
EXCLUDED = {"dashboard", "portal", "embed", "login", "forgot-password", "reset-password", "_not-found"}
NAV_CLASSES = {"quick-navigation", "service-page-nav", "service-scope"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = Counter()
        self.links = []
        self.controls = []
        self.stack = []
        self.has_navigation = False
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set(attrs.get("class", "").split())
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        active = bool(NAV_CLASSES & classes) or bool(self.stack and self.stack[-1][1])
        if tag == "nav" and attrs.get("aria-label") == "Main navigation":
            self.has_navigation = True
        if active and tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if "faq-question" in classes and attrs.get("aria-controls"):
            self.controls.append(attrs["aria-controls"])
        if tag not in VOID:
            self.stack.append((tag, active))

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                del self.stack[index:]
                break


paths = sorted(ROOT.rglob("index.html"))
cache = {}
issues = []
public = []


def read(path):
    if path not in cache:
        cache[path] = Page(path)
    return cache[path]


for path in paths:
    relative = path.relative_to(ROOT)
    if relative.parts[0] in EXCLUDED:
        continue
    route = "/" if relative.parent == Path(".") else "/" + relative.parent.as_posix() + "/"
    public.append(route)
    page = read(path)
    if not page.has_navigation:
        issues.append([route, "missing public navigation"])
    for href in page.links:
        destination, _, fragment = href.partition("#")
        target = ROOT / destination.lstrip("/") / "index.html" if destination else path
        if not target.is_file():
            issues.append([route, "missing destination", href])
        elif fragment and read(target).ids[fragment] != 1:
            issues.append([route, "missing or duplicate destination section", href])
    for reference in page.controls:
        if page.ids[reference] != 1:
            issues.append([route, "invalid FAQ relationship", reference])

if len(public) < 25:
    issues.append(["export", "incomplete public export", len(public)])
report = {"public_route_count": len(public), "exported_route_count": len(paths), "issues": issues,
          "scope": "Static navigation destinations, service section links and FAQ aria-controls. No viewport or live delivery claim."}
print(json.dumps(report, indent=2))
if len(sys.argv) > 2:
    Path(sys.argv[2]).write_text(json.dumps(report, indent=2) + "\n")
sys.exit(1 if issues else 0)
