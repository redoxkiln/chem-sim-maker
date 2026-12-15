#!/usr/bin/env python3
"""Build every sim into one self-contained offline HTML file.

Each file in src/ named <name>.sim.js becomes sims/<name>.html, with the shared
engine (engine/simkit.js and engine/simkit.css) copied inside it.
The first line of a .sim.js file must be:  // TITLE: Name of the sim
Run:  python build.py
"""
import pathlib, re, sys

here = pathlib.Path(__file__).resolve().parent
css = (here / "engine" / "simkit.css").read_text(encoding="utf-8")
js = (here / "engine" / "simkit.js").read_text(encoding="utf-8")
top = (here / "src" / "_shell_top.txt").read_text(encoding="utf-8")
bottom = (here / "src" / "_shell_bottom.txt").read_text(encoding="utf-8")
# One line of credit and license shown at the bottom of every sim. Edit credit.txt to change it.
credit_file = here / "credit.txt"
credit = credit_file.read_text(encoding="utf-8").strip() if credit_file.exists() else ""
import json
credit_js = "SimKit.credit = " + json.dumps(credit, ensure_ascii=False) + ";\n"
# Translations. English is the source. i18n/<lang>/<sim>.json maps the English string literals in a
# sim to the translated ones (see tools/i18n_js.py), and the sim is built a second time into
# sims/<lang>/. A string with no translation stays in English, so English edits never break a build.
sys.path.insert(0, str(here / "tools"))
import i18n_js  # noqa: E402

LANGS = {
    # code: (html lang, folder, words for the index page, label of the link to this language)
    "es": {"html": "es-MX", "heading": "Simulaciones", "label": "Español",
           "note": "Cada simulación es un solo archivo que funciona en esta computadora. No se envía nada a ningún lado.",
           "back": "English"},
}


def lang_ready(lang, name):
    """A sim gets a link to its translation only once every likely-text literal is translated."""
    table = i18n_js.load(i18n_js.table_path(lang, name))
    return bool(table) and all(v for v in table.values())


def build_set(src_name, out_name, heading, lang=None):
    out_dir = here / out_name
    if not (here / src_name).exists():
        return
    out_dir.mkdir(exist_ok=True)
    engine_js = js
    my_top, my_credit_js = top, credit_js
    if lang:
        eng = i18n_js.load(i18n_js.table_path(lang, "_engine"))
        engine_js = i18n_js.apply(js, eng)[0]
        my_top = top.replace('<html lang="en">', '<html lang="' + LANGS[lang]["html"] + '">')
        my_credit_js = "SimKit.credit = " + json.dumps(eng.get("@credit", credit), ensure_ascii=False) + ";\n"

    def build(path):
        code = path.read_text(encoding="utf-8")
        m = re.match(r"\s*//\s*TITLE:\s*(.+)", code)
        if not m:
            sys.exit(f"{path.name}: first line must be  // TITLE: Name of the sim")
        title = m.group(1).strip()
        for bad in ("</script", "http://", "https://"):
            if bad in code.lower():
                sys.exit(f"{path.name}: contains '{bad}', which is not allowed in an offline sim")
        name = path.name[: -len(".sim.js")]
        alt = ""
        if lang:
            table = i18n_js.load(i18n_js.table_path(lang, name))
            code = i18n_js.apply(code, table)[0]
            title = table.get(title) or title
            alt = "SimKit.altLang = " + json.dumps({"href": "../" + name + ".html", "label": LANGS[lang]["back"], "lang": "en"}, ensure_ascii=False) + ";\n"
        else:
            for code_l, info in LANGS.items():
                if lang_ready(code_l, name):
                    alt = "SimKit.altLang = " + json.dumps({"href": code_l + "/" + name + ".html", "label": info["label"], "lang": info["html"]}, ensure_ascii=False) + ";\n"
        page = my_top.replace("@TITLE@", title).replace("/*@SIMKIT_CSS@*/", css).replace("/*@SIMKIT_JS@*/", engine_js) + my_credit_js + alt + code + bottom
        (out_dir / f"{name}.html").write_text(page, encoding="utf-8", newline="\n")
        return name, title

    built = [build(p) for p in sorted((here / src_name).glob("*.sim.js"))]
    for name, title in built:
        print(f"built {out_name}/{name}.html  ({title})")

    # A simple front page that links to every sim.
    links = "\n".join(f'<li><a href="{name}.html">{title}</a></li>' for name, title in sorted(built, key=lambda b: b[1]))
    index = f"""<!DOCTYPE html>
    <html lang="{LANGS[lang]["html"] if lang else "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
    <title>{heading}</title>
    <style>body{{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#16202b;line-height:1.5}}
    li{{margin:10px 0;font-size:1.2rem}}a{{color:#0b63b0}}p{{color:#51606f}}</style></head>
    <body><h1>{heading}</h1><ul>
    {links}
    </ul><p>{LANGS[lang]["note"] if lang else "Each simulation is a single file that runs on this computer only. Nothing is sent anywhere."}</p><p>{json.loads(my_credit_js[16:-2])}</p></body></html>
    """
    (out_dir / "index.html").write_text(index, encoding="utf-8", newline="\n")
    print(f"built {out_name}/index.html")
    if not built:
        print("No .sim.js files found in " + src_name)


build_set("src", "sims", "Simulations")
for _code in LANGS:
    if (here / "i18n" / _code).is_dir():
        build_set("src", "sims/" + _code, LANGS[_code]["heading"], lang=_code)
# Optional second set: sims for your own labs go in labs-src/ and build into labs/.
if (here / "labs-src").is_dir():
    build_set("labs-src", "labs", "Lab simulations")
