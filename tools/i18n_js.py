#!/usr/bin/env python3
"""
i18n_js.py: translate the words in a sim without touching its code.

English stays the source. A translation table, i18n/<lang>/<sim name>.json, maps each
English string literal in the sim's code to its translation:

    { "Mass of solute weighed out": "Masa de soluto pesada", ... }

At build time every string literal that has an entry is swapped for its translation, and
nothing else changes. A literal with no entry stays in English, so a new English sentence
never breaks the translated sim. The engine (engine/simkit.js) has its own table,
i18n/<lang>/_engine.json.

Keys and translations are written exactly as they appear between the quotes in the code
(so \\n, \\u00b0 and \\' stay as escapes). A translation may use the other kind of quote freely;
a quote of the same kind as the code's is escaped automatically.

Commands (run from the repository root):
    python tools/i18n_js.py extract es [sim ...]   add new likely-text literals to the tables (empty translation)
    python tools/i18n_js.py todo es [sim ...]      list untranslated likely-text literals and stale entries
    python tools/i18n_js.py sheet es OUT.csv       one spreadsheet of every table, for a reviewer

Uses only the Python standard library.
"""
import csv
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent.parent

# Tokens after which a "/" starts a regular expression rather than a division.
REGEX_AFTER = set("(,=:[!&|?{};+-*%<>~^") | {"return", "typeof", "case", "do", "else", "in", "of", "new", "delete", "void", "throw", ""}


def literals(code):
    """Yield (start, end, quote, raw) for every '...' or "..." string literal outside comments and regexes.
    start/end cover the text between the quotes."""
    i, n, prev = 0, len(code), ""
    while i < n:
        c = code[i]
        if c in " \t\r\n":
            i += 1
            continue
        if code.startswith("//", i):
            j = code.find("\n", i)
            i = n if j < 0 else j
            continue
        if code.startswith("/*", i):
            j = code.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c in "'\"":
            j = i + 1
            while j < n and code[j] != c:
                if code[j] == "\\":
                    j += 1
                elif code[j] == "\n":
                    break
                j += 1
            yield i + 1, j, c, code[i + 1:j]
            i, prev = j + 1, "str"
            continue
        if c == "`":
            # template literal: skipped whole (the sims do not use them for text)
            j, depth = i + 1, 0
            while j < n:
                if code[j] == "\\":
                    j += 2
                    continue
                if code[j] == "`" and depth == 0:
                    break
                if code.startswith("${", j):
                    depth += 1
                    j += 2
                    continue
                if code[j] == "}" and depth:
                    depth -= 1
                j += 1
            i, prev = j + 1, "str"
            continue
        if c == "/" and prev in REGEX_AFTER:
            j, cls = i + 1, False
            while j < n and code[j] != "\n":
                if code[j] == "\\":
                    j += 2
                    continue
                if code[j] == "[":
                    cls = True
                elif code[j] == "]":
                    cls = False
                elif code[j] == "/" and not cls:
                    break
                j += 1
            j += 1
            while j < n and (code[j].isalnum()):
                j += 1
            i, prev = j, "re"
            continue
        m = re.match(r"[A-Za-z_$][\w$]*", code[i:i + 64])
        if m:
            prev = m.group(0)
            i += len(prev)
            continue
        m = re.match(r"\d[\d.eExXa-fA-F_]*", code[i:i + 64])
        if m:
            prev = "num"
            i += len(m.group(0))
            continue
        prev = c if c not in ")]" else "close"
        i += 1


CSSY = re.compile(r"^(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|bold \d|bold $|italic \d|\d+px|\d+px solid|[a-z-]+:\s*[\w#-][^ ]*;|use strict$)")
SYMBOLS = re.compile(r"^[A-Z][a-z]?\d*[⁺⁻]*$")  # element symbols like Na, Cl, Fe


ELEMENTS = set("""H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr
Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re
Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh
Fl Mc Lv Ts Og D""".split())


def is_formula(raw):
    """CuSO₄·5H₂O, Ca₃(PO₄)₂, SO₄²⁻, [Cu(NH₃)₄]²⁺ ... made only of real element symbols."""
    if not re.fullmatch(r"([A-Z][a-z]?|[\d₀-₉⁰-⁹¹²³]|[()·⁺⁻\[\]+-])+", raw):
        return False
    return all(sym in ELEMENTS for sym in re.findall(r"[A-Z][a-z]?", raw))


def likely_text(raw):
    """Guess whether a literal is words a person reads (so it should go in the table)."""
    if not re.search(r"[A-Za-z]{2,}", raw) or CSSY.match(raw):
        return False
    if re.fullmatch(r"[a-z0-9_$.-]+", raw):           # ids, keys, css classes, event names
        return False
    if re.fullmatch(r"[A-Za-z][\w-]*", raw) and not re.fullmatch(r"[A-Z][a-z]+(-[a-z]+)*|[A-Z]{3,}", raw):  # camelCase ids
        return False
    if SYMBOLS.match(raw) or is_formula(raw):
        return False
    if re.fullmatch(r"[\w-]+( [\w-]+)?\s*\{.*", raw):   # css rule
        return False
    if re.fullmatch(r"\s*([a-z]+-[\w-]*|[.#:][\w.:#()-]+|[a-z]+/[a-z+.-]+)(\s+([a-z]+-[\w-]*|[.#:][\w.:#()-]+))*\s*", raw):  # class lists, selectors, mime types
        return False
    if "," in raw and re.search(r"sans-serif|monospace|serif", raw):  # font stacks
        return False
    return True


ENGINE_WORDS = {"slider", "toggle", "select", "button", "heading", "info", "text", "textarea", "center", "left",
                "right", "top", "bottom", "middle", "bold", "normal", "italic", "round", "butt", "square", "slip",
                "note", "auto", "none", "hidden", "block", "flex", "click", "input", "change", "keydown", "pointerdown",
                "pointermove", "pointerup", "dashed", "solid", "alphabetic", "hanging", "ideographic", "start", "end",
                "red", "blue", "green", "orange", "yellow", "purple", "black", "white", "gray", "grey", "pink",
                "brown", "violet", "cyan", "magenta", "gold", "silver", "transparent", "number", "string",
                "object", "function", "undefined", "boolean", "div", "span", "canvas", "button", "label", "option",
                "details", "summary", "table", "tbody", "thead", "copy", "fixed", "drag", "move", "down", "up", "tap", "release"}
NOT_DISPLAY_BEFORE = re.compile(r"(===|!==|==|!=|\bcase|\b(get|set|getElementById|querySelector|addEventListener|createElement|"
                                r"classList\.\w+|setAttribute)\(|\[|\b(type|id|align|baseline|color|fill|stroke|font|kind|"
                                r"mode|value|key|cls|className|dash|cap|join|unit)\s*:)\s*$")
DISPLAY_NEAR = re.compile(r"(\+|\?|:|\(ctx,|\(|,|\[)\s*$")


def maybe_word(code, a, b, raw):
    """A single lowercase English word in a spot where it is probably shown to the reader."""
    if not re.fullmatch(r"[a-z]{3,}", raw) or raw in ENGINE_WORDS:
        return False
    before = code[max(0, a - 40):a - 1]
    after = code[b + 1:b + 6]
    if NOT_DISPLAY_BEFORE.search(before) or (re.match(r"\s*:", after) and re.search(r"[{,]\s*$", before)):
        return False
    return bool(re.search(r"\+\s*$", before) or re.match(r"\s*\+", after) or
                re.search(r"(\b(label|title|name|n|text|word|tag|unitLabel|summary|hint|say|note)\s*:|\?|:|\.text\(ctx,|message\(|log\()\s*$", before))


def table_path(lang, name):
    return HERE / "i18n" / lang / (name + ".json")


def load(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def save(path, table):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(table, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


def escape_for(tr, quote):
    out, i = [], 0
    while i < len(tr):
        ch = tr[i]
        if ch == "\\" and i + 1 < len(tr):
            out.append(tr[i:i + 2])
            i += 2
            continue
        if ch == quote:
            out.append("\\" + quote)
        elif ch == "\n":
            out.append("\\n")
        else:
            out.append(ch)
        i += 1
    return "".join(out)


def apply(code, table):
    """Return (translated code, set of keys used)."""
    out, pos, used = [], 0, set()
    # Context entries translate one literal only where the code just before it matches, for a word that
    # is also used as an id elsewhere in the same file:  "@ctx wl < 495 ? |blue": "azul"
    ctx = []
    for k, v in table.items():
        if k.startswith("@ctx ") and "|" in k and v:
            before, raw = k[5:].rsplit("|", 1)
            ctx.append((re.sub(r"\s+", "", before), raw, v))
    for a, b, q, raw in literals(code):
        tr = None
        if ctx:
            near = re.sub(r"\s+", "", code[max(0, a - 120):a - 1])
            for before, craw, v in ctx:
                if craw == raw and near.endswith(before):
                    tr = v
                    break
        tr = tr or table.get(raw)
        if tr:
            out.append(code[pos:a])
            out.append(escape_for(tr, q))
            pos = b
            used.add(raw)
    out.append(code[pos:])
    return "".join(out), used


def sources():
    yield "_engine", HERE / "engine" / "simkit.js"
    for p in sorted((HERE / "src").glob("*.sim.js")):
        yield p.name[:-len(".sim.js")], p


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    cmd, lang, rest = argv[0], argv[1], argv[2:]
    if cmd == "sheet":
        with open(rest[0], "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["Sim", "#", "English", "Translation", "Reviewer notes"])
            for name, _ in sources():
                for i, (en, tr) in enumerate(load(table_path(lang, name)).items(), 1):
                    if not en.startswith("@"):
                        w.writerow([name, i, en, tr, ""])
        return 0
    total_todo = 0
    for name, path in sources():
        if rest and name not in rest:
            continue
        code = path.read_text(encoding="utf-8")
        found = []
        for a, b, q, raw in literals(code):
            if (likely_text(raw) or maybe_word(code, a, b, raw)) and raw not in found:
                found.append(raw)
        tp = table_path(lang, name)
        table = load(tp)
        if cmd == "extract":
            added = 0
            for raw in found:
                if raw not in table:
                    table[raw] = ""
                    added += 1
            save(tp, table)
            print(f"{name}: {len(found)} text literals, {added} new")
        elif cmd == "todo":
            alllits = {raw for _, _, _, raw in literals(code)}
            todo = [r for r in found if not table.get(r)]
            stale = [k for k in table if k not in alllits and not k.startswith("@")]
            total_todo += len(todo)
            if todo or stale:
                print(f"== {name}: {len(todo)} to translate, {len(stale)} stale")
                for r in todo:
                    print("  TODO  " + r)
                for k in stale:
                    print("  STALE " + k)
    if cmd == "todo":
        print(f"{total_todo} literals still to translate")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
