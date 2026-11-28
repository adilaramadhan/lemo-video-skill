#!/usr/bin/env python3
"""Generate a browsable gallery of the Lemo-Opuscar film styles.

Reads styles/*/style.json from a Lemo-Opuscar library clone, copies each
style's poster, and writes a self-contained index.html (search, category
filters, click-to-copy style slugs).

Usage:
    python scripts/build_gallery.py <path-to-lemo-opuscar-clone> [--out DIR]

Defaults: out = <clone>/../style-gallery  (sibling folder)
Output index.html is standalone; open it directly in a browser.
"""

import argparse
import glob
import json
import os
import shutil
import sys

TEMPLATE = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                        "..", "assets", "gallery-template.html")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lib", help="path to a lemo-opuscar library clone")
    ap.add_argument("--out", default=None, help="output folder (default: sibling 'style-gallery')")
    args = ap.parse_args()

    lib = os.path.abspath(args.lib)
    if not os.path.isdir(os.path.join(lib, "styles")):
        sys.exit(f"not a lemo-opuscar clone (no styles/ dir): {lib}")

    out = os.path.abspath(args.out) if args.out else os.path.join(os.path.dirname(lib), "style-gallery")
    posters = os.path.join(out, "posters")
    os.makedirs(posters, exist_ok=True)

    styles = []
    for f in sorted(glob.glob(os.path.join(lib, "styles", "*", "style.json"))):
        d = json.load(open(f, encoding="utf-8"))
        folder = os.path.basename(os.path.dirname(f))
        if folder == "_template":
            continue
        slug = d.get("slug") or folder
        poster_src = os.path.join(lib, "styles", folder, "poster.jpg")
        has_poster = os.path.exists(poster_src)
        if has_poster:
            shutil.copy(poster_src, os.path.join(posters, slug + ".jpg"))
        styles.append({
            "slug": slug, "folder": folder,
            "en": d.get("en", ""), "cn": d.get("cn", ""),
            "cat": d.get("category_en", ""), "cat_cn": d.get("category_cn", ""),
            "film": d.get("film", ""), "line": d.get("line", ""),
            "uses": d.get("uses", []),
            "imggen": "image-generation" in (d.get("needs") or []),
            "poster": has_poster,
        })

    cats = []
    for s in styles:
        if s["cat"] not in cats:
            cats.append(s["cat"])

    tpl = open(TEMPLATE, encoding="utf-8").read()
    html = tpl.replace("__DATA__", json.dumps(styles, ensure_ascii=False)) \
              .replace("__CATS__", json.dumps(cats, ensure_ascii=False))
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
    json.dump(styles, open(os.path.join(out, "styles.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)

    n_posters = sum(1 for s in styles if s["poster"])
    print(f"styles: {len(styles)} | posters: {n_posters} | out: {out}")


if __name__ == "__main__":
    main()
