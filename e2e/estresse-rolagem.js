// Teste de estresse: rola muito rápido pra frente e pra trás e mede se a tinta fica presa ou se o carrossel aparece antes da troca de cor.
// Uso: (cd e2e && PORT=8769 node server.js &) ; node e2e/estresse-rolagem.js
const pw=require('playwright');
(async()=>{const b=await pw.chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [n,o] of [['android',{...pw.devices['Pixel 7'],deviceScaleFactor:1}],['iphone',{...pw.devices['iPhone 13'],deviceScaleFactor:1}],['computador',{viewport:{width:1280,height:800}}]]){
const c=await b.newContext(o);const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
await p.route(/fonts\.(googleapis|gstatic)\.com/, r=>r.fulfill({status:200,body:''}));
await p.goto('http://127.0.0.1:8769/');await p.waitForTimeout(3000);
await p.evaluate(()=>{window.__m={floodLong:0,carroselEscuro:0,maxFlood:0};let fs=0;(function f(t){const fl=getComputedStyle(document.getElementById('flood')).visibility==='visible';
  if(fl){ if(!fs) fs=t; window.__m.maxFlood=Math.max(window.__m.maxFlood,t-fs); } else fs=0;
  const w=document.getElementById('trabalhos').getBoundingClientRect(); const vis=w.top<innerHeight*0.6&&w.bottom>0;
  if(vis&&!document.documentElement.classList.contains('concrete')) window.__m.carroselEscuro++;
  requestAnimationFrame(f)})(performance.now());});
const y=await p.evaluate(()=>document.getElementById('ideia').getBoundingClientRect().top+scrollY);
const fling=(d,steps)=>p.evaluate(([d,steps])=>new Promise(r=>{let i=0;(function f(){scrollBy(0,d);if(++i<steps)requestAnimationFrame(f);else r();})();}),[d,steps]);
await p.evaluate(y=>scrollTo(0,y),y); await p.waitForTimeout(300);
for(let k=0;k<4;k++){ await fling(320,14); await p.waitForTimeout(200); await fling(-320,14); await p.waitForTimeout(200); }
await fling(320,16); await p.waitForTimeout(3000);
const m=await p.evaluate(()=>({...window.__m, maxFlood:Math.round(window.__m.maxFlood), concrete:document.documentElement.classList.contains('concrete'), flood:getComputedStyle(document.getElementById('flood')).visibility}));
console.log(n,JSON.stringify(m),err.slice(0,2)); await c.close();}
await b.close();})();
