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
def build_set(src_name, out_name, heading):
    out_dir = here / out_name
    if not (here / src_name).exists():
        return
    out_dir.mkdir(exist_ok=True)

    def build(path):
        code = path.read_text(encoding="utf-8")
        m = re.match(r"\s*//\s*TITLE:\s*(.+)", code)
        if not m:
            sys.exit(f"{path.name}: first line must be  // TITLE: Name of the sim")
        title = m.group(1).strip()
        for bad in ("</script", "http://", "https://"):
            if bad in code.lower():
                sys.exit(f"{path.name}: contains '{bad}', which is not allowed in an offline sim")
        page = top.replace("@TITLE@", title).replace("/*@SIMKIT_CSS@*/", css).replace("/*@SIMKIT_JS@*/", js) + credit_js + code + bottom
        name = path.name[: -len(".sim.js")]
        (out_dir / f"{name}.html").write_text(page, encoding="utf-8", newline="\n")
        return name, title

    built = [build(p) for p in sorted((here / src_name).glob("*.sim.js"))]
    for name, title in built:
        print(f"built {out_name}/{name}.html  ({title})")

    # A simple front page that links to every sim.
    links = "\n".join(f'<li><a href="{name}.html">{title}</a></li>' for name, title in sorted(built, key=lambda b: b[1]))
    index = f"""<!DOCTYPE html>
    <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
    <title>{heading}</title>
    <style>body{{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#16202b;line-height:1.5}}
    li{{margin:10px 0;font-size:1.2rem}}a{{color:#0b63b0}}p{{color:#51606f}}</style></head>
    <body><h1>{heading}</h1><ul>
    {links}
    </ul><p>Each simulation is a single file that runs on this computer only. Nothing is sent anywhere.</p><p>{credit}</p></body></html>
    """
    (out_dir / "index.html").write_text(index, encoding="utf-8", newline="\n")
    print(f"built {out_name}/index.html")
    if not built:
        print("No .sim.js files found in " + src_name)


build_set("src", "sims", "Simulations")
# Optional second set: sims for your own labs go in labs-src/ and build into labs/.
if (here / "labs-src").is_dir():
    build_set("labs-src", "labs", "Lab simulations")
