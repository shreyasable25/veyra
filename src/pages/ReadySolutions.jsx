import { useMemo } from 'react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import PackageCard from '../components/common/PackageCard';
import { pick } from '../data/images';
import { unique } from '../utils/helpers';
import { budgetBands } from '../utils/filters';
import { getItems } from '../services/catalog';

export default function ReadySolutions() {
  const filters = useMemo(
    () => [
      { key: 'style', label: 'Style', options: unique(getItems('package').map((p) => p.style)), get: (p) => p.style },
      { key: 'scope', label: 'Scope', options: ['Entire home', 'Single room', 'Kitchen', 'Makeover'], test: (p, s) => (s === 'Entire home' ? /BHK|Home|Luxury|Renovation|Compact/.test(p.title) : s === 'Single room' ? p.rooms.length === 1 : s === 'Kitchen' ? p.rooms.join(' ').includes('Kitchen') : /Makeover/.test(p.title)) },
      budgetBands([[0, 300000, 'Under ₹3L'], [300000, 1000000, '₹3L – ₹10L'], [1000000, Infinity, '₹10L+']]),
    ],
    [],
  );
  return (
    <>
      <PageHeader eyebrow="Ready solutions" title="Curated packages, fixed scope" lead="For homeowners who'd rather not plan everything from scratch — complete BHK packages, single-room makeovers, rental refreshes and renovations with clear scope and budget ranges." crumbs={[{ label: 'Explore', to: '/explore' }, { label: 'Ready Solutions' }]} image={pick('home', 1)} />
      <section className="section section--tight">
        <div className="container">
          <CatalogView items={getItems('package')} filters={filters} renderItem={(p) => <PackageCard key={p.id} pkg={p} />} searchPlaceholder="Search packages" searchFields={(p) => `${p.title} ${p.style} ${p.rooms.join(' ')} ${p.includes.join(' ')}`} />
        </div>
      </section>
    </>
  );
}
