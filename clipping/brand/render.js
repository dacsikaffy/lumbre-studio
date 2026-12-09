const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({deviceScaleFactor:1, viewport:{width:1600,height:1100}});
  await pg.goto('file://' + __dirname + '/logo.html'); await pg.evaluate(() => document.fonts.ready);
  for (const [id, bg] of [['avatar',false],['wordmark',false]]) {
    await pg.evaluate(i => { document.querySelectorAll('.art').forEach(e => e.style.display = e.id===i?'block':'none'); }, id);
    await pg.waitForTimeout(200);
    await pg.locator('#'+id).screenshot({ path: `${id}.png`, omitBackground: bg });
  }
  await b.close();
})();
