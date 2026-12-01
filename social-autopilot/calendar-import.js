// Offline calendar intake. No publisher, network calls, scheduling or approval writes.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const HEADERS = 'Content ID|Publish date|Week|Service|Buyer|Market / timezone|Format|Stage|Hook / headline|Production brief|Primary CTA|Primary channel|Adaptation|Story support|Primary-channel contact URL|Primary metric|Prep due|Status|Owner|Time hypothesis|Seasonal note|Review gate'.split('|');
const GATED = 'Gated — delivery/measurement verification';
const CHANNELS = ['instagram', 'facebook', 'linkedin', 'youtube', 'threads', 'x', 'pinterest'];
function parseCSV(input) {
  if (typeof input !== 'string' || Buffer.byteLength(input) > 2_000_000) throw new Error('Invalid or oversized CSV');
  const s = input.replace(/^\uFEFF/, '');
  const rows = []; let row = [], field = '', quoted = false, closed = false;
  const pushField = () => { row.push(field); field = ''; closed = false; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === ',') pushField();
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; pushRow(); }
    else if (closed) throw new Error('Unexpected text after quoted field');
    else if (c === '"') { if (field) throw new Error('Unexpected quote'); quoted = true; }
    else field += c;
  }
  if (quoted) throw new Error('Unterminated quoted field');
  if (field || row.length || closed) pushRow();
  return rows;
}
function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s;
}
function calendar(input) {
  const [header, ...rows] = parseCSV(input);
  if (!header || JSON.stringify(header) !== JSON.stringify(HEADERS)) throw new Error('Calendar header mismatch');
  if (!rows.length || rows.length > 1000) throw new Error('Calendar row count outside bounds');
  const ids = new Set(), dates = new Set(), months = {}, formats = {}, briefs = [];
  for (const [i, cells] of rows.entries()) {
    const fail = reason => { throw new Error('Calendar row ' + (i + 2) + ': ' + reason); };
    if (cells.length !== HEADERS.length) fail('column count mismatch');
    const r = Object.fromEntries(HEADERS.map((k, j) => [k, cells[j].trim()]));
    if (HEADERS.some(k => k !== 'Seasonal note' && !r[k])) fail('required field empty');
    const id = r['Content ID'], date = r['Publish date'], channel = r['Primary channel'].toLowerCase();
    if (!/^TGS-\d{3}$/.test(id) || ids.has(id)) fail('invalid or duplicate Content ID');
    if (!validDate(date) || dates.has(date) || !validDate(r['Prep due']) || r['Prep due'] > date) fail('invalid or duplicate date / prep deadline');
    if (!/^W\d{2}$/.test(r.Week) || !/^[a-z]+$/.test(r.Service) || !['Reel','Carousel','Founder / demonstration'].includes(r.Format) || !['Discover','Evaluate','Enquire'].includes(r.Stage)) fail('invalid brief fields');
    if (!['Planned', GATED].includes(r.Status)) fail('unexpected status; CSV cannot approve publishing');
    if (!CHANNELS.includes(channel)) fail('unsupported primary channel');
    const timezone = r['Market / timezone'].split(' / ').at(-1);
    if (!['Asia/Kolkata','America/Denver','Europe/London'].includes(timezone)) fail('unexpected timezone');
    let url; try { url = new URL(r['Primary-channel contact URL']); } catch { fail('invalid destination URL'); }
    const expected = { utm_source: channel, utm_medium: 'organic_social', utm_campaign: date.slice(0,7).replace('-','') + '_' + r.Week.toLowerCase() + '_' + r.Service, utm_content: id.toLowerCase() };
    if (url.origin !== 'https://techgeekstudio.com' || url.pathname !== '/contact/' || url.username || url.password || url.hash || [...url.searchParams].length !== 4 || Object.entries(expected).some(([k,v]) => url.searchParams.getAll(k).length !== 1 || url.searchParams.get(k) !== v)) fail('destination or attribution mismatch');
    ids.add(id); dates.add(date);
    months[date.slice(0,7)] = (months[date.slice(0,7)] || 0) + 1;
    formats[r.Format] = (formats[r.Format] || 0) + 1;
    briefs.push({ id, date, timezone, primaryChannel: channel, gate: r.Status === GATED ? 'delivery_measurement' : 'editorial_review', publishAllowed: false, revision: createHash('sha256').update(JSON.stringify(r)).digest('hex'), fields: r });
  }
  return { total: briefs.length, months, formats, gated: briefs.filter(b => b.gate === 'delivery_measurement').length, briefs };
}
function draftForDate(plan, date, channel) {
  if (!validDate(date)) throw new Error('Invalid date');
  const brief = plan.briefs.find(b => b.date === date);
  if (!brief) return null;
  const target = channel || brief.primaryChannel;
  if (!CHANNELS.includes(target)) throw new Error('Unsupported draft channel');
  const url = new URL(brief.fields['Primary-channel contact URL']);
  url.searchParams.set('utm_source', target);
  return { ...brief, draftChannel: target, contactUrl: url.href, publishAllowed: false, requiresApproval: true };
}
if (require.main === module) {
  try {
    const [file, date, channel, ...extra] = process.argv.slice(2);
    if (!file || extra.length || (channel && !date)) throw new Error('Usage: node calendar-import.js calendar.csv [YYYY-MM-DD [channel]]');
    const plan = calendar(fs.readFileSync(file, 'utf8'));
    const { briefs, ...summary } = plan;
    console.log(JSON.stringify(date ? draftForDate(plan, date, channel) : summary, null, 2));
  } catch (error) { console.error('Calendar import rejected:', error.message); process.exitCode = 1; }
}
module.exports = { HEADERS, parseCSV, calendar, draftForDate };
