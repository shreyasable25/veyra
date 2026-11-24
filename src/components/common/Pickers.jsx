import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, FolderPlus } from 'lucide-react';
import Modal from './Modal';
import Media from './Media';
import { useApp } from '../../context/AppContext';
import { itemKey } from '../../utils/helpers';
import { getByKey } from '../../services/catalog';

/** Global "Save to collection" and "Add to project" dialogs (mounted once in Layout). */
export default function Pickers() {
  const { picker, closePicker } = useApp();
  if (!picker) return null;
  return picker.kind === 'collection' ? <CollectionPicker item={picker.item} onClose={closePicker} /> : <ProjectPicker item={picker.item} onClose={closePicker} />;
}

function CollectionPicker({ item, onClose }) {
  const { collections, addToCollection, removeFromCollection, createCollection, toast } = useApp();
  const [name, setName] = useState('');
  const key = itemKey(item);

  const create = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = createCollection(name);
    addToCollection(id, key);
    toast(`Created “${name.trim()}” and saved item`);
    setName('');
  };

  return (
    <Modal open onClose={onClose} title="Save to collection" subtitle={item.title} footer={<button type="button" className="btn btn--primary" onClick={onClose}>Done</button>}>
      <div className="picker-list">
        {collections.map((c) => {
          const inside = c.items.includes(key);
          const cover = getByKey(c.items[0]);
          return (
            <button
              key={c.id}
              type="button"
              className={`picker-row ${inside ? 'is-selected' : ''}`}
              onClick={() => {
                if (inside) {
                  removeFromCollection(c.id, key);
                  toast(`Removed from ${c.name}`);
                } else {
                  addToCollection(c.id, key);
                  toast(`Saved to ${c.name}`);
                }
              }}
            >
              <span className="picker-thumb">{cover ? <Media item={cover} ratio="1x1" /> : null}</span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <strong>{c.name}</strong>
                <span className="xsmall soft" style={{ display: 'block' }}>{c.items.length} items</span>
              </span>
              <span className={`picker-check ${inside ? 'on' : ''}`}>{inside ? <Check /> : <Plus />}</span>
            </button>
          );
        })}
      </div>
      <form onSubmit={create} className="row" style={{ marginTop: 18, flexWrap: 'nowrap' }}>
        <input className="input" placeholder="New collection name" value={name} onChange={(e) => setName(e.target.value)} aria-label="New collection name" />
        <button type="submit" className="btn btn--outline" disabled={!name.trim()}>
          <Plus /> Create
        </button>
      </form>
    </Modal>
  );
}

function ProjectPicker({ item, onClose }) {
  const { projects, addItemToProject, removeItemFromProject, createProject, toast } = useApp();
  const [name, setName] = useState('');
  const key = itemKey(item);
  const defaultQty = item.priceUnit === 'sq ft' ? 100 : 1;

  const create = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = createProject({ name: name.trim(), propertyType: 'Apartment', bhk: '2 BHK', room: 'Entire home', style: item.style || 'Contemporary', budget: 500000, cover: item.image || null });
    addItemToProject(id, key, defaultQty);
    toast(`Created project “${name.trim()}”`);
    setName('');
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Add to project"
      subtitle={item.title}
      footer={
        <>
          <Link to="/projects" className="btn btn--ghost" onClick={onClose}>Open My Projects</Link>
          <button type="button" className="btn btn--primary" onClick={onClose}>Done</button>
        </>
      }
    >
      {projects.length === 0 && <p className="muted small" style={{ marginBottom: 12 }}>You have no projects yet — create one below.</p>}
      <div className="picker-list">
        {projects.map((p) => {
          const inside = p.items.some((i) => i.key === key);
          return (
            <button
              key={p.id}
              type="button"
              className={`picker-row ${inside ? 'is-selected' : ''}`}
              onClick={() => {
                if (inside) {
                  removeItemFromProject(p.id, key);
                  toast(`Removed from ${p.name}`);
                } else {
                  addItemToProject(p.id, key, defaultQty);
                  toast(`Added to ${p.name}`);
                }
              }}
            >
              <span className="picker-thumb picker-thumb--icon"><FolderPlus /></span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <strong>{p.name}</strong>
                <span className="xsmall soft" style={{ display: 'block' }}>{p.bhk} · {p.items.length} items · {p.status}</span>
              </span>
              <span className={`picker-check ${inside ? 'on' : ''}`}>{inside ? <Check /> : <Plus />}</span>
            </button>
          );
        })}
      </div>
      <form onSubmit={create} className="row" style={{ marginTop: 18, flexWrap: 'nowrap' }}>
        <input className="input" placeholder="New project name" value={name} onChange={(e) => setName(e.target.value)} aria-label="New project name" />
        <button type="submit" className="btn btn--outline" disabled={!name.trim()}>
          <Plus /> Create
        </button>
      </form>
    </Modal>
  );
}
