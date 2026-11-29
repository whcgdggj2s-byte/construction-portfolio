(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ValueModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const meta = {
    project: 26, schema: 'sultan-value-studio-v1',
    title: 'Riyadh Logistics Park', subtitle: 'Pavement Value Engineering Studio',
    slug: '26-riyadh-pavement-value-engineering', budget: 150,
    owner: 'Sultan Mohsen Alwajeeh',
    url: 'https://whcgdggj2s-byte.github.io/construction-portfolio/projects/26-riyadh-pavement-value-engineering/'
  };
  const optionMeta = {
    concrete: { name: 'Rigid concrete', short: 'Concrete', color: '#6651df', letter: 'A', description: 'Slab-based concept. Inspect its renewal and delivery assumptions.', pending: 'Operator maintenance acceptance', pattern: 'slab' },
    asphalt: { name: 'Heavy-duty asphalt', short: 'Asphalt', color: '#087e8b', letter: 'B', description: 'Surface-course concept. Inspect its upkeep and delivery assumptions.', pending: 'Trial area and operator maintenance acceptance', pattern: 'aggregate' },
    blocks: { name: 'Concrete block paving', short: 'Block paving', color: '#d3542f', letter: 'C', description: 'Modular paving concept. Inspect its evidence and repair assumptions.', pending: 'Trial area, settlement review and operator maintenance acceptance', pattern: 'block' }
  };
  const defaults = {
    schema: meta.schema, project: 26,
    settings: { area: 18000, packageBudget: 8.1, years: 20, discountRate: 5, maxWeeks: 16, minEvidence: 80, maintenanceFactor: 100 },
    options: [
      { id: 'concrete', materials: 210, labour: 77, plant: 40, prelims: 23, annualRate: 4.5, renewalRate: 65, renewalInterval: 12, closureDays: 4, mobilisation: 3, installation: 8, curing: 2, handover: 1, evidence: 9 },
      { id: 'asphalt', materials: 155, labour: 36, plant: 55, prelims: 24, annualRate: 10, renewalRate: 110, renewalInterval: 6, closureDays: 6, mobilisation: 2, installation: 6, curing: 1, handover: 1, evidence: 8 },
      { id: 'blocks', materials: 155, labour: 88, plant: 35, prelims: 42, annualRate: 7, renewalRate: 75, renewalInterval: 8, closureDays: 3, mobilisation: 2, installation: 8, curing: 0, handover: 2, evidence: 7 }
    ]
  };
  const clone = x => JSON.parse(JSON.stringify(x));
  function keys(obj, expected, label) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj) || Object.keys(obj).sort().join('|') !== expected.slice().sort().join('|')) throw new Error(label + ': unrecognised or missing fields.');
  }
  function number(v, lo, hi, label, integer = false) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi || (integer && !Number.isInteger(v))) throw new Error(label + ': enter ' + (integer ? 'a whole number' : 'a number') + ' from ' + lo + ' to ' + hi + '.');
  }
  function validate(state) {
    keys(state, ['schema', 'project', 'settings', 'options'], 'Backup');
    if (state.schema !== meta.schema || state.project !== 26) throw new Error('This backup belongs to a different project or version. Use a project 26 backup.');
    keys(state.settings, Object.keys(defaults.settings), 'Scenario');
    const s = state.settings;
    number(s.area, 1, 1000000, 'Yard area', true);
    number(s.packageBudget, 0.01, 1000, 'Package allowance');
    number(s.years, 1, 40, 'Study period', true);
    number(s.discountRate, 0, 15, 'Real discount rate');
    number(s.maxWeeks, 1, 104, 'Construction deadline', true);
    number(s.minEvidence, 0, 100, 'Evidence screening threshold');
    number(s.maintenanceFactor, 0, 300, 'Maintenance cost factor');
    if (!Array.isArray(state.options) || state.options.length !== 3) throw new Error('Exactly three pavement options are required.');
    state.options.forEach((o, i) => {
      keys(o, Object.keys(defaults.options[i]), 'Option ' + (i + 1));
      if (o.id !== defaults.options[i].id) throw new Error('Option identity or order does not match this project.');
      ['materials', 'labour', 'plant', 'prelims', 'annualRate', 'renewalRate'].forEach(k => number(o[k], 0, 10000, optionMeta[o.id].short + ' ' + k));
      number(o.renewalInterval, 1, 40, 'Renewal interval', true);
      number(o.closureDays, 0, 60, 'Closure days per renewal', true);
      ['mobilisation', 'installation', 'curing', 'handover'].forEach(k => number(o[k], 0, 52, optionMeta[o.id].short + ' ' + k, true));
      if (o.mobilisation + o.installation + o.curing + o.handover < 1) throw new Error(optionMeta[o.id].short + ': construction duration must be at least one week.');
      number(o.evidence, 0, 10, 'Cleared evidence items', true);
    });
    return true;
  }
  function calculate(state) {
    validate(state);
    const s = state.settings, r = s.discountRate / 100, m = s.maintenanceFactor / 100;
    const options = state.options.map(o => {
      const unitRate = o.materials + o.labour + o.plant + o.prelims;
      const initial = s.area * unitRate / 1e6;
      const annual = s.area * o.annualRate / 1e6 * m;
      const renewal = s.area * o.renewalRate / 1e6 * m;
      const events = [];
      for (let year = o.renewalInterval; year < s.years; year += o.renewalInterval) events.push({ year, cost: renewal, pv: renewal / Math.pow(1 + r, year), closureDays: o.closureDays });
      let pvMaintenance = 0, pvRenewals = 0;
      const curve = [{ year: 0, annual: 0, renewal: 0, discounted: initial, cumulative: initial }];
      for (let year = 1; year <= s.years; year++) {
        const pvAnnual = annual / Math.pow(1 + r, year);
        const event = events.find(x => x.year === year);
        pvMaintenance += pvAnnual;
        pvRenewals += event ? event.pv : 0;
        curve.push({ year, annual, renewal: event ? event.cost : 0, discounted: pvAnnual + (event ? event.pv : 0), cumulative: initial + pvMaintenance + pvRenewals });
      }
      const weeks = o.mobilisation + o.installation + o.curing + o.handover;
      const evidencePct = o.evidence * 10;
      const gates = { budget: initial <= s.packageBudget + 1e-9, time: weeks <= s.maxWeeks, evidence: evidencePct >= s.minEvidence };
      return { ...clone(o), ...optionMeta[o.id], unitRate, initial, annual, renewal, pvMaintenance, pvRenewals, lifeCycle: initial + pvMaintenance + pvRenewals, weeks, evidencePct, events, closureDaysTotal: events.length * o.closureDays, curve, gates, eligible: Object.values(gates).every(Boolean) };
    });
    const cheapest = options.reduce((a, b) => a.initial <= b.initial ? a : b);
    const fastest = options.reduce((a, b) => a.weeks <= b.weeks ? a : b);
    const sorted = options.filter(o => o.eligible).sort((a, b) => a.lifeCycle - b.lifeCycle || a.weeks - b.weeks || a.id.localeCompare(b.id));
    const winner = sorted[0] || null;
    const ties = winner ? sorted.filter(o => Math.abs(o.lifeCycle - winner.lifeCycle) < 1e-8) : [];
    const saving = winner ? cheapest.lifeCycle - winner.lifeCycle : null;
    return { settings: clone(s), options, cheapest, fastest, winner, ties, saving, savingPct: winner && cheapest.lifeCycle > 0 ? saving / cheapest.lifeCycle * 100 : null };
  }
  const sensitivity = state => [0, 5, 10].map(rate => {
    const copy = clone(state); copy.settings.discountRate = rate;
    return { rate, result: calculate(copy) };
  });
  function toCSV(state) {
    const r = calculate(state);
    const rows = [
      ['Project', 26, meta.title, meta.subtitle],
      ['Data basis', 'Fictional portfolio simulation; concept screening only'],
      ['Area m2', state.settings.area, 'Study years', state.settings.years, 'Real discount rate %', state.settings.discountRate],
      ['Package allowance SAR M', state.settings.packageBudget, 'Deadline weeks', state.settings.maxWeeks, 'Minimum evidence %', state.settings.minEvidence, 'Maintenance factor %', state.settings.maintenanceFactor],
      ['Option', 'Initial SAR M', 'PV annual maintenance SAR M', 'PV renewals SAR M', 'Life-cycle SAR M', 'Weeks', 'Evidence %', 'Passes screening', 'Renewal closure days'],
      ...r.options.map(o => [o.name, o.initial, o.pvMaintenance, o.pvRenewals, o.lifeCycle, o.weeks, o.evidencePct, o.eligible ? 'Yes' : 'No', o.closureDaysTotal]),
      ['Recommendation', r.winner ? r.winner.name + (r.ties.length > 1 ? ' (life-cycle cost tie)' : '') : 'No option passes all screening thresholds'],
      ['Cost basis', 'Constant-price SAR; year 0 construction; annual maintenance at each year end; renewals strictly before study end; zero residual credit; VAT, finance, land, design changes and disruption monetisation excluded'],
      ['Quality basis', 'Cleared concept-stage evidence out of 10 equal items; not a test-pass rate or engineering approval'],
      ['Timing basis', 'Four sequential illustrative stages, including mobilisation and handover']
    ];
    return rows.map(row => [...row, ...Array(9 - row.length).fill('')].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  }
  function brief(state) {
    const r = calculate(state), money = n => 'SAR ' + n.toFixed(3) + 'M';
    return [meta.title + ' | ' + meta.subtitle, 'Project 26 · Fictional portfolio simulation', '',
      'PROJECT OVERVIEW', 'Simulated SAR 150M logistics park. This study covers an ' + state.settings.area.toLocaleString('en-US') + ' m² freight-yard pavement package with a ' + money(state.settings.packageBudget) + ' allowance. Buildings, off-site roads and utilities relocation are excluded.', '',
      'SCENARIO', state.settings.years + '-year constant-price study; ' + state.settings.discountRate + '% real discount rate; ' + state.settings.maintenanceFactor + '% maintenance cost factor; deadline ' + state.settings.maxWeeks + ' weeks; evidence threshold ' + state.settings.minEvidence + '%.', '',
      'OPTIONS', ...r.options.map(o => o.name + ': initial ' + money(o.initial) + '; discounted life-cycle ' + money(o.lifeCycle) + '; ' + o.weeks + ' weeks; ' + o.evidence + '/10 evidence items; ' + (o.eligible ? 'passes screening' : 'held by ' + Object.entries(o.gates).filter(([, v]) => !v).map(([k]) => k).join(', ')) + '.'), '',
      'DECISION', r.winner ? (r.ties.length > 1 ? 'Equivalent life-cycle costs among ' + r.ties.map(o => o.name).join(', ') + '. Review delivery and evidence before selection.' : 'Take ' + r.winner.name + ' to detailed design review: the lowest discounted cost among options meeting the current thresholds.') : 'No option meets all current thresholds. Revise the concept or constraints before selection.', '',
      'REVIEW BEFORE COMMITMENT', 'Confirm traffic and axle loading, geotechnical/subgrade conditions, drainage and levels, material/trial evidence, operator maintenance plan and a priced construction programme. No design or procurement approval is issued by this simulation.', '',
      'COST METHOD', 'PV cost = initial + annual maintenance discounted at each year end + periodic renewals discounted in their event year. Renewal events at the study end are excluded. No residual-value credit is assumed. VAT, financing, land, design changes and monetised operational disruption are excluded. Area scales all modelled rates; the wider park budget remains context only.', '',
      'All rates, quantities, durations, evidence records, dates and results are fictional. Prepared as a portfolio decision study by ' + meta.owner + '.', meta.url].join('\n');
  }
  return { meta, optionMeta, defaults, clone, validate, calculate, sensitivity, toCSV, brief };
});
