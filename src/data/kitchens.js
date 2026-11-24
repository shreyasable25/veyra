import { pick } from './images';
import { seeded, pickBy } from '../utils/helpers';

export const KITCHEN_OPTIONS = {
  layout: ['L-shaped', 'U-shaped', 'Straight', 'Parallel', 'Island', 'Peninsula', 'G-shaped', 'Open', 'Closed'],
  style: ['Modern', 'Minimalist', 'Luxury', 'Scandinavian', 'Industrial', 'Traditional Indian', 'Contemporary'],
  finish: ['Matte laminate', 'Gloss laminate', 'Acrylic', 'PU finish', 'Membrane finish', 'Veneer', 'Wooden finish', 'Glass shutters'],
  color: ['White', 'Beige', 'Grey', 'Sage green', 'Olive', 'Navy blue', 'Walnut', 'Two-tone'],
  countertop: ['Granite', 'Quartz', 'Marble', 'Solid surface'],
  backsplash: ['Subway tiles', 'Ceramic tiles', 'Glass', 'Stone', 'Patterned tiles'],
  storage: ['Pantry units', 'Pull-out baskets', 'Corner carousel', 'Magic corner', 'Bottle pull-outs', 'Cutlery organizers', 'Drawer systems', 'Tall units', 'Appliance garages', 'Under-sink storage', 'Overhead cabinets', 'Tandem drawers'],
  appliances: ['Chimney', 'Hob', 'Built-in oven', 'Microwave', 'Dishwasher', 'Refrigerator placement', 'Water purifier'],
};

export const KITCHEN_COLOR_HEX = {
  White: '#F3F1EC',
  Beige: '#E3D5BF',
  Grey: '#A9A7A2',
  'Sage green': '#9AA58A',
  Olive: '#6B7351',
  'Navy blue': '#2E3A52',
  Walnut: '#6B4A33',
  'Two-tone': 'linear-gradient(135deg, #F3F1EC 50%, #6B4A33 50%)',
};

export const LAYOUT_INFO = {
  'L-shaped': 'Two adjoining walls; the most versatile layout for 80–150 sq ft kitchens.',
  'U-shaped': 'Three walls of counter and storage — ideal for serious cooks.',
  Straight: 'Everything on one wall; perfect for studios and compact homes.',
  Parallel: 'Two facing runs; efficient galley workflow with a wet/dry split.',
  Island: 'A freestanding island for prep, breakfast and gathering.',
  Peninsula: 'A connected island that defines open-plan zones.',
  'G-shaped': 'A U-shape with a partial fourth leg for extra counter.',
  Open: 'Flows into living/dining — finish choices matter more.',
  Closed: 'Traditional enclosed kitchen that contains tadka and noise.',
};

const finishCost = { 'Matte laminate': 1, 'Gloss laminate': 1.05, Acrylic: 1.35, 'PU finish': 1.55, 'Membrane finish': 1.15, Veneer: 1.45, 'Wooden finish': 1.7, 'Glass shutters': 1.4 };
const layoutSize = { 'L-shaped': [90, 140], 'U-shaped': [120, 180], Straight: [50, 80], Parallel: [80, 120], Island: [160, 240], Peninsula: [130, 190], 'G-shaped': [140, 200], Open: [110, 170], Closed: [80, 120] };

const NAMES = ['Alder', 'Sable', 'Juniper', 'Ember', 'Ivory', 'Moss', 'Harbor', 'Linen', 'Basalt', 'Saffron', 'Fern', 'Clay', 'Onyx', 'Willow', 'Cedar', 'Pebble', 'Dune', 'Slate'];

export const KITCHENS = NAMES.map((name, i) => {
  const seed = `kitchen-${name}`;
  const layout = KITCHEN_OPTIONS.layout[i % KITCHEN_OPTIONS.layout.length];
  const style = KITCHEN_OPTIONS.style[(i * 3) % KITCHEN_OPTIONS.style.length];
  const finish = KITCHEN_OPTIONS.finish[(i * 5) % KITCHEN_OPTIONS.finish.length];
  const color = KITCHEN_OPTIONS.color[(i * 7 + 1) % KITCHEN_OPTIONS.color.length];
  const countertop = pickBy(KITCHEN_OPTIONS.countertop, seed + 'c');
  const backsplash = pickBy(KITCHEN_OPTIONS.backsplash, seed + 'b');
  const [smin, smax] = layoutSize[layout];
  const size = Math.round(smin + (smax - smin) * seeded(seed));
  const base = size * 1850 * finishCost[finish] * (style === 'Luxury' ? 1.45 : 1);
  const storage = [0, 4, 8, 10].map((k) => KITCHEN_OPTIONS.storage[(i + k) % KITCHEN_OPTIONS.storage.length]);
  const image = pick('kitchen', i);
  return {
    id: `kit-${name.toLowerCase()}`,
    type: 'kitchen',
    title: `The ${name} Kitchen`,
    subtitle: `${layout} · ${style}`,
    layout,
    style,
    finish,
    color,
    countertop,
    backsplash,
    storage,
    appliances: KITCHEN_OPTIONS.appliances.filter((_, k) => (k + i) % 3 !== 0),
    size,
    sizeLabel: `${size} sq ft`,
    image,
    gallery: [image, pick('kitchen', i + 3), pick('kitchen', i + 5)],
    priceMin: Math.round((base * 0.9) / 5000) * 5000,
    priceMax: Math.round((base * 1.35) / 5000) * 5000,
    description: `${LAYOUT_INFO[layout]} This ${style.toLowerCase()} scheme pairs ${color.toLowerCase()} ${finish.toLowerCase()} shutters with a ${countertop.toLowerCase()} counter and a ${backsplash.toLowerCase()} backsplash. Carcasses are BWP marine ply with soft-close hardware as standard.`,
    popularity: Math.round(seeded(seed + 'p') * 1000),
  };
});
