// Explicitly authorized one-time demo. Uses a private journal, normal shared
// publisher lock and distinct media names; never overwrites daily records.
const fs = require("fs"), path = require("path"), os = require("os");
const { run, runtime } = require("./index");
const { validDate, localDate } = require("./editorial");
const { IDS } = require("./platform-adapters");

function demoTopic() {
  return {
    headline: "DEMO: Test Your Website Enquiry Journey", hook: "DEMO POST: Check the path from enquiry to reply",
    category: "Agent Demo", subtext: "TechGeekStudio Social Media Agent test",
    points: ["Submit a realistic test enquiry", "Check the inbox and CRM record", "Confirm the reply reaches you"],
    caption: "DEMO POST — testing TechGeekStudio's Social Media Agent. This is a demonstration, not a client result. A form submission alone does not confirm email delivery: check the inbox, CRM record and reply.",
    cta: "Demo post for review", pillar: "educational", _source: "demo",
  };
}
function demoHistory(file, base) {
  return {
    ...base,
    load: () => {
      try { const data = JSON.parse(fs.readFileSync(file, "utf8")); if (!Array.isArray(data)) throw new Error(); return data; }
      catch (error) { if (error.code === "ENOENT") return []; throw new Error("Demo history unreadable; reconcile before retry"); }
    },
    save: list => {
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
      const temporary = file + ".tmp";
      fs.writeFileSync(temporary, JSON.stringify(list, null, 2), { mode: 0o600 });
      fs.renameSync(temporary, file); return true;
    },
  };
}
async function demo({ env = process.env, deps, output, stateDir = path.join(os.homedir(), ".tgs-social-demos") } = {}) {
  const id = env.SOCIAL_DEMO_ID, date = env.SOCIAL_DEMO_DATE;
  if (env.SOCIAL_DEMO_APPROVED !== "1" || !/^[a-z0-9-]{1,60}$/.test(id || "") || !validDate(date)) throw new Error("An approved demo ID and valid fixed date are required");
  if (!env.LOCAL_SOCIAL_DIR) throw new Error("Run the demo on the deployed host with its normal social storage");
  const state = path.join(stateDir, id + ".json");
  const base = deps || runtime();
  const history = demoHistory(state, base.history);
  const now = new Date(date + "T12:00:00Z");
  const wrapped = { ...base, history,
    collectContext: async () => ({ date: localDate(now), timezone: "Asia/Kolkata", trends: [], events: [], feeds: [] }),
    pillarForToday: () => ({ key: "authority" }), getTodayTopic: async () => demoTopic(),
    // Do not replace today's dashboard campaign with a test campaign.
    dashboard: { record: async () => ({ ok: true, detail: "demo recorded separately" }) },
    uploadImage: (file, name) => base.uploadImage(file, name.replace(/^daily-/, "demo-" + id + "-")),
  };
  let failure = null;
  try { await run({ env, now, deps: wrapped }); } catch (error) { failure = error; }
  const record = history.load()[0];
  const result = { demoId: id, date, platformResults: record?.platformResults || {}, ids: {}, links: {}, error: failure ? String(failure.message).slice(0, 180) : null };
  for (const [platform, field] of Object.entries(IDS)) if (record?.[field]) result.ids[platform] = record[field];
  if (result.ids.youtube) result.links.youtube = "https://www.youtube.com/watch?v=" + encodeURIComponent(result.ids.youtube);
  if (result.ids.twitter) result.links.twitter = "https://x.com/i/web/status/" + encodeURIComponent(result.ids.twitter);
  if (result.ids.linkedin) result.links.linkedin = "https://www.linkedin.com/feed/update/" + encodeURIComponent(result.ids.linkedin) + "/";
  // Read actual Meta permalinks using the existing account credentials.
  if (!deps && (result.ids.facebook || result.ids.instagram)) {
    try {
      const targets = await base.resolveTargets(env.FB_TOKEN, env.FB_PAGE_NAME || "techgeekstudio");
      for (const platform of ["facebook", "instagram"]) if (result.ids[platform]) {
        const field = platform === "facebook" ? "permalink_url" : "permalink";
        const url = new URL("https://graph.facebook.com/v21.0/" + encodeURIComponent(result.ids[platform]));
        url.searchParams.set("fields", field); url.searchParams.set("access_token", targets.pageToken);
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        const data = await response.json();
        if (response.ok && /^https:\/\//.test(data[field] || "")) result.links[platform] = data[field];
      }
    } catch { /* IDs and independent outcomes remain available for reconciliation. */ }
  }
  if (output) fs.writeFileSync(output, JSON.stringify(result, null, 2), { mode: 0o600 });
  if (failure) { const error = new Error("Demo has failed or unconfirmed platforms; inspect the saved result before retry"); error.result = result; throw error; }
  return result;
}
if (require.main === module) demo({ output: process.env.SOCIAL_DEMO_OUTPUT }).then(result => console.log(JSON.stringify(result))).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { demo, demoHistory, demoTopic };
