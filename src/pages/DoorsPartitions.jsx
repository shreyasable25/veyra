import { useMemo } from 'react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import { pick } from '../data/images';
import { unique } from '../utils/helpers';
import { getItems } from '../services/catalog';

export default function DoorsPartitions() {
  const filters = useMemo(
    () => [
      { key: 'group', label: 'Range', options: ['Doors', 'Windows', 'Partitions'], get: (d) => d.group, display: 'chips' },
      { key: 'category', label: 'Type', options: getItems('door').map((d) => d.category), get: (d) => d.category },
      { key: 'style', label: 'Style', options: unique(getItems('door').map((d) => d.style)), get: (d) => d.style },
    ],
    [],
  );
  return (
    <>
      <PageHeader eyebrow="Doors, windows & partitions" title="Thresholds and dividers" lead="Main doors, flush and veneer doors, aluminium and UPVC windows, glass and CNC partitions — with materials, dimensions and estimated pricing." crumbs={[{ label: 'Interiors', to: '/interiors' }, { label: 'Doors & Partitions' }]} image={pick('home', 3)} />
      <section className="section section--tight">
        <div className="container">
          <CatalogView items={getItems('door')} filters={filters} renderItem={(d) => <ItemCard key={d.id} item={d} />} searchPlaceholder="Search doors, windows, partitions" searchFields={(d) => `${d.title} ${d.category} ${d.material} ${d.style}`} />
        </div>
      </section>
    </>
  );
}
