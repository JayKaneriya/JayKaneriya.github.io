// Builds both CV PDFs from their HTML pages: node generate-pdf.js
const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const CVS = [
  ["cv-doc.html", "Jay_Kaneriya_CV_2026.pdf"],
  ["cv-ai.html", "Jay_Kaneriya_CV_AI.pdf"], // plain version for ATS
];

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  for (const [html, pdf] of CVS) {
    const page = await browser.newPage();
    await page.goto("file://" + path.resolve(html), { waitUntil: "networkidle0", timeout: 30000 });
    // Page size, margins and hidden toolbars come from each page's print styles.
    await page.pdf({ path: pdf, printBackground: true, preferCSSPageSize: true });
    await page.close();
    console.log(`${pdf} (${Math.round(fs.statSync(pdf).size / 1024)} KB)`);
  }
  await browser.close();
})().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
