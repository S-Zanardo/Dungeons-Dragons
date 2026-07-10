const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000');
  await page.waitForSelector('.text-white.text-xs', { timeout: 10000 }).catch(() => {});
  const text = await page.evaluate(() => {
    const el = document.querySelector('.text-white.text-xs');
    return el ? el.innerText : 'not found';
  });
  console.log('Result:', text);
  await browser.close();
})();
