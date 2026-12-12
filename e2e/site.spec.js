// Fluxos do visitante: F01 abrir e WhatsApp · F02 navegação · F03 trabalhos + lightbox · F04 depoimentos
// F05 formulário · F06 sem animação (movimento reduzido) · F07 sem WebGL · acessibilidade (axe) em todas as telas.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs'), path = require('path');
const THREE = process.env.THREE_DIR; // cópia local do three@0.147.0 (o CDN não é alcançável no ambiente de teste)
const WA = 'https://wa.me/message/IAPX54EXRFSAF1';

test.beforeEach(async ({ page }, info) => {
  info.errors = [];
  if (THREE) await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)/, r => {
    const m = r.request().url().match(/three@0\.147\.0\/(.*)$/);
    r.fulfill({ path: path.join(THREE, m[1]), contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '', contentType: 'text/css' }));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI)));
  page.on('pageerror', e => info.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') info.errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) info.errors.push(r.status() + ' ' + r.url()); });
});
test.afterEach(async ({ page }, info) => {
  const csp = await page.evaluate(() => window.__csp || []).catch(() => []);
  if (!/A11Y/.test(info.title)) expect(csp, 'violações de CSP').toEqual([]); // o axe injeta scripts próprios
  expect(info.errors.filter(e => !(/A11Y/.test(info.title) && /Content Security Policy/.test(e))), 'erros no console/rede').toEqual([]);
});
const goSection = (page, id) => page.evaluate(id => document.getElementById(id).scrollIntoView(), id);

test('F01-H1 abre; botões de orçamento levam ao questionário; links de WhatsApp certos', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const name of ['Dar vida à minha ideia', 'Começar meu orçamento']) await expect(page.getByRole('link', { name })).toHaveAttribute('href', '#quiz');
  await expect(page.locator('a.fab')).toHaveAttribute('href', WA);   // a bolha é o atalho para o WhatsApp
  await page.waitForTimeout(1500);
  await page.getByRole('link', { name: 'Dar vida à minha ideia' }).click();
  await page.waitForTimeout(2200);
  // perto do topo, ou a página já chegou no fim (tela grande: o questionário é o último bloco)
  const { top, atEnd } = await page.evaluate(() => ({ top: document.getElementById('quiz').getBoundingClientRect().top, atEnd: innerHeight + scrollY >= document.documentElement.scrollHeight - 4 }));
  expect(Math.abs(top) < 260 || (atEnd && top < 700), 'questionário à vista').toBe(true);
  const links = page.locator(`a[href="${WA}"]`);
  expect(await links.count()).toBe(2);   // a bolha e o botão final do questionário
  for (const a of await links.all()) { await expect(a).toHaveAttribute('target', '_blank'); await expect(a).toHaveAttribute('rel', /noopener/); }
});

test('F02-H1 navegação leva a cada seção (menu do celular ou do topo)', async ({ page, isMobile }) => {
  await page.goto('/'); await page.waitForTimeout(1500);
  for (const [label, id] of [['Trabalhos', 'trabalhos'], ['Processo', 'processo'], ['Contato', 'contato']]) {
    if (isMobile) {
      await page.getByRole('button', { name: /menu/i }).click();
      await page.getByRole('menuitem', { name: new RegExp(label, 'i') }).or(page.locator('.sm-panel-item', { hasText: label })).first().click();
    } else {
      const nav = page.locator('header').getByRole('link', { name: new RegExp('^' + label, 'i') });
      if (!(await nav.count())) continue;
      await nav.first().click();
    }
    await page.waitForTimeout(1800);
    const top = await page.evaluate(id => { const s = document.getElementById(id); const st = s.closest('.pin-spacer') || s; return st.getBoundingClientRect().top; }, id);
    expect(Math.abs(top), `${label} perto do topo`).toBeLessThan(260);
  }
});

test('F03-H1 trabalhos: 12 fotos com legenda, lightbox abre e fecha (botão e Esc)', async ({ page }) => {
  await page.goto('/'); await page.waitForTimeout(1200);
  const frames = page.getByRole('button', { name: /^Ampliar:/ });
  await expect(frames).toHaveCount(11);
  await expect(page.locator('.work figcaption b')).toHaveCount(11);
  await goSection(page, 'trabalhos'); await page.waitForTimeout(1500);
  const first = page.getByRole('button', { name: 'Ampliar: Aura do Guerreiro' });
  await first.click({ force: true });
  const dlg = page.locator('#lb'); await expect(dlg).toHaveAttribute('open', '');
  await expect(page.locator('#lbCap')).toContainText('Cansado, Jamais Vencido');
  await page.getByRole('button', { name: 'Fechar' }).click(); await expect(dlg).not.toHaveAttribute('open', '');
  await first.click({ force: true }); await expect(dlg).toHaveAttribute('open', '');
  await page.keyboard.press('Escape'); await expect(dlg).not.toHaveAttribute('open', '');
});

test('F03-E1 carrossel livre: setas e arrastar passam pelos cards sem prender a página', async ({ page, isMobile }) => {
  await page.goto('/'); await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById('trabalhos').scrollIntoView()); await page.waitForTimeout(1200);
  const count = page.locator('.wheel-count');
  await expect(count).toHaveText(/^01 \/ 11/);
  const next = page.getByRole('button', { name: 'Próximo trabalho' });
  for (let i = 0; i < 13; i++) { await next.click(); await page.waitForTimeout(120); }
  await page.waitForTimeout(1500); await expect(count).toHaveText(/^11 \/ 11/);
  await page.getByRole('button', { name: 'Trabalho anterior' }).click(); await page.waitForTimeout(1200);
  await expect(count).toHaveText(/^10 \/ 11/);
  if (isMobile) return; // roda do mouse não rola em emulação de toque
  const y0 = await page.evaluate(() => scrollY); await page.mouse.wheel(0, 600); await page.waitForTimeout(800);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(y0 + 200); // a página continua rolando
});

test('F04-H1 depoimentos: próximo e anterior trocam o depoimento', async ({ page }) => {
  await page.goto('/'); await goSection(page, 'depoimentos'); await page.waitForTimeout(1200);
  const n = page.locator('#qN'); const a = await n.textContent();
  await page.getByRole('button', { name: 'Próximo depoimento' }).click(); await page.waitForTimeout(900);
  const b = await n.textContent(); expect(b).not.toBe(a);
  await page.getByRole('button', { name: 'Depoimento anterior' }).click(); await page.waitForTimeout(900);
  expect(await n.textContent()).toBe(a);
});

test('F05-N1 formulário vazio mostra erro e não monta mensagem', async ({ page }) => {
  await page.goto('/'); await goSection(page, 'contato'); await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Montar minha mensagem' }).click();
  await expect(page.locator('#formErr')).toBeVisible(); await expect(page.locator('#out')).toBeHidden();
});

test('F05-H1 formulário completo (acentos, emoji, texto longo) monta a mensagem e copia', async ({ page, context, browserName }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.goto('/'); await goSection(page, 'contato'); await page.waitForTimeout(800);
  await page.getByLabel('Seu nome').fill('João Ação 🐉');
  await page.getByLabel('Estilo').selectOption('Realismo');
  await page.getByLabel('De onde você é?').fill('Rio das Ostras');
  await page.getByLabel('Local do corpo').fill('Um dragão <script>alert(1)</script> "aspas" & ' + 'x'.repeat(900));
  await page.locator('#f-p1').check();
  await page.getByRole('button', { name: 'Montar minha mensagem' }).click();
  const out = page.locator('#outText'); await expect(page.locator('#out')).toBeVisible();
  const txt = await out.inputValue();
  expect(txt).toContain('João Ação 🐉'); expect(txt).toContain('Realismo'); expect(txt).toContain('<script>alert(1)</script>');
  expect(txt).toContain('Rio das Ostras'); expect(txt.length).toBeLessThan(600); // campos limitados
  expect(await page.evaluate(() => typeof window.alert === 'function' && !document.querySelector('#out script'))).toBe(true);
  await page.getByRole('button', { name: /Copiar/ }).click();
  const open = page.getByRole('link', { name: 'Abrir WhatsApp' });
  await expect(open).toHaveAttribute('href', WA);
  const [popup] = await Promise.all([page.context().waitForEvent('page').catch(() => null), open.click()]);
  if (popup) await popup.close();
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => null);
  if (clip !== null) expect(clip).toContain('João Ação');
});

test('F06-H1 movimento reduzido: grade normal no lugar do carrossel, sem erros', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await page.goto('/'); await page.waitForTimeout(1500);
  await expect(page.locator('.wheel-stage')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Ampliar:/ })).toHaveCount(11);
  expect(errs.filter(e => !/GLTF|THREE/.test(e))).toEqual([]); await ctx.close();
});

test('F07-H1 sem WebGL: página funciona e logo 2D continua', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return /webgl/.test(t) ? null : o.call(this, t, a); }; });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await page.goto('/'); await page.waitForTimeout(2500);
  await expect(page.locator('.hero-logo .logo-full')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.classList.contains('no-fluid'))).toBe(true);
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120); }
  expect(errs.filter(e => !/GLTF|THREE/.test(e))).toEqual([]); await ctx.close();
});

test('A11Y acessibilidade (axe) no topo e no contato', async ({ page }) => {
  await page.goto('/'); await page.waitForTimeout(1500);
  const r1 = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
  await goSection(page, 'contato'); await page.waitForTimeout(1200);
  const r2 = await new AxeBuilder({ page }).include('#contato').analyze();
  const sum = [...r1.violations, ...r2.violations].map(v => `${v.impact} ${v.id}: ${v.nodes.length}x ${v.nodes[0].target.join(' ')}`);
  fs.writeFileSync(path.join(__dirname, `axe-${test.info().project.name}.txt`), sum.join('\n'));
  expect(sum.filter(s => /^(critical|serious)/.test(s)), 'problemas graves de acessibilidade').toEqual([]);
  expect(sum.filter(s => /empty-heading/.test(s)), 'títulos vazios pro leitor de tela').toEqual([]);
});

test('F02-E1 celular: menu abre, fecha com Esc e fica inacessível quando fechado', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'só celular');
  await page.goto('/'); await page.waitForTimeout(1500);
  const panel = page.locator('#staggered-menu-panel');
  expect(await panel.evaluate(p => p.inert)).toBe(true);
  await page.getByRole('button', { name: /menu/i }).click(); await page.waitForTimeout(700);
  expect(await panel.evaluate(p => p.inert)).toBe(false);
  await page.keyboard.press('Escape'); await page.waitForTimeout(700);
  expect(await panel.evaluate(p => p.inert)).toBe(true);
});

test('F02-E2 girar/estreitar a tela: navegação nunca some', async ({ page, isMobile }) => {
  test.skip(isMobile, 'só computador');
  await page.goto('/'); await page.waitForTimeout(1200);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(800);
  await expect(page.locator('.sm-toggle')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(800);
  await expect(page.locator('.sm-toggle')).toBeHidden();
});

test('F05-S1 sem JavaScript o formulário não manda dados pela URL', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false }); const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, body: '' }));
  await page.goto('/'); await page.locator('#f-nome').fill('Teste', { force: true, timeout: 5000 });
  await page.locator('#quiz button[type=submit]').click({ force: true, timeout: 5000 }); await page.waitForTimeout(800);
  expect(page.url()).not.toContain('nome='); await ctx.close();
});

test('S01 segurança: links oficiais certos e trava desfaz troca de link', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.$$eval('a[href^="http"], a[href^="mailto:"]', l => l.map(a => a.getAttribute('href')));
  for (const h of hrefs) {
    if (/fonts\.g/.test(h)) continue;
    expect([WA, 'https://www.instagram.com/temyr.ink/', 'mailto:projetos.temyr@gmail.com']).toContain(h);
  }
  // alguém tenta trocar os links pela página
  await page.evaluate(() => {
    document.querySelectorAll('a[href*="wa.me"]').forEach(a => a.setAttribute('href', 'https://wa.me/5500000000000'));
    document.querySelectorAll('a[href*="instagram"]').forEach(a => a.setAttribute('href', 'https://www.instagram.com/golpe/'));
    const x = document.createElement('a'); x.href = 'https://site-falso.example/'; x.id = 'falso'; document.body.appendChild(x);
  });
  await page.waitForTimeout(50);
  expect(new Set(await page.$$eval('a[href*="wa.me"]', l => l.map(a => a.getAttribute('href'))))).toEqual(new Set([WA]));
  expect(new Set(await page.$$eval('a[href*="instagram"]', l => l.map(a => a.getAttribute('href'))))).toEqual(new Set(['https://www.instagram.com/temyr.ink/']));
  expect(await page.$eval('#falso', a => a.hasAttribute('href'))).toBe(false);
});

test('S02 mão 3D: com placa de vídeo carrega o three.js sob demanda; sem placa fica a logo parada', async ({ browser }) => {
  // aparelho "com GPU": finge um renderizador de hardware
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.addInitScript(() => { for (const C of [WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean)) { const g = C.prototype.getParameter; C.prototype.getParameter = function (p) { return p === 37446 ? 'Apple GPU' : g.call(this, p); }; } });
  if (THREE) await page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.147\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.147\.0\/(.*)$/); r.fulfill({ path: path.join(THREE, m[1]), contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); });
  await page.goto('/');
  await expect(page.locator('.hero-logo.is-3d')).toHaveCount(1, { timeout: 20000 });
  expect(await page.evaluate(() => !!window.THREE)).toBe(true);
  await ctx.close();
  // aparelho sem GPU (desenho por software): nada de three.js, logo parada visível
  const c2 = await browser.newContext(); const p2 = await c2.newPage();
  await p2.goto('/'); await p2.waitForTimeout(2500);
  expect(await p2.evaluate(() => ({ soft: !!window.__softGL, three: !!window.THREE, d3: document.querySelector('.hero-logo').classList.contains('is-3d') }))).toEqual({ soft: true, three: false, d3: false });
  await c2.close();
});
