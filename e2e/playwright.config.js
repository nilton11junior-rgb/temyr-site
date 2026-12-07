// Testes de ponta a ponta do site TEMYR. Servidor local aplica os mesmos cabeçalhos do vercel.json (CSP inclusa).
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: '.', timeout: 60000, retries: 0, workers: 1, reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:8769', launchOptions: { args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] } },
  webServer: { command: 'PORT=8769 node server.js', url: 'http://127.0.0.1:8769', reuseExistingServer: true },
  projects: [
    { name: 'computador', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
  ],
});
