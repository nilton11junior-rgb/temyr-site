#!/usr/bin/env python3
"""Gera o vercel.json com os cabeçalhos de segurança do site TEMYR.

A Content-Security-Policy só deixa rodar os scripts do próprio site, os dois arquivos do three.js
no jsDelivr (com Subresource Integrity no HTML) e os scripts inline cujo hash sha256 está na lista.
Sempre que mudar um <script> inline do index.html, rode:  python3 scripts/seguranca.py
"""
import base64, hashlib, json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / 'index.html').read_text(encoding='utf-8')
hashes = []
for attrs, body in re.findall(r'<script([^>]*)>(.*?)</script>', html, re.S):
    if 'src=' in attrs or not body.strip():
        continue
    hashes.append("'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'")

csp = "; ".join([
    "default-src 'self'",
    "script-src 'self' https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js " + " ".join(hashes),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self' blob:",
    "worker-src 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "upgrade-insecure-requests",
])

cfg = {
    "cleanUrls": True,
    "headers": [
        {"source": "/(.*)", "headers": [
            {"key": "Content-Security-Policy", "value": csp},
            {"key": "X-Content-Type-Options", "value": "nosniff"},
            {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"},
            {"key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()"},
            {"key": "Cross-Origin-Opener-Policy", "value": "same-origin"},
        ]},
        {"source": "/(video|works|img|brand|model)/(.*)", "headers": [
            {"key": "Cache-Control", "value": "public, max-age=86400, stale-while-revalidate=604800"},
        ]},
    ],
}
(ROOT / 'vercel.json').write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding='utf-8')
print(f"vercel.json atualizado: {len(hashes)} scripts inline com hash")
