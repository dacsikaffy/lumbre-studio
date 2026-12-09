const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:1600,height:1100}});
  await pg.goto('file://' + __dirname + '/logos2.html'); await pg.evaluate(() => document.fonts.ready);
  for (const [id, out] of [['ns-avatar','noskip/avatar.png'],['ns-wordmark','noskip/wordmark.png'],['sl-avatar','shortcut/avatar.png'],['sl-wordmark','shortcut/wordmark.png']]) {
    await pg.evaluate(i => { document.querySelectorAll('.art').forEach(e => e.style.display = e.id===i?'block':'none'); }, id);
    await pg.waitForTimeout(150); await pg.locator('#'+id).screenshot({ path: out });
  }
  await b.close();
})();
