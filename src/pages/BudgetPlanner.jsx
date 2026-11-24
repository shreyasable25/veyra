import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TriangleAlert, WandSparkles, Save, RotateCcw, Trash2, CircleCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useApp } from '../context/AppContext';
import { formatINR, formatCompactINR } from '../utils/formatCurrency';
import { PROPERTY_TYPES, BHK_OPTIONS } from '../data/projects';
import { cx, formatDate } from '../utils/helpers';
import { getUnit, fromSqft, toSqft, perAreaPrice } from '../utils/units';

export const BUDGET_CATEGORIES = [
  { key: 'kitchen', label: 'Modular kitchen', color: '#6B4A33' },
  { key: 'wardrobes', label: 'Wardrobes', color: '#8B6A4F' },
  { key: 'furniture', label: 'Furniture', color: '#A8876A' },
  { key: 'flooring', label: 'Flooring', color: '#C4A584' },
  { key: 'tiles', label: 'Tiles', color: '#D9C2A3' },
  { key: 'marble', label: 'Marble', color: '#B9AE9F' },
  { key: 'painting', label: 'Painting', color: '#8A9479' },
  { key: 'panels', label: 'Wall panels', color: '#6F7A5E' },
  { key: 'ceiling', label: 'False ceiling', color: '#5F6A4C' },
  { key: 'lighting', label: 'Lighting', color: '#C9A15F' },
  { key: 'electrical', label: 'Electrical', color: '#B3884A' },
  { key: 'bathroom', label: 'Bathroom fittings', color: '#93A3AE' },
  { key: 'curtains', label: 'Curtains', color: '#B98A7A' },
  { key: 'decor', label: 'Decor', color: '#C47E5A' },
  { key: 'labour', label: 'Labour', color: '#4A4643' },
  { key: 'misc', label: 'Miscellaneous', color: '#9A8F84' },
];

/** Mock split logic — % weights by scope; 5% is held back as contingency */
const CONTINGENCY = 0.05;
const SPLITS = {
  'Entire home': { kitchen: 16, wardrobes: 13, furniture: 15, flooring: 8, tiles: 4, marble: 4, painting: 5, panels: 3, ceiling: 5, lighting: 4, electrical: 4, bathroom: 6, curtains: 2, decor: 3, labour: 6, misc: 2 },
  'Living room': { furniture: 32, flooring: 12, marble: 6, painting: 7, panels: 10, ceiling: 9, lighting: 8, electrical: 3, curtains: 4, decor: 5, labour: 3, misc: 1 },
  Bedroom: { wardrobes: 30, furniture: 25, flooring: 10, painting: 6, panels: 8, ceiling: 6, lighting: 5, electrical: 2, curtains: 3, decor: 2, labour: 2, misc: 1 },
  Kitchen: { kitchen: 62, tiles: 8, painting: 3, ceiling: 4, lighting: 5, electrical: 6, labour: 9, misc: 3 },
  Bathroom: { tiles: 26, marble: 8, bathroom: 38, ceiling: 4, lighting: 4, electrical: 5, labour: 12, misc: 3 },
  'Dining room': { furniture: 40, flooring: 10, painting: 8, panels: 10, ceiling: 8, lighting: 12, decor: 6, labour: 4, misc: 2 },
};
const ROOMS = Object.keys(SPLITS);
const BHK_FACTOR = { '1 RK': 0.35, '1 BHK': 0.6, '2 BHK': 1, '3 BHK': 1.45, '4 BHK': 2, '5+ BHK': 2.6 };

const suggest = (total, room) => {
  const weights = SPLITS[room];
  const sum = Object.values(weights).reduce((a, b) => a + b, 0);
  const usable = total * (1 - CONTINGENCY);
  return Object.fromEntries(BUDGET_CATEGORIES.map((c) => [c.key, Math.floor((((weights[c.key] || 0) / sum) * usable) / 1000) * 1000]));
};

function Donut({ data, total }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const sum = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <svg viewBox="0 0 200 200" className="donut" role="img" aria-label="Budget allocation chart">
      <circle cx="100" cy="100" r={r} fill="none" stroke="var(--sand)" strokeWidth="26" />
      {data.filter((d) => d.value > 0).map((d) => {
        const len = (d.value / sum) * c;
        const el = (
          <circle key={d.key} cx="100" cy="100" r={r} fill="none" stroke={d.color} strokeWidth="26" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 100 100)">
            <title>{`${d.label}: ${formatINR(d.value)}`}</title>
          </circle>
        );
        offset += len;
        return el;
      })}
      <text x="100" y="94" textAnchor="middle" className="donut__label">Allocated</text>
      <text x="100" y="118" textAnchor="middle" className="donut__value">{formatCompactINR(total)}</text>
    </svg>
  );
}

export default function BudgetPlanner() {
  const { saveBudgetPlan, budgetPlans, deleteBudgetPlan, toast } = useApp();
  const [form, setForm] = useState({ name: 'My home budget', propertyType: 'Apartment', bhk: '2 BHK', room: 'Entire home', total: 1200000, area: 1050 });
  const [alloc, setAlloc] = useState(() => suggest(1200000, 'Entire home'));
  const [planId, setPlanId] = useState(null);

  const allocated = Object.values(alloc).reduce((a, b) => a + (Number(b) || 0), 0);
  const remaining = form.total - allocated;
  const over = remaining < 0;
  const pct = (v) => (form.total ? ((v / form.total) * 100).toFixed(1) : '0.0');
  const chartData = BUDGET_CATEGORIES.map((c) => ({ ...c, value: Number(alloc[c.key]) || 0 }));
  const topCats = [...chartData].sort((a, b) => b.value - a.value).filter((c) => c.value > 0);

  const benchmark = useMemo(() => {
    const perSqft = form.area ? form.total / form.area : 0;
    const tier = perSqft < 900 ? 'Essential' : perSqft < 1800 ? 'Comfort' : perSqft < 3000 ? 'Premium' : 'Luxury';
    const typical = Math.round((form.room === 'Entire home' ? 1100000 * (BHK_FACTOR[form.bhk] || 1) : 350000) / 10000) * 10000;
    return { perSqft, tier, typical };
  }, [form]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const applySuggested = () => {
    setAlloc(suggest(form.total, form.room));
    toast(`Applied suggested split for ${form.room.toLowerCase()}`);
  };
  const save = () => {
    const id = saveBudgetPlan({ id: planId, ...form, alloc, allocated });
    if (!id) return;
    setPlanId(id);
    toast('Budget plan saved');
  };
  const load = (p) => {
    setForm({ name: p.name, propertyType: p.propertyType, bhk: p.bhk, room: p.room, total: p.total, area: p.area });
    setAlloc(p.alloc);
    setPlanId(p.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast(`Loaded “${p.name}”`);
  };

  return (
    <>
      <PageHeader eyebrow="Budget planner" title="Know where every rupee goes" lead="Set your total budget, apply a suggested split for your home or room, then fine-tune each of the 16 categories. Everything recalculates as you type." crumbs={[{ label: 'Budget Planner' }]} />
      <section className="section section--tight">
        <div className="container budget">
          <div className="budget__setup panel">
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="b-name">Plan name</label>
                <input id="b-name" className="input" value={form.name} onChange={(e) => setField('name', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="b-prop">Property type</label>
                <select id="b-prop" className="select" value={form.propertyType} onChange={(e) => setField('propertyType', e.target.value)}>
                  {PROPERTY_TYPES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="b-bhk">BHK</label>
                <select id="b-bhk" className="select" value={form.bhk} onChange={(e) => setField('bhk', e.target.value)}>
                  {BHK_OPTIONS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="b-room">Scope / room</label>
                <select id="b-room" className="select" value={form.room} onChange={(e) => setField('room', e.target.value)}>
                  {ROOMS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="b-area">Area ({getUnit()})</label>
                <input id="b-area" className="input" type="number" min="5" value={fromSqft(form.area)} onChange={(e) => setField('area', Math.max(0, toSqft(e.target.value)))} />
              </div>
              <div className="field span-2">
                <label htmlFor="b-total">Total budget · {formatINR(form.total)}</label>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <input id="b-total" className="input" type="number" min="10000" step="10000" value={form.total} onChange={(e) => setField('total', Math.max(0, Number(e.target.value)))} style={{ maxWidth: 180 }} />
                  <input type="range" className="range" min="50000" max="10000000" step="50000" value={form.total} onChange={(e) => setField('total', Number(e.target.value))} aria-label="Total budget slider" />
                </div>
              </div>
            </div>
            <div className="row" style={{ marginTop: 20 }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={applySuggested}><WandSparkles /> Suggest split</button>
              <button type="button" className="btn btn--outline btn--sm" onClick={save}><Save /> {planId ? 'Update plan' : 'Save plan'}</button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAlloc(Object.fromEntries(BUDGET_CATEGORIES.map((c) => [c.key, 0])))}><RotateCcw /> Clear</button>
            </div>
          </div>

          <div className="budget__summary">
            <div className="budget-kpis">
              <div className="kpi"><span>Total budget</span><strong title={formatINR(form.total)}>{formatCompactINR(form.total)}</strong><em>{formatINR(form.total)}</em></div>
              <div className="kpi"><span>Allocated</span><strong title={formatINR(allocated)}>{formatCompactINR(allocated)}</strong><em>{pct(allocated)}% of total</em></div>
              <div className={cx('kpi', over ? 'kpi--danger' : 'kpi--ok')}><span>{over ? 'Over budget by' : 'Remaining'}</span><strong title={formatINR(Math.abs(remaining))}>{formatCompactINR(Math.abs(remaining))}</strong><em>{formatINR(Math.abs(remaining))}</em></div>
              <div className="kpi"><span>Per {getUnit()}</span><strong>{formatINR(perAreaPrice(benchmark.perSqft))}</strong><em>{benchmark.tier}</em></div>
            </div>
            {over ? (
              <div className="alert alert--danger" role="alert">
                <TriangleAlert /> Your allocations exceed the total budget by {formatINR(-remaining)}. Reduce a few categories or raise the total.
              </div>
            ) : remaining > form.total * 0.15 ? (
              <div className="alert">
                <TriangleAlert /> {formatINR(remaining)} is unallocated. Keeping 5–10% as contingency is wise; consider assigning the rest.
              </div>
            ) : (
              <div className="alert alert--ok"><CircleCheck /> Balanced plan — {formatINR(remaining)} left as contingency.</div>
            )}
            <div className="budget-charts panel">
              <Donut data={chartData} total={allocated} />
              <div className="budget-legend">
                {topCats.slice(0, 8).map((c) => (
                  <div key={c.key}>
                    <span className="dot" style={{ background: c.color }} />
                    <span>{c.label}</span>
                    <strong>{pct(c.value)}%</strong>
                  </div>
                ))}
                {topCats.length === 0 && <p className="small muted">Allocate amounts to see the chart.</p>}
              </div>
            </div>
            <p className="xsmall soft">Typical {form.room === 'Entire home' ? `${form.bhk} ` : ''}{form.room.toLowerCase()} budgets in metro cities start around {formatCompactINR(benchmark.typical)} (mock benchmark).</p>
          </div>
        </div>

        <div className="container" style={{ marginTop: 40 }}>
          <div className="table-wrap">
            <table className="table budget-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{ width: '38%' }}>Allocation</th>
                  <th>Amount (₹)</th>
                  <th>% of total</th>
                </tr>
              </thead>
              <tbody>
                {BUDGET_CATEGORIES.map((c) => {
                  const v = Number(alloc[c.key]) || 0;
                  return (
                    <tr key={c.key}>
                      <td><span className="dot" style={{ background: c.color }} /> {c.label}</td>
                      <td>
                        <input type="range" className="range" min="0" max={Math.max(form.total, v)} step="5000" value={v} onChange={(e) => setAlloc((a) => ({ ...a, [c.key]: Number(e.target.value) }))} aria-label={`${c.label} allocation`} />
                      </td>
                      <td>
                        <input className="input budget-input" type="number" min="0" step="1000" value={v} onChange={(e) => setAlloc((a) => ({ ...a, [c.key]: Math.max(0, Number(e.target.value)) }))} aria-label={`${c.label} amount`} />
                      </td>
                      <td>
                        <div className="pct-cell">
                          <div className="bar"><div className="bar__fill" style={{ width: `${Math.min(100, Number(pct(v)))}%`, background: c.color }} /></div>
                          <span>{pct(v)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  <th />
                  <th>{formatINR(allocated)}</th>
                  <th className={over ? 'text-danger' : ''}>{pct(allocated)}%</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="container" style={{ marginTop: 56 }}>
          <div className="row row--between" style={{ marginBottom: 16 }}>
            <h3>Saved budget plans</h3>
            <Link to="/projects" className="link-arrow">Track spend in projects</Link>
          </div>
          {budgetPlans.length === 0 ? (
            <p className="muted small">No saved plans yet. Save this plan to compare scenarios later.</p>
          ) : (
            <div className="grid grid-3">
              {budgetPlans.map((p) => (
                <div key={p.id} className={cx('panel saved-plan', p.id === planId && 'is-current')}>
                  <div className="row row--between">
                    <strong>{p.name}</strong>
                    <button type="button" className="icon-btn" onClick={() => { deleteBudgetPlan(p.id); if (p.id === planId) setPlanId(null); toast('Plan deleted'); }} aria-label={`Delete ${p.name}`}>
                      <Trash2 />
                    </button>
                  </div>
                  <p className="xsmall soft">{p.bhk} · {p.room} · saved {formatDate(p.savedAt)}</p>
                  <div className="serif" style={{ fontSize: '1.7rem', margin: '8px 0' }}>{formatINR(p.total)}</div>
                  <div className="bar"><div className="bar__fill" style={{ width: `${Math.min(100, (p.allocated / p.total) * 100)}%` }} /></div>
                  <button type="button" className="btn btn--outline btn--sm" style={{ marginTop: 14 }} onClick={() => load(p)}>Open plan</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
