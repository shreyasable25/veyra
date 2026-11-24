import { useState } from 'react';
import Modal from '../common/Modal';
import ImageInput from '../common/ImageInput';
import { PROPERTY_TYPES, BHK_OPTIONS, PROJECT_STATUSES } from '../../data/projects';
import { STYLES } from '../../data/interiors';
import { pick } from '../../data/images';
import { cx } from '../../utils/helpers';
import { getItems } from '../../services/catalog';

const ROOMS = ['Entire home', 'Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Dining room', 'Balcony', 'Home office', 'Pooja room', 'Foyer'];
const COVERS = [pick('living', 0), pick('bedroom', 0), pick('kitchen', 0), pick('bathroom', 0), pick('dining', 0), pick('balcony', 0), pick('home', 0), pick('office', 0)];

export default function ProjectForm({ open, onClose, onSubmit, initial, title = 'New project' }) {
  const [f, setF] = useState(() => ({
    name: '',
    propertyType: 'Apartment',
    bhk: '2 BHK',
    room: 'Entire home',
    style: 'Contemporary',
    budget: 800000,
    status: 'Ideas',
    cover: COVERS[0],
    palette: getItems('palette')[0].colors,
    notes: '',
    ...initial,
  }));
  const [errors, setErrors] = useState({});
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 3) errs.name = 'Give your project a name (3+ characters)';
    if (!(Number(f.budget) > 0)) errs.budget = 'Enter a budget greater than zero';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ ...f, name: f.name.trim(), budget: Number(f.budget) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      wide
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="project-form" className="btn btn--primary">{initial?.id ? 'Save changes' : 'Create project'}</button>
        </>
      }
    >
      <form id="project-form" className="form-grid" onSubmit={submit} noValidate>
        <div className="field span-2">
          <label htmlFor="p-name">Project name *</label>
          <input id="p-name" className={cx('input', errors.name && 'has-error')} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Koramangala 2 BHK" autoFocus />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>
        <div className="field">
          <label htmlFor="p-type">Property type</label>
          <select id="p-type" className="select" value={f.propertyType} onChange={(e) => set('propertyType', e.target.value)}>
            {PROPERTY_TYPES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-bhk">BHK</label>
          <select id="p-bhk" className="select" value={f.bhk} onChange={(e) => set('bhk', e.target.value)}>
            {BHK_OPTIONS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-room">Room</label>
          <select id="p-room" className="select" value={f.room} onChange={(e) => set('room', e.target.value)}>
            {ROOMS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-style">Style</label>
          <select id="p-style" className="select" value={f.style} onChange={(e) => set('style', e.target.value)}>
            {[...STYLES, 'Warm Minimal', 'Quiet Luxury'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-budget">Budget (₹) *</label>
          <input id="p-budget" className={cx('input', errors.budget && 'has-error')} type="number" min="0" step="10000" value={f.budget} onChange={(e) => set('budget', e.target.value)} />
          {errors.budget && <span className="field-error">{errors.budget}</span>}
        </div>
        <div className="field">
          <label htmlFor="p-status">Status</label>
          <select id="p-status" className="select" value={f.status} onChange={(e) => set('status', e.target.value)}>
            {PROJECT_STATUSES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="field span-2">
          <label>Colour palette</label>
          <div className="row">
            {getItems('palette').map((p) => (
              <button key={p.id} type="button" className={cx('palette-pick', f.palette.join() === p.colors.join() && 'is-selected')} onClick={() => set('palette', p.colors)} title={p.name} aria-label={p.name}>
                {p.colors.map((c) => <span key={c} style={{ background: c }} />)}
              </button>
            ))}
          </div>
        </div>
        <div className="field span-2">
          <label>Cover image</label>
          <ImageInput id="p-cover-upload" label="" value={COVERS.includes(f.cover) ? '' : f.cover} onChange={(url) => set('cover', url || COVERS[0])} hint="Upload your own photo, or pick one below" />
          <div className="cover-pick">
            {COVERS.map((c) => (
              <button key={c} type="button" className={cx(f.cover === c && 'is-selected')} onClick={() => set('cover', c)} aria-label="Choose cover">
                <img src={c.replace('w=1400', 'w=300')} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
        <div className="field span-2">
          <label htmlFor="p-notes">Notes</label>
          <textarea id="p-notes" className="textarea" value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Ideas, must-haves, constraints…" />
        </div>
      </form>
    </Modal>
  );
}
