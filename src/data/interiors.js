import { pick, roomGroup } from './images';
import { slugify, seeded, pickBy } from '../utils/helpers';

export const STYLES = [
  'Modern',
  'Minimalist',
  'Luxury',
  'Contemporary',
  'Indian Modern',
  'Scandinavian',
  'Japandi',
  'Traditional',
  'Industrial',
];

const MATERIAL_PHRASES = [
  'oak & limewash',
  'walnut & travertine',
  'linen & brushed brass',
  'cane & terracotta',
  'fluted ash & ivory',
  'teak & sage plaster',
  'microcement & boucle',
  'marble & smoked glass',
  'rattan & jute',
  'veneer & warm stone',
];

const PALETTES = [
  ['#EFE7DB', '#C9B59C', '#6B4A33', '#2A2623'],
  ['#F4F0E8', '#D8D2C4', '#8A9479', '#3B3A35'],
  ['#F2E9DC', '#B99773', '#7A5638', '#2E2420'],
  ['#ECE8E1', '#BDB5A6', '#5F6A4C', '#262421'],
  ['#F6F1EA', '#E0C9A6', '#A0714F', '#3A2E26'],
];

/* ---------- Rooms ---------- */
export const ROOMS = [
  { name: 'Living Room', styles: ['Contemporary', 'Japandi', 'Luxury'], blurb: 'Gathering spaces with considered seating, media walls and layered light.' },
  { name: 'Master Bedroom', styles: ['Minimalist', 'Luxury', 'Modern'], blurb: 'Calm retreats with upholstered backdrops and built-in storage.' },
  { name: 'Guest Bedroom', styles: ['Scandinavian', 'Contemporary'], blurb: 'Welcoming, flexible rooms that double as a study or den.' },
  { name: 'Kids Bedroom', styles: ['Scandinavian', 'Modern'], blurb: 'Playful, safe and grow-with-me layouts for younger ones.' },
  { name: 'Kitchen', styles: ['Modern', 'Minimalist', 'Industrial'], blurb: 'Modular kitchens planned around the way Indian homes cook.' },
  { name: 'Dining Room', styles: ['Contemporary', 'Traditional'], blurb: 'Dining zones, crockery units and statement pendants.' },
  { name: 'Bathroom', styles: ['Modern', 'Luxury'], blurb: 'Spa-like bathrooms with smart wet and dry zoning.' },
  { name: 'Home Office', styles: ['Minimalist', 'Modern'], blurb: 'Focused workspaces with built-in storage and good light.' },
  { name: 'Study Room', styles: ['Scandinavian', 'Contemporary'], blurb: 'Quiet corners for reading, learning and hobbies.' },
  { name: 'Balcony', styles: ['Japandi', 'Indian Modern'], blurb: 'Compact outdoor rooms with greenery and seating.' },
  { name: 'Entrance / Foyer', styles: ['Luxury', 'Indian Modern'], blurb: 'First impressions — consoles, shoe storage and panels.' },
  { name: 'Pooja Room', styles: ['Indian Modern', 'Traditional'], blurb: 'Serene mandirs in wood, marble and backlit jaali.' },
  { name: 'Walk-in Closet', styles: ['Luxury', 'Minimalist'], blurb: 'Dressing rooms with open shelving and glass shutters.' },
  { name: 'Utility / Laundry Room', styles: ['Modern', 'Minimalist'], blurb: 'Hard-working utility zones that stay tidy.' },
  { name: 'Entire Home Interiors', styles: ['Contemporary', 'Indian Modern', 'Luxury'], blurb: 'Cohesive design language across every room.' },
].map((r, i) => ({
  ...r,
  slug: slugify(r.name),
  image: pick(roomGroup[r.name] || 'living', i + 1),
}));

/* ---------- Interior catalogue groups ---------- */
export const INTERIOR_GROUPS = [
  {
    name: 'Living Room',
    room: 'Living Room',
    subs: ['Modern living rooms', 'Minimalist', 'Luxury', 'Contemporary', 'Indian modern', 'Scandinavian', 'Japandi', 'Traditional', 'Compact apartment living rooms', 'TV unit designs', 'Accent walls', 'False ceiling designs'],
  },
  {
    name: 'Bedroom',
    room: 'Master Bedroom',
    subs: ['Master bedroom', 'Small bedroom', 'Luxury bedroom', 'Minimal bedroom', 'Kids bedroom', 'Guest bedroom', 'Bed backdrop panels', 'Headboard designs', 'Bedside storage', 'Dressing area', 'Bedroom lighting'],
  },
  { name: 'Dining Room', room: 'Dining Room', subs: ['Dining room interiors', 'Dining table designs', 'Dining wall decor', 'Crockery units', 'Display units', 'Pendant lights'] },
  {
    name: 'Bathroom',
    room: 'Bathroom',
    subs: ['Modern bathrooms', 'Luxury bathrooms', 'Compact bathrooms', 'Shower partitions', 'Vanity units', 'Mirror designs', 'Storage', 'Wall and floor combinations'],
  },
  { name: 'Home Office', room: 'Home Office', subs: ['Work desks', 'Built-in storage', 'Study tables', 'Shelving', 'Ergonomic setups', 'Compact workspaces'] },
  { name: 'Balcony', room: 'Balcony', subs: ['Small balconies', 'Garden balconies', 'Seating', 'Vertical gardens', 'Outdoor flooring', 'Balcony lighting'] },
  { name: 'Pooja Room', room: 'Pooja Room', subs: ['Contemporary mandir', 'Wooden mandir', 'Marble mandir', 'Wall-mounted mandir', 'Compact pooja cabinets', 'Backlit panels'] },
  { name: 'Entrance & Foyer', room: 'Entrance / Foyer', subs: ['Shoe storage', 'Console tables', 'Entrance partitions', 'Decorative panels', 'Mirror arrangements', 'Seating'] },
  { name: 'Whole Home', room: 'Entire Home Interiors', subs: ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Villa', 'Duplex', 'Studio apartments'] },
];

const roomPriceBase = {
  'Living Room': [180000, 650000],
  'Master Bedroom': [150000, 520000],
  'Dining Room': [90000, 320000],
  Bathroom: [80000, 380000],
  'Home Office': [60000, 220000],
  Balcony: [35000, 160000],
  'Pooja Room': [45000, 260000],
  'Entrance / Foyer': [40000, 180000],
  'Entire Home Interiors': [650000, 3200000],
};

const bhkScale = { '1 BHK': 0.6, '2 BHK': 0.9, '3 BHK': 1.3, '4 BHK': 1.8, Villa: 2.6, Duplex: 2.2, 'Studio apartments': 0.45 };

const styleFromSub = (sub) => STYLES.find((s) => sub.toLowerCase().includes(s.toLowerCase()));

const FEATURE_POOL = [
  'Concealed cove lighting',
  'Full-height storage',
  'Fluted wood panelling',
  'Textured limewash walls',
  'Engineered oak flooring',
  'Integrated media wall',
  'Soft-close hardware throughout',
  'Layered window treatments',
  'Brass inlay detailing',
  'Custom upholstered seating',
  'Moisture-resistant BWP ply',
  'Statement pendant cluster',
];

export const INTERIORS = INTERIOR_GROUPS.flatMap((group, gi) =>
  group.subs.flatMap((sub, si) => {
    const copies = gi < 2 && si < 4 ? 2 : 1;
    return Array.from({ length: copies }, (_, c) => {
      const seed = `${group.name}-${sub}-${c}`;
      const style = styleFromSub(sub) || pickBy(STYLES, seed);
      const [lo, hi] = roomPriceBase[group.room] || [100000, 400000];
      const scale = (bhkScale[sub] || 1) * (style === 'Luxury' ? 1.6 : style === 'Minimalist' ? 0.85 : 1);
      const r = seeded(seed);
      const priceMin = Math.round((lo + (hi - lo) * r * 0.4) * scale / 5000) * 5000;
      const priceMax = Math.round((priceMin * (1.6 + r * 0.6)) / 5000) * 5000;
      const phrase = pickBy(MATERIAL_PHRASES, seed + 'm');
      const area = group.room === 'Entire Home Interiors'
        ? Math.round(450 + (bhkScale[sub] || 1) * 700)
        : Math.round(60 + r * 220);
      const image = pick(roomGroup[group.room] || 'living', gi * 3 + si + c * 5);
      return {
        id: `int-${slugify(group.name)}-${slugify(sub)}${c ? `-${c + 1}` : ''}`,
        type: 'interior',
        title: c ? `${sub} — ${style.toLowerCase()} edit` : `${sub}, in ${phrase}`,
        group: group.name,
        room: group.room,
        subcategory: sub,
        style,
        image,
        gallery: [image, pick(roomGroup[group.room] || 'living', gi + si + 2), pick(roomGroup[group.room] || 'living', gi + si + 4)],
        priceMin,
        priceMax,
        area,
        palette: pickBy(PALETTES, seed + 'p'),
        features: [0, 3, 7].map((k) => FEATURE_POOL[(Math.floor(r * 100) + k + si) % FEATURE_POOL.length]),
        description: `A ${style.toLowerCase()} take on ${sub.toLowerCase()}, built around ${phrase}. Proportions are planned for typical Indian apartment dimensions, with storage folded into the architecture so the room stays calm and uncluttered.`,
        popularity: Math.round(r * 1000),
      };
    });
  }),
);

export const TRENDING_STYLES = [
  { name: 'Japandi', note: 'Japanese restraint, Scandinavian warmth', image: pick('living', 5) },
  { name: 'Indian Modern', note: 'Craft, cane and warm stone', image: pick('living', 8) },
  { name: 'Quiet Luxury', note: 'Tonal layers and tactile finishes', image: pick('bedroom', 3) },
  { name: 'Warm Minimal', note: 'Fewer things, better made', image: pick('living', 2) },
  { name: 'Contemporary Classic', note: 'Mouldings meet modern lines', image: pick('dining', 1) },
];
