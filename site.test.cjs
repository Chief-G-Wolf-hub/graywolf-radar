'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const root = process.env.RADAR_TEST_DIR || __dirname;
const source = fs.readFileSync(path.join(root, 'site.js'), 'utf8');
class Element {
  constructor(tag) { this.tagName = tag; this.hidden = false; this.children = []; this.attributes = {}; this.value = ''; }
  set textContent(value) { this.value = String(value); this.children = []; }
  get textContent() { return this.value; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; this.value = ''; }
  setAttribute(key, value) { this.attributes[key] = value; }
}
async function run({status=200, networkError=false, items=[], hasPlans=false, hasDownload=false, jsonError=false}={}) {
  const download = new Element('a'); download.hidden=true; download.href='https://example.test/radar.apk';
  const downloadStatus = new Element('span'); downloadStatus.textContent='Coming soon';
  const plans = new Element('div');
  const nodes = {'#download': hasDownload ? download : null, '#download-status': hasDownload ? downloadStatus : null, '#plans': hasPlans ? plans : null};
  const requests = [];
  const context = {
    document: { querySelector: key => nodes[key] ?? null, createElement: tag => new Element(tag) },
    fetch: async (url, options) => {
      requests.push({url, options});
      if (networkError) throw new Error('network');
      return {ok: status >= 200 && status < 300, status, json: async () => { if (jsonError) throw new Error('JSON'); return items; }};
    },
    URL, Number,
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  return {download, downloadStatus, plans, requests};
}
const sample = (name, price, paymentLink) => ({name, description:'Plan description', price, paymentLink});
const links = card => card.children.filter(x=>x.tagName==='a');
const labels = card => card.children.map(x=>x.textContent);
test('plans HTML provides useful fallback without any script', () => {
  const html = fs.readFileSync(path.join(root,'plans.html'),'utf8');
  assert.match(html,/id="plans"[^>]*>\s*<p>[^<]*JavaScript[^<]*reload/i);
});
test('download HTML does not claim release status before JavaScript', () => {
  const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/id="download-status"[^>]*>[^<]*not checked/i);
});
test('200 exposes download', async () => { const r=await run({hasDownload:true}); assert.equal(r.download.hidden,false); assert.equal(r.downloadStatus.hidden,false); assert.equal(r.downloadStatus.textContent,'Download available'); assert.equal(r.downloadStatus.className,'sr-only'); assert.equal(r.requests[0].options.method,'HEAD'); });
test('404 alone says coming soon', async () => { const r=await run({hasDownload:true,status:404}); assert.equal(r.download.hidden,true); assert.equal(r.downloadStatus.textContent,'Coming soon'); });
for (const status of [403,405,503]) test(`HTTP ${status} requests retry`, async () => {const r=await run({hasDownload:true,status});assert.equal(r.download.hidden,true);assert.match(r.downloadStatus.textContent,/retry/i);});
test('network failure requests retry', async () => {const r=await run({hasDownload:true,networkError:true});assert.equal(r.download.hidden,true);assert.match(r.downloadStatus.textContent,/retry/i);});
test('checkout suppressed when price absent or whitespace', async () => {const r=await run({hasPlans:true,items:[sample('A','','https://example.test/a'),sample('B','  ','https://example.test/b')]});for(const card of r.plans.children){assert.equal(links(card).length,0);assert.equal(labels(card).filter(x=>x==='Contact us').length,1);}});
test('each valid checkout link has distinct accessible name', async () => {const r=await run({hasPlans:true,items:[sample('Pro','$10','https://example.test/pro'),sample('Business','$20','https://example.test/b')]});assert.equal(links(r.plans.children[0])[0].attributes['aria-label'],'Get started: Pro');assert.equal(links(r.plans.children[1])[0].attributes['aria-label'],'Get started: Business');});
test('invalid, insecure, credential-bearing, and missing URLs stay contact only', async () => {const items=['','not-a-url','http://example.test','javascript:alert(1)','https://user:pass@example.test'].map((u,i)=>sample('Plan '+i,'$10',u));const r=await run({hasPlans:true,items});for(const card of r.plans.children){assert.equal(links(card).length,0);assert.ok(labels(card).includes('Contact us'));}});
test('zero numeric price is valid',async()=>{const r=await run({hasPlans:true,items:[sample('Free',0,'https://example.test/free')]});assert.equal(links(r.plans.children[0]).length,1);});
test('plans HTTP failure, network failure and malformed JSON show recovery guidance',async()=>{for(const opts of [{status:503},{networkError:true},{jsonError:true},{items:{}},{items:[]},{items:[null]}]){const r=await run({hasPlans:true,...opts});assert.match(r.plans.textContent,/reload to retry/i);}});
test('editable plans render with or without checkout details',async()=>{const items=JSON.parse(fs.readFileSync(path.join(root,'plans.json'),'utf8'));const r=await run({hasPlans:true,items});assert.equal(r.plans.children.length,items.length);for(const [i,card] of r.plans.children.entries()){assert.ok(labels(card).includes(items[i].name.trim()));const checkout=links(card);if(checkout.length){assert.equal(checkout.length,1);assert.equal(checkout[0].attributes['aria-label'],`Get started: ${items[i].name.trim()}`);}else{assert.ok(labels(card).includes('Contact us'));}}});
test('preview is bound to loopback and launch contact setup is documented',()=>{const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');assert.match(readme,/http\.server --bind 127\.0\.0\.1/);assert.match(readme,/owner-approved public contact channel/);});
test('download status is visually hidden, not removed from accessibility tree',()=>{const css=fs.readFileSync(path.join(root,'style.css'),'utf8');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(css,/\.sr-only\{[^}]*clip-path:inset\(50%\)/);assert.match(html,/id="download-status" role="status"/);});
