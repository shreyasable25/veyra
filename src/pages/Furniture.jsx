import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import Tabs from '../components/common/Tabs';
import { FURNITURE_GROUPS } from '../data/furniture';
import { pick } from '../data/images';
import { budgetBands } from '../utils/filters';
import { unique } from '../utils/helpers';
import { getItems } from '../services/catalog';

export default function Furniture() {
  const [params, setParams] = useSearchParams();
  const group = params.get('group') || 'All';
  const items = useMemo(() => (group === 'All' ? getItems('furniture') : getItems('furniture').filter((f) => f.group === group)), [group]);
  const filters = useMemo(
    () => [
      { key: 'category', label: 'Category', options: group === 'All' ? unique(getItems('furniture').map((f) => f.category)) : FURNITURE_GROUPS[group], get: (f) => f.category },
      { key: 'color', label: 'Colour', options: unique(items.map((f) => f.color)), get: (f) => f.color, display: 'chips' },
      budgetBands([[0, 10000, 'Under ₹10K'], [10000, 30000, '₹10K – ₹30K'], [30000, 60000, '₹30K – ₹60K'], [60000, Infinity, '₹60K+']], 'price', 'Price'),
    ],
    [group, items],
  );
  return (
    <>
      <PageHeader eyebrow="Furniture & decor" title="Furniture for the way you live" lead="Sofas, beds, dining, home office and decor — with materials, dimensions and prices in INR. Save to your wishlist or add straight into a project." crumbs={[{ label: 'Furniture' }]} image={pick('sofa', 0)} />
      <div className="container">
        <Tabs tabs={['All', ...Object.keys(FURNITURE_GROUPS)]} value={group} onChange={(g) => setParams(g === 'All' ? {} : { group: g })} />
      </div>
      <section className="section section--tight">
        <div className="container">
          <CatalogView key={group} items={items} filters={filters} gridClass="grid grid-3 catalog-grid" renderItem={(f) => <ItemCard key={f.id} item={f} ratio="1x1" />} searchPlaceholder="Search sofas, oak, rugs…" searchFields={(f) => `${f.title} ${f.category} ${f.material} ${f.color}`} />
        </div>
      </section>
    </>
  );
}
