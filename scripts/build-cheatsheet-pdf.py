#!/usr/bin/env python3
"""Génère la fiche PDF A4 d'un projet depuis sa source Markdown.

Convertit le sous-ensemble de Markdown employé par les fiches (titres,
paragraphes, listes, tableaux, blocs de code, code en ligne, gras, italique,
liens) en HTML, puis l'imprime en PDF avec Google Chrome sans interface.
Bibliothèque standard uniquement.

Le PDF porte le nom de la source, avec l'extension .pdf, dans le même dossier.
Le titre du document est le premier titre de niveau 1 de la source.

Usage : ./scripts/build-cheatsheet-pdf.py docs/cheatsheet-<projet>.md
Variable facultative : CHROME, chemin de l'exécutable Chrome.
"""

import html
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

STYLE = """
@page {
    size: A4;
    margin: 16mm 15mm 18mm 15mm;
    @bottom-center {
        content: counter(page) " / " counter(pages);
        font: 8pt "Helvetica Neue", Helvetica, Arial, sans-serif;
        color: #777;
    }
}
body {
    font: 10pt/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif;
    color: #1a1a1a;
}
h1 {
    font-size: 19pt;
    margin: 0 0 4pt;
    padding-bottom: 4pt;
    border-bottom: 2pt solid #1a1a1a;
}
h2 {
    font-size: 13.5pt;
    margin: 16pt 0 6pt;
    padding-bottom: 2pt;
    border-bottom: 0.75pt solid #999;
    break-after: avoid;
}
h3, h4 { font-size: 11pt; margin: 10pt 0 4pt; break-after: avoid; }
p { margin: 4pt 0; }
p:has(+ pre) { break-after: avoid; }
ul { margin: 4pt 0; padding-left: 14pt; }
li { margin: 3pt 0; }
code {
    font: 8.6pt Menlo, Monaco, "Courier New", monospace;
    background: #f0f0f0;
    padding: 0 2pt;
    border-radius: 2pt;
}
pre {
    background: #f5f5f5;
    border-left: 2.5pt solid #555;
    padding: 5pt 7pt;
    margin: 5pt 0;
    white-space: pre-wrap;
    break-inside: avoid;
}
pre code { background: none; padding: 0; font-size: 8.4pt; line-height: 1.4; }
.comment { color: #6a6a6a; font-style: italic; }
table {
    border-collapse: collapse;
    width: 100%;
    margin: 5pt 0;
    break-inside: avoid;
}
th, td {
    border: 0.5pt solid #aaa;
    padding: 2.5pt 5pt;
    text-align: left;
    vertical-align: top;
}
th { background: #e8e8e8; }
a { color: inherit; text-decoration: none; }
"""


def render_inline(text):
    """Convertit le Markdown en ligne : code, gras, italique, liens."""
    spans = []

    def keep_code(match):
        spans.append("<code>" + html.escape(match.group(1)) + "</code>")
        return f"\x00{len(spans) - 1}\x00"

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"&lt;(https?://[^&]+)&gt;", r'<a href="\1">\1</a>', text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: spans[int(m.group(1))], text)


def render_code_line(line, language):
    """Échappe une ligne de code et grise le commentaire SQL qui la termine."""
    if language == "sql" and "--" in line:
        code, comment = line.split("--", 1)
        return (
            html.escape(code)
            + '<span class="comment">--'
            + html.escape(comment)
            + "</span>"
        )
    return html.escape(line)


def render_table(rows):
    """Convertit les lignes d'un tableau Markdown (séparateur compris)."""
    cells = [
        [cell.strip() for cell in row.strip().strip("|").split("|")]
        for row in rows
    ]
    head, body = cells[0], cells[2:]
    out = ["<table><thead><tr>"]
    out += [f"<th>{render_inline(cell)}</th>" for cell in head]
    out.append("</tr></thead><tbody>")
    for row in body:
        out.append("<tr>" + "".join(f"<td>{render_inline(c)}</td>" for c in row) + "</tr>")
    out.append("</tbody></table>")
    return "".join(out)


def markdown_to_html(markdown):
    """Convertit la fiche Markdown en corps HTML."""
    lines = markdown.splitlines()
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            language = line[3:].strip()
            i += 1
            code = []
            while not lines[i].startswith("```"):
                code.append(render_code_line(lines[i], language))
                i += 1
            out.append("<pre><code>" + "\n".join(code) + "</code></pre>")
            i += 1
        elif re.match(r"#{1,4} ", line):
            level = len(line) - len(line.lstrip("#"))
            out.append(f"<h{level}>{render_inline(line[level + 1:])}</h{level}>")
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(lines[i])
                i += 1
            out.append(render_table(rows))
        elif line.startswith("- "):
            items = []
            while i < len(lines) and (
                lines[i].startswith("- ") or lines[i].startswith("  ")
            ):
                if lines[i].startswith("- "):
                    items.append(lines[i][2:])
                else:
                    items[-1] += " " + lines[i].strip()
                i += 1
            out.append(
                "<ul>" + "".join(f"<li>{render_inline(it)}</li>" for it in items) + "</ul>"
            )
        elif not line.strip():
            i += 1
        else:
            paragraph = []
            while i < len(lines) and lines[i].strip() and not re.match(
                r"(#{1,4} |\||- |```)", lines[i]
            ):
                paragraph.append(lines[i].strip())
                i += 1
            out.append(f"<p>{render_inline(' '.join(paragraph))}</p>")
    return "\n".join(out)


def document_title(markdown: str, fallback: str) -> str:
    """Renvoie le premier titre de niveau 1, ou le nom du fichier."""
    for line in markdown.splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return fallback


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage : ./scripts/build-cheatsheet-pdf.py "
                 "docs/cheatsheet-<projet>.md")

    source = Path(sys.argv[1]).resolve()
    if not source.is_file():
        sys.exit(f"Source introuvable ({sys.argv[1]})")
    target = source.with_suffix(".pdf")

    chrome = os.environ.get("CHROME", DEFAULT_CHROME)
    if not Path(chrome).exists():
        sys.exit(f"Chrome introuvable : {chrome} (variable CHROME pour un autre chemin)")

    markdown = source.read_text(encoding="utf-8")
    body = markdown_to_html(markdown)
    title = html.escape(document_title(markdown, source.stem))
    page = (
        '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'
        f"<title>{title}</title><style>{STYLE}</style></head>"
        f"<body>{body}</body></html>"
    )

    with tempfile.TemporaryDirectory() as work:
        html_file = Path(work) / "cheatsheet.html"
        html_file.write_text(page, encoding="utf-8")
        # Profil jetable : n'interfère pas avec une fenêtre Chrome ouverte.
        subprocess.run(
            [
                chrome,
                "--headless",
                "--disable-gpu",
                "--no-pdf-header-footer",
                f"--user-data-dir={Path(work) / 'profile'}",
                f"--print-to-pdf={target}",
                html_file.as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    shown = target.relative_to(ROOT) if target.is_relative_to(ROOT) else target
    print(f"PDF généré : {shown}")


if __name__ == "__main__":
    main()
