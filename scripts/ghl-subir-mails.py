#!/usr/bin/env python3
"""Crea o actualiza en GHL las plantillas de mail de outputs/2026-12-04-mails-ghl.md.

Uso:
  GHL_API_TOKEN=pit-... python3 scripts/ghl-subir-mails.py [--dry] [archivo.md]

  GHL_API_TOKEN    Token de la integración privada (permiso emails/builder).
  GHL_LOCATION_ID  Subcuenta. Default: la de Alan.
  --dry            No sube nada: escribe el HTML de cada plantilla en /tmp/ghl-mails/.

Busca cada plantilla por nombre: si existe la actualiza, si no la crea.
"""
import html
import json
import os
import re
import ssl
import sys
import urllib.request

BASE = "https://services.leadconnectorhq.com"
LOC = os.environ.get("GHL_LOCATION_ID", "OdaaZRrr90T3NHSHZDhg")
TOKEN = os.environ.get("GHL_API_TOKEN", "")

FONT = "Arial, Helvetica, sans-serif"
P = f'margin:0 0 18px;font-family:{FONT};font-size:16px;line-height:1.55;color:#111111;'
MARK = "background:#ffe1e1;color:#b00020;font-weight:bold;"
BTN_RE = re.compile(r"^👉\s*(.+?)\s*→\s*(https?://\S+)\s*$")


def parse(path):
    text = open(path, encoding="utf-8").read()
    out = []
    for chunk in text.split("\n===\n")[1:]:
        head, _, body = chunk.partition("\n---\n")
        meta = dict(re.findall(r"^(Plantilla|Asunto|Vista previa): (.+)$", head, re.M))
        body = body.split("\nNotas:")[0].strip("\n")
        out.append({"name": meta["Plantilla"], "subject": meta["Asunto"],
                    "preview": meta["Vista previa"], "body": body})
    return out


def inline(s):
    s = html.escape(s, quote=False)
    return re.sub(r"\[(?:FALTA|CONFIRMAR|IMAGEN)(?:[^\[\]]|\[[^\]]*\])*\]",
                  lambda m: f'<span style="{MARK}">{m.group(0)}</span>', s)


def button(label, url):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px;">'
            f'<tr><td style="background:#111111;border-radius:8px;">'
            f'<a href="{html.escape(url)}" target="_blank" style="display:inline-block;padding:14px 22px;'
            f'font-family:{FONT};font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;">'
            f'{html.escape(label)}</a></td></tr></table>')


def to_html(m):
    parts = []
    for block in re.split(r"\n\s*\n", m["body"]):
        lines, buf = block.split("\n"), []
        for ln in lines:
            b = BTN_RE.match(ln.strip())
            if b:
                if buf:
                    parts.append(f'<p style="{P}">' + "<br>".join(buf) + "</p>")
                    buf = []
                parts.append(button(b.group(1), b.group(2)))
            else:
                buf.append(inline(ln))
        if buf:
            parts.append(f'<p style="{P}">' + "<br>".join(buf) + "</p>")
    pre = (f'<div style="display:none;max-height:0;overflow:hidden;opacity:0;">'
           f'{html.escape(m["preview"])}</div>')
    return ('<!DOCTYPE html><html><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1"></head>'
            '<body style="margin:0;padding:0;background:#ffffff;">' + pre +
            '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
            '<td align="center" style="padding:24px 16px;">'
            '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">'
            '<tr><td align="left">' + "".join(parts) +
            '</td></tr></table></td></tr></table></body></html>')


def ctx():
    ca = "/root/.ccr/ca-bundle.crt"
    return ssl.create_default_context(cafile=ca) if os.path.exists(ca) else ssl.create_default_context()


def api(method, path, data=None):
    req = urllib.request.Request(BASE + path, method=method,
                                 data=json.dumps(data).encode() if data is not None else None)
    req.add_header("Authorization", "Bearer " + TOKEN)
    req.add_header("Version", "2021-07-28")
    req.add_header("Accept", "application/json")
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "curl/8.5.0")
    with urllib.request.urlopen(req, context=ctx()) as r:
        return json.loads(r.read() or b"{}")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry" in sys.argv
    src = args[0] if args else os.path.join(os.path.dirname(__file__), "..", "outputs", "2026-12-04-mails-ghl.md")
    mails = parse(src)
    if dry:
        os.makedirs("/tmp/ghl-mails", exist_ok=True)
        for i, m in enumerate(mails):
            open(f"/tmp/ghl-mails/{i:02d}.html", "w", encoding="utf-8").write(to_html(m))
            print(m["name"], "|", m["subject"])
        return
    if not TOKEN:
        sys.exit("Falta GHL_API_TOKEN")
    existing = {b["name"]: b["id"] for b in
                api("GET", f"/emails/builder?locationId={LOC}&limit=100").get("builders", [])}
    for m in mails:
        tid = existing.get(m["name"])
        action = "actualizada"
        if not tid:
            tid = api("POST", "/emails/builder", {"locationId": LOC, "title": m["name"],
                                                  "type": "html", "builderVersion": "2"})["id"]
            action = "creada"
        api("POST", "/emails/builder/data", {
            "locationId": LOC, "templateId": tid, "updatedBy": "api", "editorType": "html",
            "html": to_html(m), "previewText": m["preview"],
            "dnd": {"elements": [], "attrs": {}, "templateSettings": {}}})
        print(f"{action}: {m['name']} ({tid})")


if __name__ == "__main__":
    main()
