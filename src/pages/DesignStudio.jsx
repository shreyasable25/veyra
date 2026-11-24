import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, WandSparkles, RotateCcw, FolderPlus, FileText, Sofa, Bed, ChefHat, Bath, UtensilsCrossed, Flower2, Monitor } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Img from '../components/common/Img';
import Texture from '../components/common/Texture';
import RoomPreview from '../components/common/RoomPreview';
import { STYLES } from '../data/interiors';
import { pick } from '../data/images';
import { useApp } from '../context/AppContext';
import { formatINR, formatCompactINR } from '../utils/formatCurrency';
import { cx } from '../utils/helpers';
import { formatArea, perAreaPrice, getUnit } from '../utils/units';
import { getItems } from '../services/catalog';

const ROOMS = [
  { name: 'Living room', icon: Sofa, img: 'living', furniture: ['Living Room'], floorUse: 'Living room' },
  { name: 'Bedroom', icon: Bed, img: 'bedroom', furniture: ['Bedroom'], floorUse: 'Bedroom' },
  { name: 'Kitchen', icon: ChefHat, img: 'kitchen', furniture: ['Dining'], floorUse: 'Kitchen' },
  { name: 'Bathroom', icon: Bath, img: 'bathroom', furniture: [], floorUse: 'Bathroom' },
  { name: 'Dining room', icon: UtensilsCrossed, img: 'dining', furniture: ['Dining'], floorUse: 'Living room' },
  { name: 'Balcony', icon: Flower2, img: 'balcony', furniture: [], floorUse: 'Balcony' },
  { name: 'Office', icon: Monitor, img: 'office', furniture: ['Home Office'], floorUse: 'Bedroom' },
];
const STYLE_NOTES = { Modern: 'Clean lines, neutral base', Minimalist: 'Fewer, better things', Luxury: 'Rich materials, layered light', Contemporary: 'Current, comfortable, crisp', 'Indian Modern': 'Craft & warm stone', Scandinavian: 'Light woods, soft textiles', Japandi: 'Calm, natural, balanced', Traditional: 'Carved wood & heritage', Industrial: 'Metal, concrete, raw textures' };
const STEPS = ['Room', 'Dimensions', 'Style', 'Wall colours', 'Flooring', 'Furniture', 'Lighting', 'Decor', 'Review'];

const makeInitial = () => {
  const paints = getItems('paint');
  return { room: null, length: 14, width: 12, height: 10, style: null, wall: paints[0] || { id: 'none', title: 'Warm Ivory', hex: '#F3ECDF' }, accent: paints[8] || paints[1] || { id: 'none2', title: 'Sage', hex: '#A3AC8F' }, floor: null, furniture: [], lights: [], decor: [] };
};

export default function DesignStudio() {
  const navigate = useNavigate();
  const { createProject, addItemToProject, toast } = useApp();
  const [step, setStep] = useState(0);
  const [d, setD] = useState(makeInitial);
  const [phase, setPhase] = useState('edit'); // edit | generating | result
  const [concept, setConcept] = useState(null);
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const toggleIn = (k, item) => setD((x) => ({ ...x, [k]: x[k].some((i) => i.id === item.id) ? x[k].filter((i) => i.id !== item.id) : [...x[k], item] }));

  const room = ROOMS.find((r) => r.name === d.room);
  const floors = useMemo(() => (room ? getItems('material').filter((m) => m.applications.includes(room.floorUse)) : getItems('material')).slice(0, 12), [room]);
  const furnitureOptions = useMemo(() => {
    const groups = room?.furniture || [];
    const list = getItems('furniture').filter((f) => groups.includes(f.group));
    return list.length ? list : getItems('furniture').filter((f) => ['Mirrors', 'Plants', 'Rugs', 'Cushions'].includes(f.category));
  }, [room]);
  const decorOptions = getItems('furniture').filter((f) => f.group === 'Decor');
  const floorArea = d.length * d.width;
  const wallArea = 2 * (d.length + d.width) * d.height;

  const cost = useMemo(() => {
    const flooring = d.floor ? ((d.floor.priceMin + d.floor.priceMax) / 2) * floorArea * 1.1 : 0;
    const paint = wallArea * 32;
    const furniture = d.furniture.reduce((s, f) => s + f.price, 0);
    const lights = d.lights.reduce((s, l) => s + (l.priceUnit === 'metre' ? l.price * 12 : l.price), 0);
    const decor = d.decor.reduce((s, f) => s + f.price, 0);
    const subtotal = flooring + paint + furniture + lights + decor;
    const labour = subtotal * 0.12;
    return { flooring, paint, furniture, lights, decor, labour, total: subtotal + labour };
  }, [d, floorArea, wallArea]);

  const canNext = [d.room, d.length > 3 && d.width > 3 && d.height > 6, d.style, d.wall, d.floor, true, true, true, true][step];

  const generate = () => {
    setPhase('generating');
    setTimeout(() => {
      const code = `VY-${Math.floor(1000 + Math.random() * 9000)}`;
      setConcept({
        code,
        title: `${d.style} ${d.room.toLowerCase()}`,
        images: [pick(room.img, 0), pick(room.img, 2), pick(room.img, 4)],
        summary: `A ${d.style.toLowerCase()} ${d.room.toLowerCase()} of ${formatArea(floorArea)}, with ${d.wall.title.toLowerCase()} walls and a ${d.accent.title.toLowerCase()} accent, grounded by ${d.floor.title.toLowerCase()}. ${d.furniture.length ? `Key pieces include ${d.furniture.slice(0, 2).map((f) => f.title).join(' and ')}.` : ''} ${d.lights.length ? `Lighting is layered with ${d.lights.map((l) => l.category.toLowerCase()).slice(0, 2).join(' and ')}.` : 'Add layered lighting to finish the scheme.'}`,
      });
      setPhase('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1700);
  };

  const saveProject = () => {
    const id = createProject({
      name: `${concept.title.replace(/^\w/, (c) => c.toUpperCase())} · ${concept.code}`,
      propertyType: 'Apartment',
      bhk: '2 BHK',
      room: d.room,
      style: d.style,
      budget: Math.round(cost.total / 1000) * 1000,
      cover: concept.images[0],
      palette: [d.wall.hex, d.accent.hex, '#6B4A33', '#2A2623'],
      notes: concept.summary,
      status: 'In planning',
    });
    if (!id) return;
    addItemToProject(id, `material:${d.floor.id}`, floorArea);
    addItemToProject(id, `paint:${d.wall.id}`, 1);
    [...d.furniture, ...d.decor].forEach((f) => addItemToProject(id, `furniture:${f.id}`, 1));
    d.lights.forEach((l) => addItemToProject(id, `light:${l.id}`, 1));
    toast('Design saved to My Projects');
    navigate(`/projects/${id}`);
  };

  const reset = () => {
    setD(makeInitial());
    setStep(0);
    setPhase('edit');
    setConcept(null);
  };

  const OptionTile = ({ selected, onClick, children, label, sub }) => (
    <button type="button" className={cx('option', selected && 'is-selected')} onClick={onClick} aria-pressed={selected}>
      {selected && (
        <span className="option__tick">
          <Check />
        </span>
      )}
      <div className="option__media">{children}</div>
      <span className="option__label">{label}</span>
      {sub && <span className="option__sub">{sub}</span>}
    </button>
  );

  if (phase === 'generating') {
    return (
      <div className="container studio-loading">
        <div className="spinner" />
        <h2>Composing your {d.style?.toLowerCase()} {d.room?.toLowerCase()}…</h2>
        <p className="muted">Matching palette, materials and furniture (simulated).</p>
      </div>
    );
  }

  if (phase === 'result' && concept) {
    return (
      <>
        <PageHeader eyebrow={`Design concept · ${concept.code}`} title={concept.title.replace(/^\w/, (c) => c.toUpperCase())} lead={concept.summary} crumbs={[{ label: 'Design Studio', to: '/design-studio' }, { label: 'Concept' }]} />
        <section className="section section--tight">
          <div className="container concept">
            <div className="concept__board">
              <Img src={concept.images[0]} alt="Concept mood image" className="concept__hero" />
              <Img src={concept.images[1]} alt="" />
              <RoomPreview room={d.room} wall={d.wall.hex} accent={d.accent.hex} floor={d.floor.texture} />
              <div className="concept__swatches">
                <div style={{ background: d.wall.hex }}><span>{d.wall.title}</span></div>
                <div style={{ background: d.accent.hex }}><span>{d.accent.title}</span></div>
                <Texture texture={d.floor.texture}><span>{d.floor.title}</span></Texture>
              </div>
            </div>
            <div className="concept__side">
              <div className="panel">
                <span className="label">Estimated cost</span>
                <div className="serif" style={{ fontSize: '2.6rem', lineHeight: 1.1 }}>{formatINR(cost.total)}</div>
                <CostBreakdown cost={cost} />
                <p className="xsmall soft" style={{ marginTop: 12 }}>Mock pricing. AI-generated renders arrive in a later phase — images here are curated references.</p>
              </div>
              <div className="stack" style={{ marginTop: 16, '--stack': '10px' }}>
                <button type="button" className="btn btn--primary btn--block" onClick={saveProject}><FolderPlus /> Save as project</button>
                <Link to={`/quote?area=${encodeURIComponent(d.room)}&service=${encodeURIComponent('Interior designers')}`} className="btn btn--outline btn--block"><FileText /> Get quotes for this design</Link>
                <div className="row">
                  <button type="button" className="btn btn--ghost" onClick={() => { setPhase('edit'); setStep(8); }}><ArrowLeft /> Edit choices</button>
                  <button type="button" className="btn btn--ghost" onClick={reset}><RotateCcw /> Start over</button>
                </div>
              </div>
            </div>
          </div>
          <div className="container" style={{ marginTop: 48 }}>
            <h3 style={{ marginBottom: 16 }}>Selected items</h3>
            <SelectionList d={d} floorArea={floorArea} />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Interactive room design studio" title="Design my space" lead="Nine steps from an empty room to a costed concept. Every choice updates the live preview and estimate." crumbs={[{ label: 'Explore', to: '/explore' }, { label: 'Design Studio' }]} />
      <section className="section section--tight">
        <div className="container studio">
          <div className="studio__main">
            <ol className="stepper stepper--h" aria-label="Steps">
              {STEPS.map((s, i) => (
                <li key={s} className={cx(i === step && 'is-current', i < step && 'is-done')}>
                  <button type="button" onClick={() => (i <= step || canNext ? setStep(i <= step ? i : step) : null)} disabled={i > step}>
                    <span className="stepper__num">{i < step ? <Check /> : i + 1}</span>
                    <span>{s}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="studio__step">
              <span className="label">Step {step + 1} — {STEPS[step]}</span>
              {step === 0 && (
                <>
                  <h2>Select a room</h2>
                  <div className="option-grid">
                    {ROOMS.map((r) => (
                      <OptionTile key={r.name} selected={d.room === r.name} onClick={() => setD((x) => ({ ...x, room: r.name, floor: null, furniture: [] }))} label={r.name}>
                        <Img src={pick(r.img, 1)} alt="" />
                      </OptionTile>
                    ))}
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <h2>Room dimensions</h2>
                  <div className="dims">
                    {[['length', 'Length', 6, 40], ['width', 'Width', 5, 30], ['height', 'Ceiling height', 8, 14]].map(([k, l, min, max]) => (
                      <div key={k} className="field">
                        <label htmlFor={`dim-${k}`}>{l} · {d[k]} ft</label>
                        <input id={`dim-${k}`} type="range" className="range" min={min} max={max} value={d[k]} onChange={(e) => set(k, Number(e.target.value))} />
                      </div>
                    ))}
                  </div>
                  <div className="dims-summary">
                    <div className="dims-plan" style={{ aspectRatio: `${d.length} / ${d.width}` }}>
                      <span>{d.length}′</span>
                      <span>{d.width}′</span>
                    </div>
                    <div>
                      <div className="stat__num">{formatArea(floorArea).split(' ')[0]}</div>
                      <div className="stat__label">{getUnit()} floor area</div>
                      <div className="stat__num" style={{ marginTop: 16, fontSize: '1.8rem' }}>{formatArea(wallArea).split(' ')[0]}</div>
                      <div className="stat__label">{getUnit()} wall area (approx.)</div>
                    </div>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <h2>Choose an interior style</h2>
                  <div className="option-grid">
                    {STYLES.map((s, i) => (
                      <OptionTile key={s} selected={d.style === s} onClick={() => set('style', s)} label={s} sub={STYLE_NOTES[s]}>
                        <Img src={pick(['living', 'bedroom', 'dining'][i % 3], i + 2)} alt="" />
                      </OptionTile>
                    ))}
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <h2>Wall colours</h2>
                  <p className="muted small">Pick a main wall colour, then an accent.</p>
                  {[['wall', 'Main walls'], ['accent', 'Accent wall']].map(([k, l]) => (
                    <div key={k} style={{ marginTop: 20 }}>
                      <span className="label">{l} · {d[k].title}</span>
                      <div className="swatch-row">
                        {getItems('paint').map((c) => (
                          <button key={c.id} type="button" className={cx('swatch', d[k].id === c.id && 'is-selected')} style={{ background: c.hex }} onClick={() => set(k, c)} title={c.title} aria-label={c.title} />
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}
              {step === 4 && (
                <>
                  <h2>Choose flooring</h2>
                  <p className="muted small">Filtered for {room?.floorUse?.toLowerCase()} use.</p>
                  <div className="option-grid">
                    {floors.map((m) => (
                      <OptionTile key={m.id} selected={d.floor?.id === m.id} onClick={() => set('floor', m)} label={m.title} sub={`₹${perAreaPrice(m.priceMin)}–${perAreaPrice(m.priceMax)}/${getUnit()}`}>
                        <Texture texture={{ ...m.texture, finish: m.finish }} style={{ height: '100%' }} />
                      </OptionTile>
                    ))}
                  </div>
                </>
              )}
              {[5, 6, 7].includes(step) && (
                <>
                  <h2>{step === 5 ? 'Select furniture' : step === 6 ? 'Select lighting' : 'Add decor'}</h2>
                  <p className="muted small">Optional · choose as many as you like.</p>
                  <div className="option-grid">
                    {(step === 5 ? furnitureOptions : step === 6 ? getItems('light') : decorOptions).map((it) => {
                      const key = step === 5 ? 'furniture' : step === 6 ? 'lights' : 'decor';
                      return (
                        <OptionTile key={it.id} selected={d[key].some((x) => x.id === it.id)} onClick={() => toggleIn(key, it)} label={it.title} sub={formatINR(it.price) + (it.priceUnit ? ` / ${it.priceUnit}` : '')}>
                          <Img src={it.image} alt="" />
                        </OptionTile>
                      );
                    })}
                  </div>
                </>
              )}
              {step === 8 && (
                <>
                  <h2>Review your design</h2>
                  <SelectionList d={d} floorArea={floorArea} onEdit={setStep} />
                </>
              )}
            </div>

            <div className="quote-nav">
              <button type="button" className="btn btn--ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                <ArrowLeft /> Back
              </button>
              {step < 8 ? (
                <button type="button" className="btn btn--primary" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                  {[5, 6, 7].includes(step) && d[['furniture', 'lights', 'decor'][step - 5]].length === 0 ? 'Skip' : 'Continue'} <ArrowRight />
                </button>
              ) : (
                <button type="button" className="btn btn--walnut" onClick={generate}>
                  <WandSparkles /> Generate design
                </button>
              )}
            </div>
          </div>

          <aside className="studio__aside">
            <div className="panel">
              <span className="label">Live preview</span>
              <RoomPreview room={d.room || 'Living room'} wall={d.wall.hex} accent={d.accent.hex} floor={d.floor?.texture} caption={[d.room, d.style].filter(Boolean).join(' · ') || 'Start by choosing a room'} />
              <div className="studio__summary">
                {[['Room', d.room], ['Size', `${d.length} × ${d.width} ft`], ['Style', d.style], ['Walls', d.wall.title], ['Floor', d.floor?.title], ['Items', d.furniture.length + d.lights.length + d.decor.length || null]].map(([k, v]) => (
                  <div key={k}>
                    <span>{k}</span>
                    <strong>{v || '—'}</strong>
                  </div>
                ))}
              </div>
              <div className="studio__total">
                <span className="label">Running estimate</span>
                <strong className="serif">{formatCompactINR(cost.total)}</strong>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function CostBreakdown({ cost }) {
  const rows = [['Flooring', cost.flooring], ['Paint', cost.paint], ['Furniture', cost.furniture], ['Lighting', cost.lights], ['Decor', cost.decor], ['Labour & install', cost.labour]];
  return (
    <div className="breakdown">
      {rows.map(([k, v]) => (
        <div key={k} className="breakdown__row">
          <span>{k}</span>
          <div className="bar"><div className="bar__fill" style={{ width: `${cost.total ? (v / cost.total) * 100 : 0}%` }} /></div>
          <strong>{formatCompactINR(v)}</strong>
        </div>
      ))}
    </div>
  );
}

function SelectionList({ d, floorArea, onEdit }) {
  const groups = [
    ['Room', [`${d.room} · ${d.length} × ${d.width} × ${d.height} ft`], 0],
    ['Style', [d.style], 2],
    ['Walls', [`${d.wall.title} (main)`, `${d.accent.title} (accent)`], 3],
    ['Flooring', [d.floor ? `${d.floor.title} · ${formatArea(floorArea)}` : '—'], 4],
    ['Furniture', d.furniture.map((f) => `${f.title} · ${formatINR(f.price)}`), 5],
    ['Lighting', d.lights.map((l) => `${l.title} · ${formatINR(l.price)}`), 6],
    ['Decor', d.decor.map((f) => `${f.title} · ${formatINR(f.price)}`), 7],
  ];
  return (
    <div className="selection-list">
      {groups.map(([k, list, s]) => (
        <div key={k}>
          <div className="row row--between">
            <span className="label">{k}</span>
            {onEdit && <button type="button" className="xsmall" style={{ color: 'var(--walnut)', fontWeight: 600 }} onClick={() => onEdit(s)}>Edit</button>}
          </div>
          {list.length ? list.map((x) => <p key={x} className="small">{x}</p>) : <p className="small soft">None selected</p>}
        </div>
      ))}
    </div>
  );
}
