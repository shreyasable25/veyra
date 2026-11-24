import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ExternalLink, RotateCcw } from 'lucide-react';
import Modal from '../common/Modal';
import Media from '../common/Media';
import SearchBar from '../common/SearchBar';
import EmptyState from '../common/EmptyState';
import ImageInput from '../common/ImageInput';
import { useCatalog } from '../../context/CatalogContext';
import { useToast } from '../../context/ToastContext';
import { getItems, TYPE_META } from '../../services/catalog';
import { USE_API } from '../../api/config';
import { formatItemPrice } from '../../utils/formatCurrency';
import { cx } from '../../utils/helpers';
import { CATALOG_SCHEMA, EDITABLE_TYPES, validateCatalogItem, toFormValues } from './catalogSchema';

const PAGE = 25;

export default function CatalogueManager() {
  const { version, saveItem, deleteItem, resetEdits } = useCatalog();
  const { toast } = useToast();
  const [type, setType] = useState('furniture');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [editing, setEditing] = useState(null); // { item|null }
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const items = useMemo(() => {
    const term = q.toLowerCase();
    return getItems(type).filter((i) => `${i.title} ${i.category || ''} ${i.style || ''} ${i.city || ''}`.toLowerCase().includes(term));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, q, version]);

  const remove = async () => {
    setBusy(true);
    try {
      await deleteItem(type, confirm.id);
      toast(`Deleted “${confirm.title}”`);
      setConfirm(null);
    } catch (err) {
      toast(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="chip-scroll" style={{ marginBottom: 16 }}>
        {EDITABLE_TYPES.map((t) => (
          <button key={t} type="button" className={cx('chip', type === t && 'is-active')} onClick={() => { setType(t); setShown(PAGE); setQ(''); }}>
            {TYPE_META[t].plural} ({getItems(t).length})
          </button>
        ))}
      </div>
      <div className="toolbar">
        <div style={{ flex: '1 1 260px', maxWidth: 360 }}>
          <SearchBar value={q} onChange={(v) => { setQ(v); setShown(PAGE); }} placeholder={`Search ${TYPE_META[type].plural.toLowerCase()}`} />
        </div>
        <div className="row">
          {!USE_API && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw /> Undo all edits
            </button>
          )}
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing({ item: null })}>
            <Plus /> Add {TYPE_META[type].label.toLowerCase()}
          </button>
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState title="No items found" text={q ? 'Try a different search.' : 'Add the first one with the button above.'} />
      ) : (
        <div className="table-wrap">
          <table className="table admin-table">
            <thead>
              <tr><th>Item</th><th>Category</th><th>Price</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {items.slice(0, shown).map((it) => (
                <tr key={it.id}>
                  <td>
                    <div className="admin-user">
                      <span className="admin-thumb"><Media item={it} ratio="1x1" /></span>
                      <div><strong>{it.title}</strong><span>{it.id}</span></div>
                    </div>
                  </td>
                  <td className="small">{it.category || it.group || it.layout || it.wardrobeType || it.family || it.room || '—'}</td>
                  <td className="small">{formatItemPrice(it) || '—'}</td>
                  <td>
                    <div className="admin-actions">
                      {it.type !== 'palette' && (
                        <Link to={TYPE_META[it.type].path(it.id)} className="icon-btn" title="View on site" aria-label={`View ${it.title}`}><ExternalLink /></Link>
                      )}
                      <button type="button" className="icon-btn" title="Edit" aria-label={`Edit ${it.title}`} onClick={() => setEditing({ item: it })}><Pencil /></button>
                      <button type="button" className="icon-btn" title="Delete" aria-label={`Delete ${it.title}`} onClick={() => setConfirm(it)}><Trash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {shown < items.length && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setShown((s) => s + PAGE)}>Show more · {items.length - shown} remaining</button>
        </div>
      )}

      {editing && (
        <ItemForm
          type={type}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSave={async (data) => {
            const saved = await saveItem(type, data);
            toast(editing.item ? `Saved “${saved.title}”` : `Added “${saved.title}”`);
            setEditing(null);
          }}
        />
      )}
      <Modal open={Boolean(confirm)} onClose={() => setConfirm(null)} title="Delete this item?" subtitle={confirm?.title} footer={<><button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className="btn btn--danger" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete'}</button></>}>
        <p className="muted">It disappears from the website straight away. Users who saved it will no longer see it in their favourites or projects.</p>
      </Modal>
      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Undo all catalogue edits?" footer={<><button type="button" className="btn btn--ghost" onClick={() => setConfirmReset(false)}>Cancel</button><button type="button" className="btn btn--danger" onClick={async () => { await resetEdits(); toast('Catalogue restored to the original sample data'); setConfirmReset(false); }}>Undo edits</button></>}>
        <p className="muted">Every item you added, edited or deleted goes back to the original sample data.</p>
      </Modal>
    </>
  );
}

function ItemForm({ type, item, onClose, onSave }) {
  const schema = CATALOG_SCHEMA[type];
  const [values, setValues] = useState(() => toFormValues(type, item || {}));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setValues((x) => ({ ...x, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateCatalogItem(type, values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const data = { ...(item || {}), ...values };
    schema.filter((f) => f.type === 'list').forEach((f) => {
      data[f.key] = String(values[f.key] || '').split(',').map((x) => x.trim()).filter(Boolean);
    });
    if ((type === 'material' || type === 'wall') && values.swatch && !values.image) {
      data.texture = { kind: item?.texture?.kind || 'plain', accent: item?.texture?.accent || values.swatch, ...(item?.texture || {}), base: values.swatch };
    }
    if (!values.image) delete data.image;
    setSaving(true);
    try {
      await onSave(data);
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={item ? `Edit ${TYPE_META[type].label.toLowerCase()}` : `Add ${TYPE_META[type].label.toLowerCase()}`}
      subtitle={item?.title}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="catalog-form" className="btn btn--primary" disabled={saving}>{saving ? 'Saving…' : item ? 'Save changes' : 'Add item'}</button>
        </>
      }
    >
      <form id="catalog-form" className="form-grid" onSubmit={submit} noValidate>
        {errors.form && <div className="alert alert--danger span-2">{errors.form}</div>}
        {schema.map((f) => {
          const id = `cf-${f.key}`;
          const err = errors[f.key];
          const span = f.half ? '' : 'span-2';
          if (f.type === 'image') {
            return (
              <div key={f.key} className={span}>
                <ImageInput id={id} label={f.label} value={values[f.key]} onChange={(v) => set(f.key, v)} />
              </div>
            );
          }
          if (f.type === 'checkbox') {
            return (
              <label key={f.key} className={cx('checkbox', span)}>
                <input type="checkbox" checked={Boolean(values[f.key])} onChange={(e) => set(f.key, e.target.checked)} /> {f.label}
              </label>
            );
          }
          return (
            <div key={f.key} className={cx('field', span)}>
              <label htmlFor={id}>{f.label}{f.required ? ' *' : ''}</label>
              {f.type === 'textarea' ? (
                <textarea id={id} className={cx('textarea', err && 'has-error')} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === 'select' ? (
                <select id={id} className={cx('select', err && 'has-error')} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">{f.options.find((o) => typeof o !== 'string' && o.value === '')?.label || 'Select…'}</option>
                  {f.options.map((o) => {
                    const v = typeof o === 'string' ? o : o.value;
                    const l = typeof o === 'string' ? o : o.label;
                    return v === '' ? null : <option key={v} value={v}>{l}</option>;
                  })}
                </select>
              ) : f.type === 'color' ? (
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <input type="color" className="color-input" value={/^#[0-9a-f]{6}$/i.test(values[f.key]) ? values[f.key] : '#e8dfd0'} onChange={(e) => set(f.key, e.target.value)} aria-label={`${f.label} picker`} />
                  <input id={id} className={cx('input', err && 'has-error')} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder="#E8DFD0" />
                </div>
              ) : (
                <input id={id} className={cx('input', err && 'has-error')} type={f.type === 'number' ? 'number' : 'text'} min={f.type === 'number' ? 0 : undefined} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder || (f.type === 'list' ? 'Separate items with commas' : '')} />
              )}
              {err ? <span className="field-error">{err}</span> : f.type === 'list' ? <span className="field-hint">Separate items with commas</span> : null}
            </div>
          );
        })}
      </form>
    </Modal>
  );
}
