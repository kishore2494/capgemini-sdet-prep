"""Build index.html from src/*.html.

Fenced code blocks (```lang ... ``` at column 0) inside the parts are
HTML-escaped and turned into <pre><code class="language-lang">, so code can be
pasted raw (generics, arrows, <tags>) without manual escaping.
Run:  python3 -I build.py
"""
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"

FENCE = re.compile(r"^```([\w-]+)(?:\|([^\n]*))?[ \t]*\n(.*?)\n```[ \t]*$", re.S | re.M)


def render(match: re.Match) -> str:
    lang = match.group(1)
    label = match.group(2)
    code = html.escape(match.group(3), quote=False)
    label_attr = f' data-label="{html.escape(label.strip())}"' if label else ""
    return (f'<pre class="code" data-lang="{lang}"{label_attr}>'
            f'<code class="language-{lang}">{code}</code></pre>')


def main() -> int:
    parts = sorted(SRC.glob("*.html"))
    if not parts:
        print("no parts found", file=sys.stderr)
        return 1
    out = "".join(p.read_text(encoding="utf-8") for p in parts)
    out = FENCE.sub(render, out)
    leftover = out.count("```")
    if leftover:
        print(f"WARNING: {leftover} unmatched fence marker(s)", file=sys.stderr)
    qa = out.count('class="qa')
    (ROOT / "index.html").write_text(out, encoding="utf-8")
    print(f"index.html: {len(out):,} bytes, {qa} Q&A cards, parts: {[p.name for p in parts]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
