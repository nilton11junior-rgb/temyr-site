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
