// Offline buyer-facing campaign samples. No content providers or publication.
const fs = require('fs');
const path = require('path');
const { serviceTopic, SERVICES } = require('./service-campaigns');
const { renderPost, renderCarousel, renderReelScenes, renderServiceReel } = require('./render');
const { buildReel } = require('./video');
async function campaignPreview({ output = 'campaign-preview', service = 'automation', audience = 'b2b', video = false } = {}) {
  const dir = path.resolve(output); fs.mkdirSync(dir, { recursive: true });
  const topic = serviceTopic(service, audience);
  await renderPost(topic, path.join(dir, 'cover.jpg'), 0);
  await renderCarousel(topic, path.join(dir, 'carousel'), 0);
  await renderReelScenes(topic, path.join(dir, 'reel'), 0);
  const demo = await renderServiceReel(topic, path.join(dir, 'motion-frames'));
  if (video) await buildReel(demo.paths, path.join(dir, 'reel-preview.mp4'), { sceneDurations: demo.sceneDurations, steady: true });
  const campaigns = [];
  for (const key of Object.keys(SERVICES)) for (const buyer of ['b2b','b2c']) {
    const sample = serviceTopic(key, buyer);
    const filename = key + '-' + buyer + '.jpg';
    await renderPost(sample, path.join(dir, filename), 0);
    campaigns.push({ service: key, audience: buyer, topic: sample, file: filename });
  }
  fs.writeFileSync(path.join(dir,'campaigns.json'), JSON.stringify(campaigns,null,2));
  fs.writeFileSync(path.join(dir,'topic.json'), JSON.stringify(topic,null,2));
  fs.writeFileSync(path.join(dir,'timeline.json'), JSON.stringify(demo.frames,null,2));
  return dir;
}
if (require.main === module) {
  const args = process.argv.slice(2), value = flag => args[args.indexOf(flag)+1];
  campaignPreview({ output: args.includes('--output') ? value('--output') : undefined,
    service: args.includes('--service') ? value('--service') : undefined,
    audience: args.includes('--audience') ? value('--audience') : undefined, video: args.includes('--video') })
    .then(dir => console.log('Offline campaign preview:',dir)).catch(e => { console.error(e.message); process.exitCode=1; });
}
module.exports = { campaignPreview };
