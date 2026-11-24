import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import Tabs from '../components/common/Tabs';
import { pick } from '../data/images';
import { unique } from '../utils/helpers';
import { budgetBands } from '../utils/filters';
import { getItems } from '../services/catalog';

export default function CeilingLighting() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'lighting' ? 'lighting' : 'ceilings';
  const ceilingFilters = useMemo(() => [{ key: 'room', label: 'Room', options: unique(getItems('ceiling').map((c) => c.room)), get: (c) => c.room }, budgetBands([[0, 100, 'Under ₹100 / sq ft'], [100, 200, '₹100 – ₹200'], [200, Infinity, '₹200+']], 'price', 'Rate')], []);
  const lightFilters = useMemo(
    () => [
      { key: 'category', label: 'Type', options: unique(getItems('light').map((l) => l.category)), get: (l) => l.category },
      { key: 'style', label: 'Style', options: unique(getItems('light').map((l) => l.style)), get: (l) => l.style, display: 'chips' },
      { key: 'colorTemp', label: 'Colour temperature', options: unique(getItems('light').map((l) => l.colorTemp)), get: (l) => l.colorTemp },
      budgetBands([[0, 3000, 'Under ₹3K'], [3000, 10000, '₹3K – ₹10K'], [10000, Infinity, '₹10K+']]),
    ],
    [],
  );
  return (
    <>
      <PageHeader eyebrow="Ceiling & lighting" title="Light, layered well" lead="False ceiling designs from simple drops to wooden slats, and a lighting library with style, colour temperature, room usage and demo prices." crumbs={[{ label: 'Interiors', to: '/interiors' }, { label: 'Ceiling & Lighting' }]} image={pick('lighting', 0)} />
      <div className="container">
        <Tabs tabs={[{ value: 'ceilings', label: `False ceilings (${getItems('ceiling').length})` }, { value: 'lighting', label: `Lighting (${getItems('light').length})` }]} value={tab} onChange={(t) => setParams({ tab: t })} />
      </div>
      <section className="section section--tight">
        <div className="container">
          {tab === 'ceilings' ? (
            <CatalogView key="c" items={getItems('ceiling')} filters={ceilingFilters} renderItem={(c) => <ItemCard key={c.id} item={c} />} searchPlaceholder="Search ceilings" />
          ) : (
            <CatalogView key="l" items={getItems('light')} filters={lightFilters} renderItem={(l) => <ItemCard key={l.id} item={l} />} searchPlaceholder="Search lights" searchFields={(l) => `${l.title} ${l.category} ${l.style} ${l.usage}`} />
          )}
        </div>
      </section>
    </>
  );
}
