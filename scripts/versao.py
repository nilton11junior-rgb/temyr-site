"""Carimba cada arquivo do site com ?v=<hash do conteúdo> no index.html.
Assim o celular baixa a versão nova sempre que um arquivo muda, mesmo com cache longo.
Rode depois de editar e ANTES de scripts/seguranca.py (os hashes do CSP mudam).
Uso: python3 scripts/versao.py [index.html ...]  (a raiz dos arquivos é a pasta do html)"""
import hashlib, os, re, sys
PAT = re.compile(r'(?<![\w/.-])((?:video|works|img|brand|model|js|fonts)/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*\.(?:mp4|jpe?g|png|webp|svg|txt|js|woff2))(\?v=[0-9a-f]+)?')
for html in sys.argv[1:] or ['index.html']:
    root = os.path.dirname(os.path.abspath(html)); s = open(html).read(); cache = {}; faltando = set()
    def rep(m):
        p = m.group(1); f = os.path.join(root, p)
        if not os.path.isfile(f): faltando.add(p); return m.group(0)
        if p not in cache: cache[p] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
        return f'{p}?v={cache[p]}'
    s2 = PAT.sub(rep, s)
    if s2 != s: open(html, 'w').write(s2)
    print(f'{html}: {len(cache)} arquivos carimbados' + (f'; FALTANDO: {sorted(faltando)}' if faltando else ''))
