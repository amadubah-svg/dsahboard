// Builds the dashboard data from the five trackers. Same logic as the Apps Script version.
const E0 = Date.UTC(2020, 0, 1);
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, '');
const acct = v => String(v == null ? '' : v).trim().replace(/\.0+$/, '');
function day(v) {
  if (v == null || v === '') return null;
  let t = null;
  if (typeof v === 'number') { if (v > 20000 && v < 80000) t = Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5; else return null; }
  else {
    const s = String(v); let m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (m) t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) t = Date.UTC(+m[3], +m[2] - 1, +m[1]);
  }
  return t == null ? null : Math.round((t - E0) / 864e5);
}
const num = v => { const x = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, '')); return isFinite(x) ? x : 0; };
const clean = (v, d) => { const s = String(v == null ? '' : v).trim(); return s === '' ? d : s; };
const sentence = s => { s = s.replace(/\s+/g, ' ').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : 'Other'; };
const action = v => { const a = clean(v, ''); if (!a) return 'Not recorded'; return /no[rt]\s+repaired/i.test(a) ? 'Not repaired nor replaced' : sentence(a); };
const dict = () => { const l = [], m = Object.create(null); return { l, id: s => (s in m ? m[s] : (m[s] = l.push(s) - 1)) }; };

const INST = { acc: ['Account Number'], reg: ['Registration Date (UTC)'], prov: ['Which Province ?', 'Province'], dist: ['Which District ?', 'District'], idate: ['Installation Date'], stat: ['Installation Status'], note: ['Comments'], late: ['14-Day Install Status'] };
const RAW = { acc: ['Account Number'], stat: ['Account Status'], reg: ['Registration Date (UTC)'], user: ['Registering User'], price: ['Unlock Price', 'Unlock Price (Le)'], paid: ['Total Paid', 'Total Paid (Le)'], group: ['Group Name'], prov: ['Which Province ?', 'Province'], dist: ['Which District ?', 'District'] };
const AFTER = { acc: ['Account #'], recv: ['Date Received'], prov: ['Which Province', 'Which Province ?', 'Province'], dist: ['Which District', 'Which District ?', 'District'], ms: ['Maintenance Status'], wr: ['Warranty Status'], issue: ['Issue Details'], days: ['Days with SC'], model: ['Product Discription', 'Product Description', 'Freezer Model', 'Product Type'], action: ['Maintenance Action Taken'] };

async function readTab(reader, id, name, wanted) {
  const head = (await reader.header(id, name)).slice(0, 80).map(norm);
  const pos = {}; let maxc = 0;
  Object.keys(wanted).forEach(k => {
    const i = wanted[k].map(norm).map(h => head.indexOf(h)).filter(i => i >= 0)[0];
    pos[k] = i == null ? -1 : i; if (i != null && i + 1 > maxc) maxc = i + 1;
  });
  const rows = maxc ? await reader.rows(id, name, maxc) : [];
  return { rows, pos };
}
const cell = (t, r, k) => { const i = t.pos[k]; const v = i >= 0 ? r[i] : ''; return v == null ? '' : v; };

async function buildData(reader, sources) {
  const P = sources.map(s => s.product);
  const MD = dict(), PR = dict(), DI = dict(), SH = dict(), ST = dict(), MS = dict(), WR = dict(), IS = dict(), MO = dict(), AC = dict(), RS = dict();
  const S = [], F = [], I = [];
  const loaded = await Promise.all(sources.map(async src => {
    const [inst, raw, after] = await Promise.all([
      src.install ? readTab(reader, src.id, src.install, INST) : null,
      readTab(reader, src.id, src.raw, RAW),
      readTab(reader, src.id, src.after, AFTER)
    ]);
    return { inst, raw, after };
  }));
  sources.forEach((src, p) => {
    const { inst: it, raw: t, after: f } = loaded[p];
    const inst = {};
    if (it) it.rows.forEach(r => {
      const a = acct(cell(it, r, 'acc')); if (!a) return;
      const done = /^done$/i.test(String(cell(it, r, 'stat')).trim());
      const dist = clean(cell(it, r, 'dist'), '');
      inst[a] = { prov: clean(cell(it, r, 'prov'), ''), dist, done };
      let note = clean(cell(it, r, 'note'), ''); if (/^none$/i.test(note) || /^[\d.]+$/.test(note)) note = '';
      const idt = day(cell(it, r, 'idate')), rg = day(cell(it, r, 'reg'));
      I.push([p, rg == null ? -1 : rg, done && idt != null ? idt : -1, done ? 1 : 0, done ? -1 : RS.id(note ? sentence(note) : 'No reason recorded'),
        /^late/i.test(String(cell(it, r, 'late')).trim()) ? 1 : 0, DI.id(dist || 'Unknown')]);
    });
    t.rows.forEach(r => {
      const a = acct(cell(t, r, 'acc')), d = day(cell(t, r, 'reg'));
      if (!a || d == null) return;
      const i = inst[a];
      const prov = clean(cell(t, r, 'prov'), i && i.prov ? i.prov : 'Unknown'), dist = clean(cell(t, r, 'dist'), i && i.dist ? i.dist : 'Unknown');
      const model = clean(cell(t, r, 'group'), 'Unknown').replace(/^[A-Za-z]{2}_/, '').split(' | ')[0].trim();
      const shop = clean(cell(t, r, 'user'), 'Unknown').replace(/\s*\([^)]*\)\s*$/, '');
      S.push([p, MD.id(model), d, PR.id(prov), DI.id(dist), SH.id(shop), ST.id(clean(cell(t, r, 'stat'), 'Unknown')),
        Math.round(num(cell(t, r, 'price')) / 1000), Math.round(num(cell(t, r, 'paid')) / 1000), i ? (i.done ? 1 : 2) : 0]);
    });
    f.rows.forEach(r => {
      const d = day(cell(f, r, 'recv')); if (d == null || !String(cell(f, r, 'acc')).trim()) return;
      let days = num(cell(f, r, 'days')); if (days < 0 || days > 3650) days = 0;
      F.push([p, d, PR.id(clean(cell(f, r, 'prov'), 'Unknown')), DI.id(clean(cell(f, r, 'dist'), 'Unknown')),
        MS.id(clean(cell(f, r, 'ms'), 'Unknown')), WR.id(clean(cell(f, r, 'wr'), 'Unknown')), IS.id(sentence(String(cell(f, r, 'issue')))), Math.round(days),
        MO.id(clean(cell(f, r, 'model'), 'Unknown').replace(/^[A-Za-z]{2}_/, '').split('|')[0].trim().replace(/^not in angaza$/i, 'Unknown')), AC.id(action(cell(f, r, 'action')))]);
    });
  });
  return { P, MD: MD.l, PR: PR.l, DI: DI.l, SH: SH.l, ST: ST.l, MS: MS.l, WR: WR.l, IS: IS.l, MO: MO.l, AC: AC.l, RS: RS.l, S, F, I, built: new Date().toISOString() };
}
module.exports = { buildData };
