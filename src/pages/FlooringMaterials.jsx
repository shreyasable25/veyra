import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scale } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import Texture from '../components/common/Texture';
import { MATERIAL_FILTERS } from '../data/materials';
import { unique } from '../utils/helpers';
import { budgetBands } from '../utils/filters';
import { perAreaPrice, getUnit } from '../utils/units';
import { getItems } from '../services/catalog';

const SORTS = [
  { value: 'popular', label: 'Most popular', fn: (a, b) => b.popularity - a.popularity },
  { value: 'price-asc', label: 'Price: low to high', fn: (a, b) => a.priceMin - b.priceMin },
  { value: 'price-desc', label: 'Price: high to low', fn: (a, b) => b.priceMax - a.priceMax },
  { value: 'name', label: 'Name: A–Z', fn: (a, b) => a.title.localeCompare(b.title) },
];

export default function FlooringMaterials() {
  const filters = useMemo(
    () => [
      { key: 'materialType', label: 'Material', options: MATERIAL_FILTERS.materialType, get: (m) => m.materialType },
      { key: 'category', label: 'Type', options: unique(getItems('material').map((m) => m.category)), get: (m) => m.category },
      { key: 'finish', label: 'Finish', options: MATERIAL_FILTERS.finish, get: (m) => m.finish, display: 'chips' },
      { key: 'sizeClass', label: 'Size', options: MATERIAL_FILTERS.sizeClass, get: (m) => m.sizeClass, display: 'chips' },
      { key: 'applications', label: 'Area of application', options: MATERIAL_FILTERS.applications, get: (m) => m.applications },
      budgetBands([[0, 80, `Under ₹${perAreaPrice(80)}`], [80, 200, `₹${perAreaPrice(80)} – ₹${perAreaPrice(200)}`], [200, 600, `₹${perAreaPrice(200)} – ₹${perAreaPrice(600)}`], [600, Infinity, `₹${perAreaPrice(600)}+`]], 'price', `Price per ${getUnit()}`),
    ],
    [],
  );
  const cats = MATERIAL_FILTERS.materialType.map((t) => ({ t, m: getItems('material').find((x) => x.materialType === t), n: getItems('material').filter((x) => x.materialType === t).length }));
  return (
    <>
      <PageHeader
        eyebrow="Flooring, tiles & marble studio"
        title="The surface library"
        lead="Tiles, natural stone, Italian and Indian marble, wood and seamless floors — with finish, size, application and indicative Indian pricing per square foot or metre."
        crumbs={[{ label: 'Materials' }]}
        aside={
          <Link to="/compare" className="compare-cta">
            <Scale />
            <div>
              <strong>Not sure which to pick?</strong>
              <span>Compare up to three materials side by side</span>
            </div>
            <ArrowRight />
          </Link>
        }
      >
        <div className="mat-type-row">
          {cats.map(({ t, m, n }) => (
            <Link key={t} to={`/materials?materialType=${encodeURIComponent(t)}`} className="mat-type">
              <Texture texture={{ ...m.texture, finish: m.finish }} />
              <div>
                <strong>{t}</strong>
                <span>{n} options</span>
              </div>
            </Link>
          ))}
        </div>
      </PageHeader>
      <section className="section section--tight">
        <div className="container">
          <CatalogView items={getItems('material')} filters={filters} sorts={SORTS} gridClass="grid grid-3 catalog-grid" renderItem={(m) => <ItemCard key={m.id} item={m} metaCount={5} ratio="4x3" />} searchPlaceholder="Search marble, oak, terrazzo…" searchFields={(m) => `${m.title} ${m.category} ${m.color} ${m.finish} ${m.materialType}`} pageSize={15} />
        </div>
      </section>
    </>
  );
}
