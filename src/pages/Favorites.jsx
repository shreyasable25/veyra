import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Bookmark } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ItemCard from '../components/common/ItemCard';
import VendorCard from '../components/common/VendorCard';
import PackageCard from '../components/common/PackageCard';
import EmptyState from '../components/common/EmptyState';
import Tabs from '../components/common/Tabs';
import { useApp } from '../context/AppContext';
import { getByKey, TYPE_META } from '../services/catalog';
import { unique } from '../utils/helpers';

export const renderAny = (item) =>
  item.type === 'vendor' ? <VendorCard key={item.id} vendor={item} /> : item.type === 'package' ? <PackageCard key={item.id} pkg={item} /> : <ItemCard key={`${item.type}-${item.id}`} item={item} metaCount={2} />;

export default function Favorites() {
  const { favorites, openCollectionPicker } = useApp();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || 'all';
  const [sort, setSort] = useState('recent');
  const items = useMemo(() => favorites.map(getByKey).filter(Boolean), [favorites]);
  const types = unique(items.map((i) => i.type));
  const shown = useMemo(() => {
    const l = type === 'all' ? items : items.filter((i) => i.type === type);
    return sort === 'name' ? [...l].sort((a, b) => a.title.localeCompare(b.title)) : l;
  }, [items, type, sort]);

  return (
    <>
      <PageHeader
        eyebrow="Favourites"
        title="Everything you've saved"
        lead="Designs, kitchens, wardrobes, surfaces, palettes, furniture, vendors and packages — organise them into collections."
        crumbs={[{ label: 'Favourites' }]}
        aside={<div className="row" style={{ justifyContent: 'flex-end' }}><Link to="/collections" className="btn btn--outline"><Bookmark /> My collections</Link></div>}
      />
      <div className="container">
        <Tabs tabs={[{ value: 'all', label: `All (${items.length})` }, ...types.map((t) => ({ value: t, label: `${TYPE_META[t].plural} (${items.filter((i) => i.type === t).length})` }))]} value={type} onChange={(t) => setParams(t === 'all' ? {} : { type: t })} />
      </div>
      <section className="section section--tight">
        <div className="container">
          {items.length === 0 ? (
            <EmptyState icon={Heart} title="No favourites yet" text="Tap the heart on any design, material, product or vendor to save it here." action={<Link to="/explore" className="btn btn--primary">Start exploring</Link>} />
          ) : shown.length === 0 ? (
            <EmptyState icon={Heart} title="Nothing saved in this category" text="Saved items of this type will appear here." action={<button type="button" className="btn btn--outline" onClick={() => setParams({})}>Show all favourites</button>} />
          ) : (
            <>
              <div className="toolbar">
                <span className="small muted">{shown.length} saved</span>
                <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort favourites">
                  <option value="recent">Recently saved</option>
                  <option value="name">Name A–Z</option>
                </select>
              </div>
              <div className="grid grid-3">
                {shown.map((item) => (
                  <div key={`${item.type}-${item.id}`} className="fav-wrap">
                    {renderAny(item)}
                    <button type="button" className="fav-collect" onClick={() => openCollectionPicker(item)}>
                      <Bookmark /> Add to collection
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
