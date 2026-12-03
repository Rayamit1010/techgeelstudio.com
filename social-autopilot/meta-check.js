const fs = require("node:fs");
const { resolveTargets, describeMetaError, formatMetaDiagnostic } = require("./meta-targets");

async function check(env = process.env, resolve = resolveTargets) {
  const instagram = env.SKIP_INSTAGRAM !== "1";
  try {
    const info = await resolve(env.FB_TOKEN, env.FB_PAGE_NAME || "techgeekstudio", {
      pageId: env.FB_PAGE_ID, includeInstagram: instagram,
    });
    return {
      facebook: "Page verified for lookup",
      instagram: !instagram ? "Not requested" : info.igUserId ? "Linked account verified for lookup" : formatMetaDiagnostic(info.instagramIssue),
      ok: !instagram || Boolean(info.igUserId),
    };
  } catch (e) {
    return { facebook: formatMetaDiagnostic(describeMetaError(e)), instagram: instagram ? "Not checked" : "Not requested", ok: false };
  }
}
if (require.main === module) {
  check().then(result => {
    const report = [
      "## Meta account check (read-only)",
      "Facebook: " + result.facebook,
      "Instagram: " + result.instagram,
      "No media uploaded, no posts created. A successful lookup does not prove publish permissions.",
    ].join("\n\n") + "\n";
    console.log(report);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
    if (!result.ok) process.exitCode = 1;
  }).catch(() => { console.error("Could not complete the Meta account check."); process.exitCode = 1; });
}
module.exports = { check };
