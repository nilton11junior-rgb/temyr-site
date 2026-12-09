# TEMYR — site do Jhow (Jonathan Iguatemy)

Tatuagem dark e geek em Macaé, RJ. Site estático (HTML + CSS + JS), sem build: a Vercel publica a pasta como está.

- `index.html` — a página inteira
- `brand/` logo e marca · `works/` trabalhos · `img/` fotos do Jhow · `video/` vídeos da tinta
- `model/temyr-mao.txt` — mão 3D (modelo do Blender, GLB em base64) · `js/hand3d.js` — mão 3D com three.js

## Publicar mudanças (cache dos celulares)
Depois de editar qualquer arquivo, rode nesta ordem:
1. `python3 scripts/versao.py` — carimba cada imagem/vídeo com `?v=<hash>`, assim todo celular baixa a versão nova (o cache dos arquivos é de 1 ano).
2. `python3 scripts/seguranca.py` — refaz os hashes do CSP.
O `index.html` em si nunca fica em cache (`no-cache`).
