import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Bookmark } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Media from '../components/common/Media';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import { useApp } from '../context/AppContext';
import { getByKey } from '../services/catalog';

export default function Collections() {
  const { collections, createCollection, toast } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (collections.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) return setError('You already have a collection with that name');
    createCollection(name, desc);
    toast(`Collection “${name.trim()}” created`);
    setOpen(false);
    setName('');
    setDesc('');
    setError('');
    return undefined;
  };

  return (
    <>
      <PageHeader
        eyebrow="Collections"
        title="Your mood boards"
        lead="Group favourites into collections — a dream home board, kitchen ideas, flooring shortlists or vendors to call."
        crumbs={[{ label: 'Favourites', to: '/favorites' }, { label: 'Collections' }]}
        aside={<div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn btn--primary" onClick={() => setOpen(true)}><Plus /> New collection</button></div>}
      />
      <section className="section section--tight">
        <div className="container">
          {collections.length === 0 ? (
            <EmptyState icon={Bookmark} title="No collections yet" text="Create one to start grouping your favourites." action={<button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>Create a collection</button>} />
          ) : (
            <div className="grid grid-3">
              {collections.map((c) => {
                const items = c.items.map(getByKey).filter(Boolean);
                return (
                  <Link key={c.id} to={`/collections/${c.id}`} className="collection-card fade-in">
                    <div className="collection-card__mosaic">
                      {[0, 1, 2].map((i) => (items[i] ? <Media key={i} item={items[i]} ratio="1x1" /> : <div key={i} className="collection-card__blank" />))}
                    </div>
                    <div className="collection-card__body">
                      <h3>{c.name}</h3>
                      <span className="small muted">{items.length} {items.length === 1 ? 'item' : 'items'}{c.description ? ` · ${c.description}` : ''}</span>
                    </div>
                  </Link>
                );
              })}
              <button type="button" className="new-project-tile" onClick={() => setOpen(true)}>
                <Plus />
                <span>New collection</span>
              </button>
            </div>
          )}
        </div>
      </section>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New collection"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="col-form" className="btn btn--primary">Create</button>
          </>
        }
      >
        <form id="col-form" className="stack" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="c-name">Name</label>
            <input id="c-name" className={`input ${error ? 'has-error' : ''}`} value={name} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="e.g. Guest bathroom" autoFocus />
            {error && <span className="field-error">{error}</span>}
          </div>
          <div className="field">
            <label htmlFor="c-desc">Description (optional)</label>
            <input id="c-desc" className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
        </form>
      </Modal>
    </>
  );
}
