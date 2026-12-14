import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const require=createRequire(import.meta.url);
const playwright=require('playwright');
const browser=await playwright.chromium.launch();
console.log('Playwright / Chromium',browser.version());
try {
 if(process.argv[2]!=='--smoke') {
   mkdirSync('screenshots',{recursive:true});
   const {run}=await import('./scenarios.mjs');
   await run(browser,process.argv[2]);
 }
} finally { await browser.close() }
