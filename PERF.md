# Desempenho — registro de tentativas

Medição: celular simulado (iPhone 13, CPU 4x mais lenta, WebGL em software), rolagem da página inteira.
Métrica: mediana / p95 do tempo de cada quadro e nº de quadros acima de 100 ms.

| Ideia | Antes → Depois | Decisão | Por quê |
|---|---|---|---|
| Tirar sombra (drop-shadow) da mão 3D | 67/133 ms → 67/117 ms | não aplicado | Dentro do ruído |
| Tirar blur do cabeçalho | 67/133 → 67/133 | não aplicado | Sem efeito |
| Tirar mix-blend dos vídeos | 67/133 → 67/117 | não aplicado | Dentro do ruído |
| Tirar sombras dos cards | 67/133 → 67/150 | não aplicado | Sem efeito |
| Desligar a tinta de fundo (teste) | 67/133, 15 travadas → 33/83, 10 | diagnóstico | A simulação de fluido é o gargalo |
| Tinta no celular: meia resolução, grade 64, corante 256, 8 iterações | 67/133, 15 travadas → 33/67–83, 4–9 | **mantido** | Mesmo ganho de desligar, sem perder a tinta |

## Rodada de 10/12/2026 (Lighthouse celular, servidor local com brotli como a Vercel)
| Ideia | Antes → Depois | Veredito |
|---|---|---|
| Gota (2,4 MB) só baixa perto da seção ou 3 s após o load | peso inicial 6,8 MB → 3,3 MB | mantido |
| Fotos em WebP 600/1000 px com `<picture>` (JPG de reserva) | 3,3 MB → 2,9 MB | mantido |
| Fontes no próprio site (sem Google Fonts, com preload) | FCP 4,1 s → 2,0 s (parte disso é a compressão) | mantido |
| LCP ~6 s: é a animação de entrada do logo depois do carregamento | — | decisão de design, não mexido |
| PageSpeed (Moto G Power): TBT 28 s, 7 MB. Causa: fumaça WebGL + mão 3D desenhadas por software (sem GPU) | — | — |
| Sem GPU (SwiftShader/llvmpipe): fumaça e mão 3D desligadas, three.js e modelo (4 MB) não baixam | local: TBT 980 → 340 ms, 2,9 MB | mantido |
| Gota não pré-carrega mais 3 s após o load (só perto da seção ou no toque) | −2,4 MB no teste | mantido |
