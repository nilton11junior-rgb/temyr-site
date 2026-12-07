# Testes e revisão — 06/12/2026

Como rodar: `cd e2e && npm install && npx playwright test` (precisa do Chromium do Playwright).
Servidor local (`e2e/server.js`) aplica os mesmos cabeçalhos do `vercel.json`, inclusive a CSP.
Projetos: computador (1280×800), Android (Pixel 7) e iPhone 13.

## Plano (fluxos do visitante)
| Caso | O que verifica |
|---|---|
| F01-H1 | Abre, título visível, todos os botões de WhatsApp com link certo e `rel=noopener` |
| F02-H1 | Navegação (menu do topo / menu do celular) leva a Trabalhos, Processo e Contato |
| F02-E1 | Menu do celular: abre, fecha com Esc, fica inacessível (inert) fechado |
| F02-E2 | Estreitar/girar a tela: o menu do celular aparece e some, nunca fica sem navegação |
| F03-H1 | 12 trabalhos com legenda; foto ampliada abre e fecha (botão e Esc) |
| F03-E1 | Carrossel em roda vai do 01/12 ao 12/12 rolando |
| F04-H1 | Depoimentos: próximo e anterior |
| F05-N1 | Formulário vazio mostra erro e não monta mensagem |
| F05-H1 | Formulário com acentos, emoji, `<script>` e texto longo monta a mensagem como texto e copia |
| F05-S1 | Sem JavaScript, o formulário não manda dados pela URL |
| F06-H1 | Movimento reduzido: grade comum no lugar do carrossel |
| F07-H1 | Sem WebGL: página funciona, logo 2D aparece |
| A11Y | axe no topo e no contato: zero problemas graves, títulos com nome acessível |

Todos os casos checam também: sem erro no console, sem 4xx/5xx, sem violação de CSP.

## Resultado final
36 passaram, 3 não se aplicam (caso só de celular rodado no computador e vice-versa), 0 falharam.

## Bugs encontrados e corrigidos
| ID | Sev. | Problema | Correção |
|---|---|---|---|
| B1 | S2 | Celular: rolando rápido pela gota, a tinta da troca de cor explodia por cima do carrossel | Troca de cor dispara antes de sair da seção da gota |
| B2 | S2 | Abrir largo e estreitar/girar deixava o site sem menu | Menu do celular montado sempre, mostrado por CSS |
| B3 | S3 | Barra do navegador do celular disparava refresh do pin a cada mexida (pulos) | Só recalcula quando a largura muda |
| B4 | S3 | Gatilhos de paralaxe criados antes do pin da roda ficavam deslocados | `refreshPriority` + `ScrollTrigger.sort()` |
| B5 | S3 | Menu fechado com links focáveis e sem Esc; fundo rolava com menu aberto | `inert`, Esc, foco no 1º item, Lenis parado |
| B6 | S3 | Títulos animados com `aria-label` em span (proibido) | SplitText `aria:'hidden'` + cópia do texto só para leitor de tela |
| B7 | S3 | Contorno de foco (1,34:1) e erro do formulário (2,72:1) ilegíveis no tema claro | Cores escuras no tema claro |
| B8 | S3 | Botão amarelo ficava com texto branco depois do toque | Hover só em aparelho com mouse |
| B9 | S3 | Mão 3D: se o WebGL caísse, a logo sumia | Volta a logo 2D |
| B10 | S4 | Fluido não liberava texturas ao girar a tela | Libera antes de recriar |
| B11 | S4 | Novo toque puxava tinta do toque anterior | Zera o ponteiro no toque |
| B12 | — | Formulário sem JS mandaria dados pela URL (LGPD) | `method="dialog"` |
| B13 | — | CSP liberava o jsDelivr inteiro; `worker-src`, `data:` e `interest-cohort` sobrando | Só os 2 arquivos do three.js; `worker-src 'none'`; `browsing-topics=()` |
| B14 | S4 | Código morto (pré-visualização, `.style-row`), meta description duplicada, og:image relativo, theme-color fixo | Limpos / absolutos / acompanha o tema |

## Fica para depois (depende de conteúdo ou decisão)
- Textos provisórios no ar: depoimentos “[Depoimento real…]”, “[Nome do cliente]” e “[Endereço do estúdio]”.
- “Abrir WhatsApp” preenchido com a mensagem precisa do número no formato `wa.me/55DDDNUMERO?text=`.
- Fontes do Google e three.js vindos de fora mandam o IP do visitante a terceiros (hospedar localmente resolve).
- Repositório público: fotos removidas (Braço geek, Fases da lua) seguem no histórico do Git.
- Não testado em aparelho real.
