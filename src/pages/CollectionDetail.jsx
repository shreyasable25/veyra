import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, X, Bookmark } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import { renderAny } from './Favorites';
import { useApp } from '../context/AppContext';
import { getByKey } from '../services/catalog';
import { itemKey } from '../utils/helpers';

export default function CollectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { collections, updateCollection, deleteCollection, removeFromCollection, toast } = useApp();
  const col = collections.find((c) => c.id === id);
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [form, setForm] = useState({ name: col?.name || '', description: col?.description || '' });

  if (!col) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="Collection not found" action={<Link to="/collections" className="btn btn--primary">All collections</Link>} />
      </div>
    );
  }
  const items = col.items.map(getByKey).filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow="Collection"
        title={col.name}
        lead={col.description || `${items.length} saved items`}
        crumbs={[{ label: 'Collections', to: '/collections' }, { label: col.name }]}
        aside={
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => { setForm({ name: col.name, description: col.description || '' }); setEdit(true); }}><Pencil /> Rename</button>
            <button type="button" className="btn btn--danger btn--sm" onClick={() => setConfirm(true)}><Trash2 /> Delete</button>
          </div>
        }
      />
      <section className="section section--tight">
        <div className="container">
          {items.length === 0 ? (
            <EmptyState icon={Bookmark} title="This collection is empty" text="Use “Add to collection” from your favourites or any item page." action={<Link to="/favorites" className="btn btn--primary">Go to favourites</Link>} />
          ) : (
            <div className="grid grid-3">
              {items.map((item) => (
                <div key={itemKey(item)} className="fav-wrap">
                  {renderAny(item)}
                  <button type="button" className="fav-collect" onClick={() => { removeFromCollection(col.id, itemKey(item)); toast(`Removed from ${col.name}`); }}>
                    <X /> Remove from collection
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Edit collection"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setEdit(false)}>Cancel</button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={form.name.trim().length < 2}
              onClick={() => { updateCollection(col.id, { name: form.name.trim(), description: form.description }); toast('Collection updated'); setEdit(false); }}
            >
              Save
            </button>
          </>
        }
      >
        <div className="stack">
          <div className="field">
            <label htmlFor="ce-name">Name</label>
            <input id="ce-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="ce-desc">Description</label>
            <input id="ce-desc" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
      </Modal>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete collection?"
        subtitle={col.name}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm(false)}>Cancel</button>
            <button type="button" className="btn btn--danger" onClick={() => { deleteCollection(col.id); toast('Collection deleted'); navigate('/collections'); }}>Delete</button>
          </>
        }
      >
        <p className="muted">Items stay in your favourites — only the collection is removed.</p>
      </Modal>
    </>
  );
}
