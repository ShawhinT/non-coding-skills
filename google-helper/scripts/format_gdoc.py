#!/usr/bin/env python3
"""Build the update_doc arguments that put a Google Doc into Shaw's house style.

Usage:
    python format_gdoc.py READ.json [--date "Nov 10, 2026"] [--keep-byline]
                                    [--keep-internal] [--no-fonts] > args.json

READ.json is a saved read_doc result: the raw documents.get JSON, or the
{"content": {...}} wrapper the connector saves to disk when the result is too
large to return. The script prints one JSON object with documentId, requests
and writeControl (the revision it was built from). Send it as ONE update_doc
call. If the call is rejected because the revision moved, read the doc again
and rerun: never send these indexes against a newer revision.

A summary of what it found goes to stderr.
"""
import argparse
import datetime
import json
import re
import sys

# House style. A snapshot of the ABA design system; see references/docs.md.
HEADING_FONT, HEADING_WEIGHT = "Manrope", 700
BODY_FONT, BODY_WEIGHT = "Libre Franklin", 400
CERULEAN = {"red": 0.031, "green": 0.486, "blue": 0.655}   # #087ca7
BORDER_GREY = {"red": 0.79, "green": 0.80, "blue": 0.82}   # #c9ccd1
WHITE = {"red": 1, "green": 1, "blue": 1}
TABLE_PT, QUOTE_PT, CELL_PAD_PT, BORDER_PT = 10, 11, 5, 0.75
MIN_COL_PT = 55
BYLINE = re.compile(r"^[A-Z][a-z]{2,8}\.? \d{1,2}, \d{4}(\s*·\s*.+)?$")
OPEN_QUOTES = ("“", '"')
DASHES = ("—", "–", "-")


def load(path):
    d = json.load(open(path, encoding="utf-8"))
    if isinstance(d, list):                       # [{"type":"text","text":"<json>"}]
        d = json.loads(d[0]["text"])
    if "content" in d and "tabs" not in d and "body" not in d:
        d = d["content"]
        if isinstance(d, str):
            d = json.loads(d)
    return d


def ptext(el):
    return "".join(r.get("textRun", {}).get("content", "")
                   for r in el["paragraph"]["elements"])


def cell_text(cell):
    return "".join(ptext(e) for e in cell["content"] if "paragraph" in e)


def text_style(a, b, style, fields):
    return {"updateTextStyle": {"range": {"startIndex": a, "endIndex": b},
                                "textStyle": style, "fields": fields}}


def font(a, b, family, weight):
    return text_style(a, b, {"weightedFontFamily": {"fontFamily": family, "weight": weight}},
                      "weightedFontFamily")


def column_widths(table, total):
    """Share the text width by the longest line of content in each column."""
    ncols = table["columns"]
    longest = [1] * ncols
    for row in table["tableRows"]:
        for i, cell in enumerate(row["tableCells"][:ncols]):
            longest[i] = max(longest[i], len(cell_text(cell).strip()))
    weights = [min(n, 90) ** 0.6 for n in longest]      # long cells wrap; damp them
    widths = [max(MIN_COL_PT, total * w / sum(weights)) for w in weights]
    scale = total / sum(widths)
    return [round(w * scale, 1) for w in widths]


def table_requests(el, total):
    t, start = el["table"], el["startIndex"]
    nrows, ncols = t["rows"], t["columns"]
    origin = {"tableStartLocation": {"index": start}, "rowIndex": 0, "columnIndex": 0}
    border = {"color": {"color": {"rgbColor": BORDER_GREY}},
              "width": {"magnitude": BORDER_PT, "unit": "PT"}, "dashStyle": "SOLID"}
    pad = {"magnitude": CELL_PAD_PT, "unit": "PT"}
    reqs = [
        {"updateTableCellStyle": {
            "tableRange": {"tableCellLocation": origin, "rowSpan": nrows, "columnSpan": ncols},
            "tableCellStyle": {"borderTop": border, "borderBottom": border,
                               "borderLeft": border, "borderRight": border,
                               "paddingTop": pad, "paddingBottom": pad,
                               "paddingLeft": pad, "paddingRight": pad,
                               "contentAlignment": "TOP"},
            "fields": "borderTop,borderBottom,borderLeft,borderRight,paddingTop,"
                      "paddingBottom,paddingLeft,paddingRight,contentAlignment"}},
        {"updateTableCellStyle": {
            "tableRange": {"tableCellLocation": origin, "rowSpan": 1, "columnSpan": ncols},
            "tableCellStyle": {"backgroundColor": {"color": {"rgbColor": CERULEAN}}},
            "fields": "backgroundColor"}},
    ]
    for i, w in enumerate(column_widths(t, total)):
        reqs.append({"updateTableColumnProperties": {
            "tableStartLocation": {"index": start}, "columnIndices": [i],
            "tableColumnProperties": {"widthType": "FIXED_WIDTH",
                                      "width": {"magnitude": w, "unit": "PT"}},
            "fields": "width,widthType"}})
    reqs.append(text_style(start + 1, el["endIndex"] - 1,
                           {"fontSize": {"magnitude": TABLE_PT, "unit": "PT"}}, "fontSize"))
    header = t["tableRows"][0]
    reqs.append(text_style(header["startIndex"] + 1, header["endIndex"] - 1,
                           {"bold": True, "foregroundColor": {"color": {"rgbColor": WHITE}}},
                           "bold,foregroundColor"))
    return reqs


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("read")
    ap.add_argument("--date", help='byline date, e.g. "Nov 10, 2026" (default: today)')
    ap.add_argument("--keep-byline", action="store_true", help="leave the date/author line alone")
    ap.add_argument("--keep-internal", action="store_true", help='keep the "Internal" section')
    ap.add_argument("--no-fonts", action="store_true", help="skip the heading/body font pass")
    a = ap.parse_args()

    doc = load(a.read)
    tab = doc["tabs"][0]["documentTab"] if "tabs" in doc else doc
    body = tab["body"]["content"]
    end = body[-1]["endIndex"]
    ds = tab.get("documentStyle", {})
    try:
        total = (ds["pageSize"]["width"]["magnitude"] - ds["marginLeft"]["magnitude"]
                 - ds["marginRight"]["magnitude"])
    except KeyError:
        total = 468.0                                   # US Letter, 1in margins

    style, tail, notes = [], [], []
    if not a.no_fonts:
        style.append(font(1, end - 1, BODY_FONT, BODY_WEIGHT))

    paras = [e for e in body if "paragraph" in e]
    quotes, byline, internal_at, tables = [], None, None, 0
    for i, el in enumerate(body):
        if "table" in el:
            style += table_requests(el, total)
            tables += 1
            continue
        if "paragraph" not in el:
            continue
        p, text = el["paragraph"], ptext(el)
        named = p["paragraphStyle"].get("namedStyleType", "NORMAL_TEXT")
        if named != "NORMAL_TEXT" and not a.no_fonts and el["endIndex"] - 1 > el["startIndex"]:
            style.append(font(el["startIndex"], el["endIndex"] - 1, HEADING_FONT, HEADING_WEIGHT))
        indent = p["paragraphStyle"].get("indentStart", {}).get("magnitude", 0)
        if indent and text.strip() and "bullet" not in p:      # list items are indented too
            if text.strip().startswith(OPEN_QUOTES):
                quotes.append((el, True))
            elif quotes and quotes[-1][1] and text.strip().startswith(DASHES) \
                    and body.index(quotes[-1][0]) == i - 1:
                quotes.append((el, False))                     # the attribution line
        if byline is None and el is not paras[0] and el in paras[:4] and BYLINE.match(text.strip()):
            byline = el
        if text.strip() == "Internal" and internal_at is None:
            internal_at = i

    for el, is_quote in quotes:                          # quote italic, attribution regular
        style.append(text_style(el["startIndex"], el["endIndex"],
                                {"italic": is_quote,
                                 "fontSize": {"magnitude": QUOTE_PT, "unit": "PT"}},
                                "italic,fontSize"))

    # Index-shifting edits go last, highest index first, so earlier indexes stay valid.
    if internal_at is not None and not a.keep_internal:
        k = internal_at - 1                              # also take the rule / blank lines above
        while k > 0 and "paragraph" in body[k] and not ptext(body[k]).strip():
            k -= 1
        tail.append((body[k]["endIndex"] - 1,
                     {"deleteContentRange": {"range": {"startIndex": body[k]["endIndex"] - 1,
                                                       "endIndex": end - 1}}}))
        notes.append("removes the Internal section")
    for n, (el, is_quote) in enumerate(quotes):          # blank line between two quotes
        if is_quote and n > 0:
            if body.index(el) == body.index(quotes[n - 1][0]) + 1:   # no blank line there yet
                tail.append((el["startIndex"],
                             {"insertText": {"location": {"index": el["startIndex"]}, "text": "\n"}}))
    if byline is not None and not a.keep_byline:
        date = a.date or datetime.date.today().strftime("%b %-d, %Y")
        s, e = byline["startIndex"], byline["endIndex"] - 1
        if ptext(byline).strip() != date:
            tail.append((s, {"insertText": {"location": {"index": s}, "text": date}}))
            tail.append((s + 0.5, {"deleteContentRange": {"range": {"startIndex": s, "endIndex": e}}}))
            notes.append(f'byline "{ptext(byline).strip()}" -> "{date}"')
    tail.sort(key=lambda t: -t[0])

    out = {"documentId": doc.get("documentId"),
           "requests": style + [r for _, r in tail],
           "writeControl": {"requiredRevisionId": doc.get("revisionId")}}
    json.dump(out, sys.stdout, ensure_ascii=True, separators=(",", ":"))
    print(file=sys.stdout)
    print(f"{doc.get('title')!r}: {tables} table(s), {sum(q for _, q in quotes)} quote(s), "
          f"text width {total:.0f}pt, {len(out['requests'])} requests"
          + ("; " + "; ".join(notes) if notes else ""), file=sys.stderr)


if __name__ == "__main__":
    main()
