import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X, Check, Minus, Droplets, Shield, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Texture from '../components/common/Texture';
import EmptyState from '../components/common/EmptyState';
import { COMPARE_SPECS, COMPARE_PRESETS } from '../data/materials';
import { useApp } from '../context/AppContext';
import { unique, cx } from '../utils/helpers';
import { perAreaPrice, getUnit } from '../utils/units';

const byId = (id) => COMPARE_SPECS.find((s) => s.id === id);

function Meter({ value, icon: Icon }) {
  return (
    <div className="meter" aria-label={`${value} out of 5`}>
      {Icon && <Icon />}
      <div className="meter__dots">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= value ? 'on' : ''} />
        ))}
      </div>
      <span className="xsmall soft">{['', 'Low', 'Fair', 'Good', 'High', 'Excellent'][value]}</span>
    </div>
  );
}

export default function MaterialComparison() {
  const [params, setParams] = useSearchParams();
  const { toast } = useApp();
  const initial = (params.get('ids') || 'marble,vitrified').split(',').filter(byId).slice(0, 3);
  const [selected, setSelected] = useState(initial.length ? initial : ['marble', 'vitrified']);
  const [group, setGroup] = useState('All');
  const groups = unique(COMPARE_SPECS.map((s) => s.group));
  const items = selected.map(byId).filter(Boolean);

  const update = (next) => {
    setSelected(next);
    setParams(next.length ? { ids: next.join(',') } : {}, { replace: true });
  };
  const toggle = (id) => {
    if (selected.includes(id)) return update(selected.filter((x) => x !== id));
    if (selected.length >= 3) {
      toast('Compare up to 3 materials at a time — remove one first', { tone: 'error' });
      return undefined;
    }
    return update([...selected, id]);
  };

  const best = useMemo(() => {
    if (items.length < 2) return {};
    const top = (k) => Math.max(...items.map((i) => i[k]));
    return { durability: top('durability'), maintenance: top('maintenance'), water: top('water'), cost: Math.min(...items.map((i) => i.cost[0])) };
  }, [items]);

  const rows = [
    ['Appearance', (m) => m.appearance],
    ['Durability', (m) => <Meter value={m.durability} icon={Shield} />, 'durability'],
    ['Ease of maintenance', (m) => <Meter value={m.maintenance} icon={Sparkles} />, 'maintenance'],
    ['Water resistance', (m) => <Meter value={m.water} icon={Droplets} />, 'water'],
    ['Suitable areas', (m) => <div className="tag-list">{m.areas.map((a) => <span key={a} className="tag">{a}</span>)}</div>],
    ['Estimated cost', (m) => <strong className={cx(best.cost === m.cost[0] && 'best')}>₹{perAreaPrice(m.cost[0]).toLocaleString('en-IN')} – ₹{perAreaPrice(m.cost[1]).toLocaleString('en-IN')} <span className="xsmall soft">/ {getUnit()}</span></strong>],
    ['Pros', (m) => <ul className="pc-list pc-list--pro">{m.pros.map((p) => <li key={p}><Check /> {p}</li>)}</ul>],
    ['Cons', (m) => <ul className="pc-list pc-list--con">{m.cons.map((p) => <li key={p}><Minus /> {p}</li>)}</ul>],
  ];

  return (
    <>
      <PageHeader eyebrow="Material comparison" title="Compare, then commit" lead="Pick up to three materials to see appearance, durability, maintenance, water resistance, cost and trade-offs side by side." crumbs={[{ label: 'Materials', to: '/materials' }, { label: 'Compare' }]} />
      <section className="section section--tight">
        <div className="container">
          <span className="label">Popular comparisons</span>
          <div className="chip-scroll" style={{ margin: '10px 0 18px' }}>
            {COMPARE_PRESETS.map((p) => (
              <button key={p.join()} type="button" className="chip" onClick={() => update(p)}>
                {p.map((id) => byId(id).name).join(' vs ')}
              </button>
            ))}
          </div>
          <div className="compare-picker panel">
            <div className="row row--between">
              <span className="label">Choose materials · {selected.length}/3 selected</span>
              <div className="chip-scroll">
                {['All', ...groups].map((g) => (
                  <button key={g} type="button" className={cx('chip', group === g && 'is-active')} onClick={() => setGroup(g)} style={{ height: 30 }}>{g}</button>
                ))}
              </div>
            </div>
            <div className="compare-options">
              {COMPARE_SPECS.filter((s) => group === 'All' || s.group === group).map((s) => {
                const on = selected.includes(s.id);
                return (
                  <button key={s.id} type="button" className={cx('compare-option', on && 'is-selected')} onClick={() => toggle(s.id)} aria-pressed={on}>
                    <Texture texture={s.texture} />
                    <span>{s.name}</span>
                    {on ? <Check /> : <Plus />}
                  </button>
                );
              })}
            </div>
          </div>

          {items.length === 0 ? (
            <div style={{ marginTop: 32 }}>
              <EmptyState title="Select materials to compare" text="Choose two or three materials above, or start with a popular comparison." />
            </div>
          ) : (
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th scope="col"><span className="label">Material</span></th>
                    {items.map((m) => (
                      <th key={m.id} scope="col">
                        <div className="compare-head">
                          <Texture texture={m.texture} ratio="16x9" />
                          <div className="row row--between" style={{ flexWrap: 'nowrap' }}>
                            <div>
                              <strong className="serif" style={{ fontSize: '1.4rem' }}>{m.name}</strong>
                              <div className="xsmall soft">{m.group}</div>
                            </div>
                            <button type="button" className="icon-btn" onClick={() => toggle(m.id)} aria-label={`Remove ${m.name}`}>
                              <X />
                            </button>
                          </div>
                        </div>
                      </th>
                    ))}
                    {items.length < 3 && (
                      <th scope="col" className="compare-add">
                        <span className="small muted">Add another material above to compare</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, render, key]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {items.map((m) => (
                        <td key={m.id} className={cx(key && items.length > 1 && m[key] === best[key] && 'is-best')}>{render(m)}</td>
                      ))}
                      {items.length < 3 && <td />}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="xsmall soft" style={{ marginTop: 14 }}>Highlighted cells mark the strongest option in each row. Ratings are general guidance for Indian homes, not lab results.</p>
        </div>
      </section>
    </>
  );
}
