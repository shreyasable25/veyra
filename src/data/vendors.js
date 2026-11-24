import { pick } from './images';
import { slugify, seeded, pickBy } from '../utils/helpers';

export const VENDOR_CATEGORIES = [
  'Interior designers', 'Interior contractors', 'Modular kitchen manufacturers', 'Kitchen installers', 'Wardrobe manufacturers',
  'Carpenter services', 'Tile dealers', 'Marble & granite dealers', 'Flooring contractors', 'False ceiling contractors',
  'Painting contractors', 'Wallpaper installers', 'Lighting shops', 'Furniture stores', 'Sofa manufacturers', 'Curtain vendors',
  'Electrical contractors', 'Plumbing contractors', 'Bathroom renovation specialists', 'Glass & aluminium vendors',
  'Door manufacturers', 'Home renovation companies', 'Architects', 'Civil contractors',
];

export const CITIES = {
  Mumbai: ['Bandra West', 'Andheri West', 'Powai', 'Lower Parel'],
  Bengaluru: ['Indiranagar', 'Whitefield', 'HSR Layout', 'Jayanagar'],
  Delhi: ['Saket', 'Vasant Kunj', 'Defence Colony'],
  Gurugram: ['Golf Course Road', 'Sohna Road'],
  Pune: ['Baner', 'Koregaon Park', 'Kharadi'],
  Hyderabad: ['Jubilee Hills', 'Gachibowli', 'Kondapur'],
  Chennai: ['Adyar', 'Anna Nagar', 'OMR'],
  Kolkata: ['Salt Lake', 'Ballygunge'],
  Ahmedabad: ['Prahlad Nagar', 'SG Highway'],
  Jaipur: ['C-Scheme', 'Malviya Nagar'],
  Kochi: ['Kakkanad', 'Panampilly Nagar'],
};

const NAMES = [
  ['Studio Anvaya', 'Interior designers'], ['Kaarigar Interiors', 'Interior contractors'], ['Hearth Modular Kitchens', 'Modular kitchen manufacturers'],
  ['QuickFit Kitchen Installers', 'Kitchen installers'], ['Almari Wardrobe Works', 'Wardrobe manufacturers'], ['Timberline Carpentry', 'Carpenter services'],
  ['Terra Tile Gallery', 'Tile dealers'], ['Makrana Stone House', 'Marble & granite dealers'], ['Plank & Floor Co.', 'Flooring contractors'],
  ['Skyline Ceilings', 'False ceiling contractors'], ['Brushwork Painting Co.', 'Painting contractors'], ['Papier Wall Studio', 'Wallpaper installers'],
  ['Lumen Light House', 'Lighting shops'], ['Sheesham & Co.', 'Furniture stores'], ['Cushy Sofa Makers', 'Sofa manufacturers'],
  ['Drape Story', 'Curtain vendors'], ['Volt Electricals', 'Electrical contractors'], ['FlowRight Plumbing', 'Plumbing contractors'],
  ['Bathcraft Renovations', 'Bathroom renovation specialists'], ['ClearView Glass & Aluminium', 'Glass & aluminium vendors'],
  ['Dwaar Door Studio', 'Door manufacturers'], ['Navghar Renovations', 'Home renovation companies'], ['Atelier Prism Architects', 'Architects'],
  ['Bedrock Civil Works', 'Civil contractors'], ['Ojas Design House', 'Interior designers'], ['Kitchenette Labs', 'Modular kitchen manufacturers'],
  ['Granito Surfaces', 'Marble & granite dealers'], ['Form & Fold Interiors', 'Interior contractors'], ['Willow Furniture Studio', 'Furniture stores'],
  ['Line & Light Architects', 'Architects'],
];

const SERVICES = {
  'Interior designers': ['Full-home design', '3D visualisation', 'Space planning', 'Turnkey execution', 'Styling'],
  'Interior contractors': ['Turnkey execution', 'Carpentry', 'False ceiling', 'Painting', 'Site supervision'],
  'Modular kitchen manufacturers': ['Kitchen design', 'Factory-made cabinets', 'Countertops', 'Appliance integration', 'Installation'],
  'Kitchen installers': ['Kitchen installation', 'Hardware fitting', 'Countertop fixing', 'Repairs'],
  'Wardrobe manufacturers': ['Sliding wardrobes', 'Walk-in closets', 'Lofts', 'Internal accessories'],
  'Carpenter services': ['Custom furniture', 'Repairs', 'TV units', 'Beds', 'Polishing'],
  'Tile dealers': ['Vitrified tiles', 'Wall tiles', 'Outdoor tiles', 'Laying services'],
  'Marble & granite dealers': ['Italian marble', 'Indian marble', 'Granite counters', 'Polishing'],
  'Flooring contractors': ['Wooden flooring', 'SPC & vinyl', 'Tile laying', 'Floor polishing'],
  'False ceiling contractors': ['Gypsum ceilings', 'POP work', 'Cove lighting', 'Wooden ceilings'],
  'Painting contractors': ['Interior painting', 'Texture paint', 'Waterproofing', 'Polish work'],
  'Wallpaper installers': ['Wallpaper supply', 'Installation', 'Custom murals', 'Removal'],
  'Lighting shops': ['Decorative lights', 'Architectural lights', 'Lighting design', 'Smart lighting'],
  'Furniture stores': ['Living furniture', 'Bedroom furniture', 'Dining sets', 'Custom orders'],
  'Sofa manufacturers': ['Custom sofas', 'Sectionals', 'Re-upholstery', 'Recliners'],
  'Curtain vendors': ['Curtains', 'Blinds', 'Motorised tracks', 'Upholstery fabric'],
  'Electrical contractors': ['Rewiring', 'Lighting points', 'DB upgrades', 'Smart switches'],
  'Plumbing contractors': ['Concealed plumbing', 'Bathroom fittings', 'Leak repair', 'Water heaters'],
  'Bathroom renovation specialists': ['Bathroom remodel', 'Waterproofing', 'Shower partitions', 'Vanities'],
  'Glass & aluminium vendors': ['Shower enclosures', 'Glass partitions', 'Aluminium windows', 'Mirrors'],
  'Door manufacturers': ['Main doors', 'Flush doors', 'Sliding doors', 'Door hardware'],
  'Home renovation companies': ['Full renovation', 'Civil work', 'Kitchen & bath', 'Project management'],
  Architects: ['Architecture', 'Interior architecture', 'Approvals support', 'Landscape'],
  'Civil contractors': ['Masonry', 'Demolition', 'Plastering', 'Structural repairs'],
};

const TESTIMONIALS = [
  ['Ananya R.', 'They listened carefully and the finished kitchen looks exactly like the 3D render. Timelines slipped by a week but communication was clear.'],
  ['Rahul & Meera', 'Very neat site work, and they protected our floors throughout. The wardrobe internals are brilliantly planned.'],
  ['Farhan S.', 'Fair pricing with an itemised quote — no surprises at handover. Would hire again for our next home.'],
  ['Priyanka D.', 'Lovely material suggestions that stayed within budget. The team was patient with our many changes.'],
  ['Vikram N.', 'Quality of finish is excellent. Post-installation support was quick when a hinge needed adjusting.'],
];

const AVAIL = ['Available this week', 'Available this month', 'Limited slots', 'Booked till next month'];

export const VENDORS = NAMES.map(([name, category], i) => {
  const seed = `vendor-${name}`;
  const cityList = Object.keys(CITIES);
  const city = cityList[i % cityList.length];
  const locality = pickBy(CITIES[city], seed);
  const r = seeded(seed);
  const rating = Math.round((3.9 + r * 1.05) * 10) / 10;
  const tier = r > 0.66 ? 'Premium' : r > 0.33 ? 'Mid-range' : 'Budget';
  const base = { Premium: 450000, 'Mid-range': 180000, Budget: 60000 }[tier];
  const isTrade = /dealers|shops|stores|Curtain/.test(category);
  const img = category.match(/kitchen/i) ? 'kitchen' : category.match(/Wardrobe/) ? 'wardrobe' : category.match(/Bathroom|Plumbing/) ? 'bathroom' : category.match(/Lighting/) ? 'lighting' : category.match(/Furniture|Sofa/) ? 'sofa' : 'living';
  return {
    id: `ven-${slugify(name)}`,
    type: 'vendor',
    title: name,
    category,
    city,
    locality,
    rating: Math.min(rating, 4.9),
    reviews: 18 + Math.round(r * 340),
    tier,
    segment: i % 4 === 0 ? ['Residential', 'Commercial'] : i % 4 === 3 ? ['Commercial'] : ['Residential'],
    availability: AVAIL[i % AVAIL.length],
    verified: i % 3 !== 2,
    experience: 4 + Math.round(r * 20),
    projects: 40 + Math.round(r * 600),
    services: SERVICES[category] || ['Consultation', 'Execution'],
    priceMin: isTrade ? null : Math.round((base * (0.6 + r * 0.3)) / 5000) * 5000,
    priceMax: isTrade ? null : Math.round((base * (1.8 + r)) / 5000) * 5000,
    startingNote: isTrade ? `Products from ₹${40 + Math.round(r * 60)} / sq ft` : null,
    image: pick(img, i),
    gallery: [pick(img, i), pick('living', i + 3), pick('bedroom', i + 1), pick('kitchen', i + 2), pick('bathroom', i), pick('dining', i)],
    serviceAreas: [locality, ...CITIES[city].filter((l) => l !== locality)].slice(0, 3).concat(`Greater ${city}`),
    description: `${name} is a ${tier.toLowerCase()} ${category.toLowerCase().replace(/s$/, '')} based in ${locality}, ${city}, with ${4 + Math.round(r * 20)} years of experience across apartments, villas and independent homes.`,
    about: `Founded by a small team of designers and craftspeople, ${name} focuses on honest materials, transparent estimates and careful site management. Every project gets a single point of contact, weekly progress updates and a documented handover. (Sample profile — demo data.)`,
    phone: `+91 98${String(10000000 + Math.round(r * 89999999)).slice(0, 8)}`,
    email: `hello@${slugify(name).replace(/-/g, '')}.example`,
    testimonials: [0, 1, 2].map((k) => {
      const [author, text] = TESTIMONIALS[(i + k) % TESTIMONIALS.length];
      return { author, text, rating: 4 + ((i + k) % 2) };
    }),
    completed: [
      { title: `${pickBy(['3 BHK', '2 BHK', 'Villa', 'Duplex'], seed + 1)} in ${locality}`, year: 2025, image: pick('living', i + 1) },
      { title: `${pickBy(['Kitchen remodel', 'Master suite', 'Living & dining', 'Bathroom refresh'], seed + 2)}`, year: 2024, image: pick('kitchen', i + 1) },
      { title: `${pickBy(['Penthouse', 'Studio apartment', 'Independent house'], seed + 3)}, ${city}`, year: 2024, image: pick('bedroom', i + 2) },
    ],
    logo: name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
  };
});

export const BUDGET_TIERS = ['Budget', 'Mid-range', 'Premium'];
export const AVAILABILITY = AVAIL;
