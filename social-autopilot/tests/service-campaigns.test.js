const test = require('node:test');
const assert = require('node:assert/strict');
const { serviceTopic, campaignFor, SERVICES, CONTACT } = require('../service-campaigns');
const { composeCreative, renderServiceReel } = require('../render');
const { buildReel } = require('../video');

test('buyer campaigns clearly identify service, audience and enquiry route without results claims', () => {
  for (const key of Object.keys(SERVICES)) for (const buyer of ['b2b','b2c']) {
    const topic = serviceTopic(key,buyer), copy = JSON.stringify(topic), before = copy;
    const campaign = campaignFor(topic);
    assert.ok(campaign.service && campaign.industry && campaign.scope);
    assert.equal(campaign.url, CONTACT);
    assert.match(topic.subtext,/TechGeekStudio:/);
    assert.doesNotMatch(copy,/\bguarantee|\bROAS|\d+%|\bclient results\b(?!\.)/i);
    const closing = composeCreative(topic,{format:'carousel',slide:4});
    const text = closing.blocks.flatMap(b=>b.lines).join(' ');
    assert.ok(text.includes(campaign.cta));
    assert.ok(text.includes('techgeekstudio.com/contact'));
    assert.ok(text.includes(campaign.scope));
    assert.equal(JSON.stringify(topic),before);
  }
  assert.equal(campaignFor({campaignKey:'__proto__',buyerAudience:'b2b'}),null);
  assert.throws(()=>serviceTopic('toString','b2b'),/Unknown/);
  assert.throws(()=>serviceTopic('seo','unknown'),/Unknown/);
  assert.equal(campaignFor({category:'SEO'}),null);
});

test('service Reel reveals nodes progressively and stays within bounded custom timing', async t => {
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tgs-service-reel-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const topic=serviceTopic('automation','b2b');
  const a=composeCreative(topic,{format:'reel',slide:1,reveal:1});
  const b=composeCreative(topic,{format:'reel',slide:1,reveal:3});
  assert.notEqual(a.svg,b.svg);
  assert.ok(a.blocks.flatMap(b=>b.lines).join(' ').includes('ILLUSTRATIVE PROCESS'));
  assert.throws(()=>composeCreative(topic,{format:'reel',reveal:0}),/Invalid/);
  const demo=await renderServiceReel(topic,dir);
  assert.equal(demo.paths.length,11);
  assert.ok(Math.abs(demo.sceneDurations.reduce((a,b)=>a+b,0)-22)<.01);
  for (const sceneDurations of [[1],demo.paths.map(()=>NaN),demo.paths.map(()=>15)]) {
    await assert.rejects(buildReel(demo.paths,path.join(dir,'invalid.mp4'),{sceneDurations}),/Invalid scene durations/);
  }
  const output=path.join(dir,'demo.mp4');
  await buildReel(demo.paths,output,{sceneDurations:demo.sceneDurations,steady:true});
  let details='';
  try { require('node:child_process').execFileSync(process.env.FFMPEG_BIN || require('ffmpeg-static'),['-i',output],{encoding:'utf8',stdio:'pipe'}); }
  catch(e) { details=String(e.stderr); }
  assert.match(details,/Duration: 00:00:22\.0/);
  assert.match(details,/1080x1920/);
  assert.match(details,/Audio: aac/);
  assert.ok(fs.statSync(output).size>10000);
});
