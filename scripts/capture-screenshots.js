const { chromium } = require('playwright');
const path = require('path');

const OUT = path.join(__dirname, '../public/screenshots');

const sites = [
  { name: 'spynsee', url: 'https://spynsee.com/', wait: 4000, viewport: { width: 1440, height: 900 } },
  { name: 'recharge-city', url: 'https://recharge.city/', wait: 8000, waitUntil: 'domcontentloaded', viewport: { width: 1440, height: 900 } },
  { name: 'fujiprod', url: 'https://fujiprod.com/', wait: 4000, viewport: { width: 1440, height: 900 } },
  { name: 'pgrt-11', url: 'https://pgrt-11.ru/', wait: 4000, viewport: { width: 1440, height: 900 } },
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ deviceScaleFactor: 2 });

  for (const site of sites) {
    const page = await context.newPage();
    await page.setViewportSize(site.viewport);
    try {
      await page.goto(site.url, { waitUntil: site.waitUntil || 'networkidle', timeout: 60000 });
      await page.waitForTimeout(site.wait);
      await page.screenshot({
        path: path.join(OUT, `${site.name}.png`),
        fullPage: false,
      });
      console.log(`✓ ${site.name}`);
    } catch (e) {
      console.error(`✗ ${site.name}:`, e.message);
    }
    await page.close();
  }

  // Telegram bot preview page (mock UI screenshot via HTML)
  const tgPage = await context.newPage();
  await tgPage.setViewportSize({ width: 390, height: 844 });
  await tgPage.setContent(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0e1621;color:#fff;height:844px;overflow:hidden}
  .header{background:#17212b;padding:12px 16px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #0e1621}
  .avatar{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;align-items:center;justify-content:center;font-size:20px}
  .name{font-weight:600;font-size:16px}.sub{font-size:13px;color:#6ab3f3}
  .chat{padding:16px;display:flex;flex-direction:column;gap:12px;height:calc(100% - 60px);overflow:hidden}
  .msg{max-width:85%;padding:10px 14px;border-radius:12px;font-size:15px;line-height:1.4}
  .bot{background:#182533;align-self:flex-start;border-bottom-left-radius:4px}
  .user{background:#2b5278;align-self:flex-end;border-bottom-right-radius:4px}
  .img-preview{width:100%;height:180px;border-radius:8px;margin-top:8px;background:linear-gradient(135deg,#1a1a2e,#16213e,#0f3460);display:flex;align-items:center;justify-content:center;font-size:48px}
  .time{font-size:11px;color:#6c7883;margin-top:4px;text-align:right}
  .input-bar{position:absolute;bottom:0;left:0;right:0;background:#17212b;padding:10px 16px;display:flex;gap:8px;align-items:center}
  .input{flex:1;background:#242f3d;border:none;border-radius:20px;padding:10px 16px;color:#fff;font-size:15px}
  .send{width:36px;height:36px;border-radius:50%;background:#5288c1;display:flex;align-items:center;justify-content:center}
</style></head><body>
  <div class="header">
    <div class="avatar">🎨</div>
    <div><div class="name">VISION AI</div><div class="sub">bot</div></div>
  </div>
  <div class="chat">
    <div class="msg user">Выдай доступ к Midjourney<div class="time">14:32</div></div>
    <div class="msg bot">✅ Подписка активна. Ваш ключ и инструкция ниже.<div class="time">14:32</div></div>
    <div class="msg user">/tools<div class="time">14:33</div></div>
    <div class="msg bot">Доступные AI-инструменты: генерация изображений, код-ассистент, LLM-чат, OCR<div class="time">14:33</div></div>
  </div>
  <div class="input-bar"><div class="input">Message</div><div class="send">➤</div></div>
</body></html>`);
  await tgPage.waitForTimeout(500);
  await tgPage.screenshot({ path: path.join(OUT, 'visionai-bot.png') });
  console.log('✓ visionai-bot');
  await tgPage.close();

  await browser.close();
  console.log('Done!');
})();
