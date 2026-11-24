import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import Tabs from '../components/common/Tabs';
import { INTERIOR_GROUPS, STYLES } from '../data/interiors';
import { pick } from '../data/images';
import { budgetBands } from '../utils/filters';
import { getItems } from '../services/catalog';

export default function Interiors() {
  const [params, setParams] = useSearchParams();
  const group = params.get('group') || 'All';
  const items = useMemo(() => (group === 'All' ? getItems('interior') : getItems('interior').filter((i) => i.group === group)), [group]);
  const subs = group === 'All' ? [] : INTERIOR_GROUPS.find((g) => g.name === group)?.subs || [];

  const filters = useMemo(
    () => [
      ...(subs.length ? [{ key: 'subcategory', label: 'Category', options: subs, get: (i) => i.subcategory, display: 'chips' }] : [{ key: 'group', label: 'Room', options: INTERIOR_GROUPS.map((g) => g.name), get: (i) => i.group }]),
      { key: 'style', label: 'Style', options: STYLES, get: (i) => i.style },
      budgetBands([[0, 200000, 'Under ₹2L'], [200000, 500000, '₹2L – ₹5L'], [500000, 1500000, '₹5L – ₹15L'], [1500000, Infinity, '₹15L+']]),
    ],
    [subs],
  );

  return (
    <>
      <PageHeader
        eyebrow="Interior design catalogue"
        title="Interiors for every room"
        lead="Browse living rooms, bedrooms, bathrooms, pooja rooms and complete home concepts. Filter by style and budget, save what you love and add ideas to a project."
        crumbs={[{ label: 'Interiors' }]}
        image={pick('living', 6)}
      />
      <div className="container" style={{ paddingTop: 8 }}>
        <Tabs
          tabs={['All', ...INTERIOR_GROUPS.map((g) => g.name)]}
          value={group}
          onChange={(g) => setParams(g === 'All' ? {} : { group: g })}
          className="sticky-tabs"
        />
      </div>
      <section className="section section--tight">
        <div className="container">
          <CatalogView
            key={group}
            items={items}
            filters={filters}
            renderItem={(item) => <ItemCard key={item.id} item={item} />}
            searchPlaceholder="Search designs, e.g. “accent wall”"
            searchFields={(i) => `${i.title} ${i.subcategory} ${i.style} ${i.room} ${i.group}`}
          />
        </div>
      </section>
    </>
  );
}
