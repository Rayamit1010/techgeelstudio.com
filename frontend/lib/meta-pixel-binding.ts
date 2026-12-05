/** Public browser identifier, verified in Events Manager for TechGeekStudio's domain. */
const STUDIO_META_DATASET = "2255321545025944";

export function isStudioWebsiteHost(host: string): boolean {
  return host.toLowerCase() === "techgeekstudio.com" || host.toLowerCase() === "www.techgeekstudio.com";
}

export function resolveStudioMetaPixel(siteUrl: string, configuredId: string): string {
  try {
    const url = new URL(siteUrl);
    if (url.protocol !== "https:" || !isStudioWebsiteHost(url.hostname)) return "";
    // Fail closed rather than routing production events to an unexpected dataset.
    const id = configuredId.trim();
    return !id || id === STUDIO_META_DATASET ? STUDIO_META_DATASET : "";
  } catch { return ""; }
}
