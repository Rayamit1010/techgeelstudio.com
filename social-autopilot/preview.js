// Offline creative review: no provider calls, uploads or publishing.
const fs = require("fs");
const path = require("path");
const { upcomingEvents } = require("./editorial");
const { fallbackTopic, platformCaptions, qualityIssues } = require("./content-quality");
const { renderPost, renderCarousel, renderReelScenes } = require("./render");
const { buildReel } = require("./video");
async function preview({ date = new Date(), output = "preview", video = false } = {}) {
  const dir = path.resolve(output); fs.mkdirSync(dir, { recursive: true });
  const event = upcomingEvents(date).find(e => e.daysAway <= 7);
  const topic = fallbackTopic([], { date, event });
  const issues = qualityIssues(topic);
  if (issues.length) throw new Error(issues.join("; "));
  topic.captions = platformCaptions(topic, date);
  await renderPost(topic, path.join(dir, "cover.jpg"));
  await renderCarousel(topic, path.join(dir, "carousel"));
  const scenes = await renderReelScenes(topic, path.join(dir, "reel-scenes"));
  if (video) await buildReel(scenes, path.join(dir, "reel.mp4"));
  fs.writeFileSync(path.join(dir, "content.json"), JSON.stringify(topic, null, 2));
  return dir;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  const value = name => args[args.indexOf(name) + 1];
  const date = args.includes("--date") ? new Date(value("--date") + "T12:00:00Z") : new Date();
  preview({ date, output: args.includes("--output") ? value("--output") : "preview", video: args.includes("--video") })
    .then(dir => console.log("Offline preview:", dir)).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { preview };
