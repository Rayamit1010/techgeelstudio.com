const baseUrl = (process.env.SMOKE_BASE_URL || 'https://techgeekstudio.com').replace(/\/$/, '');
const maxMs = Number(process.env.SMOKE_MAX_MS || 5000);
const checks = [
  '/',
  '/sitemap.xml',
  '/api/health',
  '/services/ai-search-visibility/',
];

let failed = false;
for (const path of checks) {
  const started = performance.now();
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      headers: { 'user-agent': 'TechGeekStudio-production-smoke/1.0' },
      redirect: 'manual',
    });
    const elapsed = Math.round(performance.now() - started);
    const body = await response.text();
    const isHealth = path === '/api/health';
    const healthyBody = !isHealth || body.includes('"status":"ok"');
    const healthy = response.status === 200 && healthyBody && elapsed <= maxMs;
    console.log(`${healthy ? 'OK' : 'FAIL'} ${path} ${response.status} ${elapsed}ms`);
    if (!healthy) failed = true;
  } catch (error) {
    failed = true;
    console.error(`FAIL ${path} ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failed) process.exitCode = 1;
