import { pick } from './images';
import { seeded, pickBy, slugify } from '../utils/helpers';

export const WARDROBE_OPTIONS = {
  type: ['Sliding', 'Hinged', 'Walk-in', 'L-shaped', 'Corner', 'Floor-to-ceiling', 'Built-in', 'Freestanding', 'Glass', 'Mirror', 'Loft', 'With dressing table', 'With TV unit'],
  internal: ['Hanging sections', 'Double hanging', 'Drawers', 'Shelves', 'Shoe storage', 'Jewellery trays', 'Accessory organizers', 'Pull-out mirrors', 'Laundry storage', 'Loft storage', 'Soft-close drawers'],
  finish: ['Laminate', 'Acrylic', 'Veneer', 'PU', 'Glass', 'Mirror', 'Wooden finish', 'Textured finish'],
  style: ['Modern', 'Minimalist', 'Luxury', 'Contemporary', 'Scandinavian', 'Classic'],
};

export const STORAGE_SOLUTIONS = [
  { name: 'Modular storage', note: 'Configurable cubes and towers for any wall', price: [18000, 65000] },
  { name: 'Shoe cabinets', note: 'Ventilated tilt-out or shelf cabinets', price: [12000, 42000] },
  { name: 'Utility cabinets', note: 'Tall units for brooms, detergents and tools', price: [16000, 48000] },
  { name: 'Linen storage', note: 'Deep shelves and pull-outs for bedding', price: [14000, 38000] },
  { name: 'Pantry storage', note: 'Larder units with full-extension baskets', price: [22000, 85000] },
  { name: 'Wall storage', note: 'Floating shelves and wall-hung cabinets', price: [8000, 30000] },
  { name: 'Under-bed storage', note: 'Hydraulic lift-up and drawer beds', price: [15000, 45000] },
  { name: 'Hidden storage', note: 'Push-to-open panels that disappear into walls', price: [20000, 70000] },
].map((s, i) => ({ ...s, image: pick(i % 2 ? 'wardrobe' : 'living', i + 2) }));

const typeCost = { Sliding: 1.15, Hinged: 1, 'Walk-in': 2.4, 'L-shaped': 1.6, Corner: 1.2, 'Floor-to-ceiling': 1.35, 'Built-in': 1.25, Freestanding: 0.8, Glass: 1.45, Mirror: 1.3, Loft: 0.7, 'With dressing table': 1.4, 'With TV unit': 1.5 };
const finishCost = { Laminate: 1, Acrylic: 1.35, Veneer: 1.45, PU: 1.55, Glass: 1.5, Mirror: 1.3, 'Wooden finish': 1.7, 'Textured finish': 1.15 };

export const WARDROBES = WARDROBE_OPTIONS.type.map((t, i) => {
  const seed = `wardrobe-${t}`;
  const finish = WARDROBE_OPTIONS.finish[(i * 3) % WARDROBE_OPTIONS.finish.length];
  const style = pickBy(WARDROBE_OPTIONS.style, seed);
  const width = t === 'Walk-in' ? 10 : t === 'Loft' ? 6 : Math.round(5 + seeded(seed) * 5);
  const height = t === 'Loft' ? 2 : t === 'Floor-to-ceiling' ? 10 : 7;
  const base = width * height * 1350 * typeCost[t] * finishCost[finish];
  const image = pick('wardrobe', i);
  const title = t.startsWith('With') ? `Wardrobe ${t.toLowerCase()}` : `${t} wardrobe`;
  return {
    id: `wrd-${slugify(t)}`,
    type: 'wardrobe',
    title,
    wardrobeType: t,
    style,
    finish,
    internal: [0, 2, 4, 6, 10].map((k) => WARDROBE_OPTIONS.internal[(i + k) % WARDROBE_OPTIONS.internal.length]),
    dimensions: `${width}' W × ${height}' H × 2' D`,
    image,
    gallery: [image, pick('bedroom', i), pick('wardrobe', i + 2)],
    priceMin: Math.round((base * 0.9) / 1000) * 1000,
    priceMax: Math.round((base * 1.3) / 1000) * 1000,
    customization: ['Shutter colour', 'Handle profile', 'Internal layout', 'Lighting', 'Loft add-on'].slice(0, 3 + (i % 3)),
    description: `A ${style.toLowerCase()} ${title.toLowerCase()} in ${finish.toLowerCase()}. Internals are planned around how you actually dress — long and short hanging, drawers at hip height, and lofts for seasonal storage.`,
    popularity: Math.round(seeded(seed + 'p') * 1000),
  };
});
