/* Real browser checks; install Playwright + Chromium separately (see README). */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const os=require('node:os');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const entry=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;

test('offline studio opens all nine experiences, exports a letter and fits on mobile', {timeout:120000}, async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.NINE_PETALS_CHROMIUM?{executablePath:process.env.NINE_PETALS_CHROMIUM}:{})});
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'nine-petals-'));
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce',acceptDownloads:true});
    const errors=[],remote=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
    await page.goto(entry);assert.equal(await page.locator('.experience-card').count(),9);
    for(let i=0;i<9;i++){await page.locator('.experience-card').nth(i).click();await page.locator('.petal-stage').waitFor();assert.equal(await page.locator('.editor-panel').count(),1);await page.getByRole('button',{name:'All experiences'}).click();}
    await page.getByRole('button',{name:/Unwritten Letter/}).click();
    const message='<script>window.bad=1</script> For you.';
    await page.locator('textarea[name=message]').fill(message);
    await page.waitForTimeout(300);
    await page.getByRole('button',{name:'Open the letter'}).click();
    assert.ok((await page.locator('.letter-paper').innerText()).includes(message));
    const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download HTML'}).click();const dl=await pending;
    const out=path.join(folder,'letter.html');await dl.saveAs(out);
    const recipient=await browser.newPage({reducedMotion:'reduce'});recipient.on('pageerror',e=>errors.push(e.message));recipient.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
    await recipient.goto(pathToFileURL(out).href);await recipient.getByRole('button',{name:'Open the letter'}).click();
    assert.ok((await recipient.locator('.letter-paper').innerText()).includes(message));assert.equal(await recipient.evaluate(()=>window.bad),undefined);
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await page.getByRole('button',{name:'All experiences'}).click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);
  }finally{await browser.close();await fs.rm(folder,{recursive:true,force:true});}
});
