import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import VendorCard from '../components/common/VendorCard';
import { VENDOR_CATEGORIES, CITIES, BUDGET_TIERS, AVAILABILITY } from '../data/vendors';
import { pick } from '../data/images';
import { getItems } from '../services/catalog';


const SORTS = [
  { value: 'rating', label: 'Highest rated', fn: (a, b) => b.rating - a.rating },
  { value: 'reviews', label: 'Most reviewed', fn: (a, b) => b.reviews - a.reviews },
  { value: 'experience', label: 'Most experienced', fn: (a, b) => b.experience - a.experience },
  { value: 'name', label: 'Name: A–Z', fn: (a, b) => a.title.localeCompare(b.title) },
];

export default function Vendors() {
  const filters = useMemo(
    () => [
      { key: 'category', label: 'Service category', options: VENDOR_CATEGORIES.filter((c) => getItems('vendor').some((v) => v.category === c)), get: (v) => v.category },
      { key: 'city', label: 'City', options: Object.keys(CITIES), get: (v) => v.city, display: 'chips' },
      { key: 'locality', label: 'Locality', options: [...new Set(getItems('vendor').map((v) => v.locality))].sort(), get: (v) => v.locality },
      { key: 'tier', label: 'Budget', options: BUDGET_TIERS, get: (v) => v.tier, display: 'chips' },
      { key: 'rating', label: 'Rating', options: ['4.5 & above', '4.0 & above'], test: (v, s) => v.rating >= (s.startsWith('4.5') ? 4.5 : 4) },
      { key: 'segment', label: 'Projects', options: ['Residential', 'Commercial'], get: (v) => v.segment, display: 'chips' },
      { key: 'availability', label: 'Availability (demo)', options: AVAILABILITY, get: (v) => v.availability },
    ],
    [],
  );
  return (
    <>
      <PageHeader
        eyebrow="Find professionals"
        title="The people who build it"
        lead="Interior designers, contractors, kitchen and wardrobe makers, stone dealers, electricians and more — across 11 Indian cities."
        crumbs={[{ label: 'Vendors' }]}
        image={pick('living', 5)}
        aside={
          <div className="demo-note" style={{ background: 'rgba(252,250,246,.92)' }}>
            <Info />
            <span>All vendors, ratings, reviews, availability and “verified” badges on this page are mock demo data. No real businesses are listed or endorsed.</span>
          </div>
        }
      />
      <section className="section section--tight">
        <div className="container">
          <CatalogView
            items={getItems('vendor')}
            filters={filters}
            sorts={SORTS}
            renderItem={(v) => <VendorCard key={v.id} vendor={v} />}
            searchPlaceholder="Search by vendor name or service"
            searchFields={(v) => `${v.title} ${v.category} ${v.services.join(' ')} ${v.city} ${v.locality}`}
            emptyText="No demo vendors match those filters. Try another city or category."
          />
          <div className="panel row row--between" style={{ marginTop: 56 }}>
            <div>
              <h3>Not sure who you need?</h3>
              <p className="muted small" style={{ marginTop: 6 }}>Describe your project once and we'll simulate matching you with the right professionals.</p>
            </div>
            <Link to="/quote" className="btn btn--primary">Start a quote request</Link>
          </div>
        </div>
      </section>
    </>
  );
}
