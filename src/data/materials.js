import { slugify } from '../utils/helpers';

/**
 * Surface catalogue: tiles, natural stone, marble and other flooring.
 * `texture` drives the CSS-rendered swatch in <Texture />.
 */
const T = (kind, base, accent, extra = {}) => ({ kind, base, accent, ...extra });

const raw = [
  // ---- Tiles
  ['Vitrified tiles', 'Tiles', 'Ivory Satin Vitrified', 'Satin', 'Ivory', '600 × 1200 mm', 'Large format', ['Living room', 'Bedroom'], 65, 110, T('plain', '#EFE8DC', '#E2D8C8', { grout: true })],
  ['Porcelain tiles', 'Tiles', 'Ash Grey Porcelain', 'Matte', 'Grey', '800 × 800 mm', 'Standard', ['Living room', 'Kitchen', 'Outdoor'], 95, 160, T('concrete', '#B7B3AC', '#9E9A93', { grout: true })],
  ['Ceramic tiles', 'Tiles', 'Handmade Glazed Ceramic', 'Glossy', 'Sage', '100 × 100 mm', 'Small format', ['Kitchen', 'Bathroom', 'Wall cladding'], 55, 95, T('tile', '#A7B196', '#93A081', { size: 22 })],
  ['Double-charge vitrified', 'Tiles', 'Sandstone Double Charge', 'Polished', 'Beige', '600 × 600 mm', 'Standard', ['Living room', 'Bedroom', 'Staircases'], 48, 72, T('stone', '#DCCDB5', '#C7B496', { grout: true })],
  ['Full-body vitrified', 'Tiles', 'Charcoal Full Body', 'Matte', 'Charcoal', '600 × 600 mm', 'Standard', ['Outdoor', 'Staircases', 'Balcony'], 75, 120, T('concrete', '#4A4643', '#3B3835', { grout: true })],
  ['Glazed vitrified', 'Tiles', 'Statuario Look GVT', 'Glossy', 'White', '800 × 1600 mm', 'Large format', ['Living room', 'Bedroom', 'Wall cladding'], 85, 140, T('marble', '#F4F1EC', '#BFB7AC', { grout: true })],
  ['Large-format tiles', 'Tiles', 'Calacatta Gold Slab Tile', 'Polished', 'White', '1200 × 2400 mm', 'Slab format', ['Living room', 'Kitchen', 'Wall cladding'], 180, 320, T('marble', '#F7F4EF', '#C2A77A')],
  ['Anti-skid tiles', 'Tiles', 'Terra Anti-skid', 'Textured', 'Terracotta', '300 × 300 mm', 'Small format', ['Bathroom', 'Balcony', 'Outdoor'], 40, 70, T('concrete', '#B9714F', '#A2613F', { grout: true, size: 34 })],
  ['Wood-look tiles', 'Tiles', 'Smoked Oak Plank Tile', 'Matte', 'Oak', '200 × 1200 mm', 'Large format', ['Bedroom', 'Living room', 'Balcony'], 70, 125, T('wood', '#A27B56', '#8A6544', { planks: true })],
  ['Mosaic tiles', 'Tiles', 'Penny Round Mosaic', 'Glossy', 'Off-white', '300 × 300 mm sheet', 'Small format', ['Bathroom', 'Kitchen', 'Wall cladding'], 160, 280, T('mosaic', '#EDE7DD', '#D6CCBC')],
  ['Subway tiles', 'Tiles', 'Classic Bevel Subway', 'Glossy', 'White', '75 × 150 mm', 'Small format', ['Kitchen', 'Bathroom', 'Wall cladding'], 60, 110, T('subway', '#F5F2EC', '#DAD3C7')],
  ['Terrazzo-look tiles', 'Tiles', 'Venetian Terrazzo Tile', 'Satin', 'Multi', '600 × 600 mm', 'Standard', ['Living room', 'Kitchen', 'Bathroom'], 110, 190, T('terrazzo', '#E9E2D6', '#9C8A74')],
  // ---- Natural stone
  ['Granite', 'Natural Stone', 'Black Galaxy Granite', 'Polished', 'Black', 'Slab', 'Slab format', ['Kitchen', 'Staircases', 'Outdoor'], 180, 320, T('granite', '#1F1D1C', '#B49A62')],
  ['Travertine', 'Natural Stone', 'Classic Travertine', 'Honed', 'Beige', '600 × 400 mm', 'Standard', ['Bathroom', 'Living room', 'Wall cladding'], 260, 480, T('travertine', '#D8C6A8', '#BFA885')],
  ['Limestone', 'Natural Stone', 'Kandla Grey Limestone', 'Textured', 'Grey', '600 × 600 mm', 'Standard', ['Outdoor', 'Balcony'], 55, 95, T('stone', '#8C8C86', '#7A7973')],
  ['Kota stone', 'Natural Stone', 'Kota Blue Stone', 'Polished', 'Blue-grey', '600 × 600 mm', 'Standard', ['Living room', 'Balcony', 'Outdoor', 'Staircases'], 35, 65, T('stone', '#6E7A7A', '#5E6969')],
  ['Slate', 'Natural Stone', 'Rustic Slate', 'Rustic', 'Charcoal', '300 × 600 mm', 'Standard', ['Outdoor', 'Wall cladding'], 70, 130, T('slate', '#4D4B48', '#3D3B39')],
  ['Sandstone', 'Natural Stone', 'Dholpur Sandstone', 'Rustic', 'Sand', '600 × 600 mm', 'Standard', ['Outdoor', 'Balcony', 'Wall cladding'], 60, 110, T('stone', '#D9B98F', '#C7A274')],
  // ---- Marble
  ['Italian marble', 'Marble', 'Botticino Classico', 'Polished', 'Cream', 'Slab', 'Slab format', ['Living room', 'Bedroom', 'Staircases'], 450, 900, T('marble', '#EDE2CF', '#C8B28F')],
  ['Carrara', 'Marble', 'Carrara Bianco', 'Honed', 'White', 'Slab', 'Slab format', ['Kitchen', 'Bathroom', 'Living room'], 550, 1100, T('marble', '#F1F0EE', '#A9A9A9')],
  ['Statuario', 'Marble', 'Statuario Venato', 'Polished', 'White', 'Slab', 'Slab format', ['Living room', 'Bathroom', 'Wall cladding'], 1200, 2600, T('marble', '#F8F7F4', '#8E8A84', { bold: true })],
  ['Calacatta', 'Marble', 'Calacatta Oro', 'Polished', 'White & gold', 'Slab', 'Slab format', ['Kitchen', 'Bathroom', 'Living room'], 1500, 3200, T('marble', '#F7F3EA', '#B8975C', { bold: true })],
  ['Makrana', 'Marble', 'Makrana Albeta', 'Polished', 'White', 'Slab', 'Slab format', ['Living room', 'Pooja room', 'Bedroom'], 300, 750, T('marble', '#F3F1EA', '#CFC8BA')],
  ['Indian marble', 'Marble', 'Udaipur Green', 'Polished', 'Green', 'Slab', 'Slab format', ['Bathroom', 'Wall cladding'], 120, 260, T('marble', '#5C6B53', '#3F4C39')],
  // ---- Other flooring
  ['Wooden flooring', 'Other Flooring', 'Solid Teak Strip', 'Satin', 'Teak', '90 × 900 mm', 'Standard', ['Living room', 'Bedroom'], 380, 750, T('wood', '#8B5E3C', '#6E4729', { planks: true })],
  ['Engineered wood', 'Other Flooring', 'European Oak Engineered', 'Matte', 'Natural oak', '190 × 1900 mm', 'Large format', ['Living room', 'Bedroom'], 280, 520, T('wood', '#C49A6C', '#A97F55', { planks: true })],
  ['Laminate flooring', 'Other Flooring', 'Nordic Ash Laminate', 'Matte', 'Ash', '195 × 1215 mm', 'Standard', ['Bedroom', 'Living room'], 95, 180, T('wood', '#CDB79A', '#B49C7D', { planks: true })],
  ['SPC flooring', 'Other Flooring', 'Walnut SPC Click', 'Textured', 'Walnut', '180 × 1220 mm', 'Standard', ['Living room', 'Bedroom', 'Kitchen'], 120, 210, T('wood', '#6B4A33', '#563A27', { planks: true })],
  ['Vinyl flooring', 'Other Flooring', 'Concrete Grey Vinyl', 'Matte', 'Grey', '2 m roll', 'Slab format', ['Bedroom', 'Kitchen'], 45, 95, T('concrete', '#A8A49E', '#97938D')],
  ['Microcement', 'Other Flooring', 'Seamless Microcement', 'Satin', 'Greige', 'Seamless', 'Slab format', ['Bathroom', 'Living room', 'Kitchen', 'Wall cladding'], 350, 650, T('concrete', '#C4BBAF', '#B3A99C')],
  ['Epoxy flooring', 'Other Flooring', 'Sand Epoxy Finish', 'Glossy', 'Sand', 'Seamless', 'Slab format', ['Kitchen', 'Outdoor'], 90, 180, T('plain', '#D7CCBA', '#CABFAC')],
];

export const MATERIALS = raw.map(([category, materialType, title, finish, color, size, sizeClass, applications, priceMin, priceMax, texture]) => ({
  id: `mat-${slugify(title)}`,
  type: 'material',
  title,
  category,
  materialType,
  finish,
  color,
  size,
  sizeClass,
  applications,
  priceMin,
  priceMax,
  priceUnit: 'sq ft',
  texture,
  compareId: compareKeyFor(category),
  description: `${title} is a ${finish.toLowerCase()} ${category.toLowerCase()} in a ${color.toLowerCase()} tone, available in ${size}. Recommended for ${applications.slice(0, 3).join(', ').toLowerCase()}. Prices are indicative supply-only rates; installation is typically ₹25–₹80 / sq ft extra.`,
  popularity: Math.round((priceMin * 7 + title.length * 31) % 1000),
}));

function compareKeyFor(category) {
  const c = category.toLowerCase();
  if (['italian marble', 'carrara', 'statuario', 'calacatta', 'makrana', 'indian marble'].includes(c)) return 'marble';
  if (c.includes('vitrified') || c === 'large-format tiles' || c === 'porcelain tiles') return 'vitrified';
  if (c === 'granite') return 'granite';
  if (c === 'wooden flooring') return 'wood';
  if (c === 'engineered wood') return 'engineered';
  if (c === 'spc flooring') return 'spc';
  if (c === 'laminate flooring') return 'laminate-floor';
  if (c === 'vinyl flooring') return 'vinyl';
  if (c === 'microcement') return 'microcement';
  if (c === 'kota stone') return 'kota';
  if (c === 'ceramic tiles' || c === 'subway tiles') return 'ceramic';
  return null;
}

export const MATERIAL_FILTERS = {
  materialType: ['Tiles', 'Natural Stone', 'Marble', 'Other Flooring'],
  finish: ['Glossy', 'Matte', 'Satin', 'Textured', 'Polished', 'Rustic', 'Honed'],
  sizeClass: ['Small format', 'Standard', 'Large format', 'Slab format'],
  applications: ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Balcony', 'Outdoor', 'Wall cladding', 'Staircases'],
};

/* ---------- Comparison specs ---------- */
export const COMPARE_SPECS = [
  {
    id: 'marble', name: 'Marble', group: 'Flooring & counters', texture: T('marble', '#F4F1EC', '#A9A29A'),
    appearance: 'Natural veining, deep lustre; every slab is unique', durability: 3, maintenance: 2, water: 3,
    areas: ['Living room', 'Bathroom', 'Pooja room'], cost: [300, 3200],
    pros: ['Timeless, luxurious look', 'Cool underfoot', 'Adds resale value'], cons: ['Porous — stains from acids', 'Needs periodic polishing & sealing', 'Heavy and costly to install'],
  },
  {
    id: 'vitrified', name: 'Vitrified tiles', group: 'Flooring & counters', texture: T('plain', '#EFE8DC', '#E2D8C8', { grout: true }),
    appearance: 'Uniform, can mimic marble, wood or stone', durability: 4, maintenance: 5, water: 5,
    areas: ['Living room', 'Bedroom', 'Kitchen'], cost: [45, 320],
    pros: ['Very low maintenance', 'Huge design range', 'Budget-friendly'], cons: ['Visible grout lines', 'Can feel less premium', 'Glossy finishes can be slippery'],
  },
  {
    id: 'granite', name: 'Granite', group: 'Countertops', texture: T('granite', '#1F1D1C', '#B49A62'),
    appearance: 'Speckled, crystalline; dark and earthy palettes', durability: 5, maintenance: 4, water: 4,
    areas: ['Kitchen counters', 'Staircases', 'Outdoor'], cost: [150, 450],
    pros: ['Extremely hard & heat resistant', 'Handles Indian cooking well', 'Long lifespan'], cons: ['Limited colour palette', 'Visible seams on long runs', 'Needs sealing every 1–2 years'],
  },
  {
    id: 'quartz', name: 'Quartz', group: 'Countertops', texture: T('marble', '#F2F0EC', '#CFCAC2'),
    appearance: 'Consistent, engineered; marble-look options', durability: 4, maintenance: 5, water: 5,
    areas: ['Kitchen counters', 'Vanities'], cost: [250, 900],
    pros: ['Non-porous, stain resistant', 'Consistent colour', 'No sealing needed'], cons: ['Can scorch with hot pots', 'Fades in direct sunlight', 'Costlier than granite'],
  },
  {
    id: 'laminate', name: 'Laminate (shutters)', group: 'Cabinet finishes', texture: T('plain', '#E3D5BF', '#D4C4AA'),
    appearance: 'Matte or gloss sheets, wide colour & wood-grain range', durability: 4, maintenance: 4, water: 3,
    areas: ['Kitchen shutters', 'Wardrobes'], cost: [1200, 1800],
    pros: ['Most affordable', 'Scratch resistant', 'Huge choice'], cons: ['Visible edge banding', 'Not repairable once chipped', 'Less depth of colour'],
  },
  {
    id: 'acrylic', name: 'Acrylic', group: 'Cabinet finishes', texture: T('plain', '#F3F1EC', '#FFFFFF', { gloss: true }),
    appearance: 'Mirror-like high gloss, rich solid colours', durability: 3, maintenance: 3, water: 4,
    areas: ['Kitchen shutters', 'Wardrobes'], cost: [2200, 3200],
    pros: ['Premium glossy look', 'UV-stable colour', 'Seamless edges'], cons: ['Shows fingerprints & scratches', 'Costlier than laminate', 'Glare under strong light'],
  },
  {
    id: 'veneer', name: 'Veneer', group: 'Cabinet finishes', texture: T('wood', '#A27B56', '#8A6544'),
    appearance: 'Real wood grain, each sheet unique', durability: 3, maintenance: 2, water: 2,
    areas: ['Wardrobes', 'Wall panels', 'Doors'], cost: [2400, 4200],
    pros: ['Authentic wood character', 'Can be refinished', 'Warm, premium feel'], cons: ['Needs polishing upkeep', 'Sensitive to moisture', 'Colour varies sheet to sheet'],
  },
  {
    id: 'pu', name: 'PU finish', group: 'Cabinet finishes', texture: T('plain', '#9AA58A', '#8C9879'),
    appearance: 'Smooth lacquered finish in any colour, matte or gloss', durability: 4, maintenance: 3, water: 4,
    areas: ['Kitchen shutters', 'Wardrobes', 'Furniture'], cost: [2600, 4500],
    pros: ['Unlimited colour matching', 'Seamless, repairable', 'Premium handfeel'], cons: ['Expensive', 'Long lead times', 'Chips need specialist repair'],
  },
  {
    id: 'wood', name: 'Solid wood flooring', group: 'Flooring', texture: T('wood', '#8B5E3C', '#6E4729', { planks: true }),
    appearance: 'Warm natural timber that ages beautifully', durability: 3, maintenance: 2, water: 1,
    areas: ['Living room', 'Bedroom'], cost: [380, 750],
    pros: ['Unmatched warmth', 'Can be sanded & refinished', 'Long life'], cons: ['Expands with humidity', 'Not for wet areas', 'Termite risk if untreated'],
  },
  {
    id: 'engineered', name: 'Engineered wood', group: 'Flooring', texture: T('wood', '#C49A6C', '#A97F55', { planks: true }),
    appearance: 'Real wood top layer on a stable core', durability: 4, maintenance: 3, water: 2,
    areas: ['Living room', 'Bedroom'], cost: [280, 520],
    pros: ['More stable than solid wood', 'Real wood look', 'Floating install'], cons: ['Limited refinishing', 'Not for bathrooms', 'Costlier than laminate'],
  },
  {
    id: 'spc', name: 'SPC flooring', group: 'Flooring', texture: T('wood', '#6B4A33', '#563A27', { planks: true }),
    appearance: 'Printed wood or stone on a rigid stone-polymer core', durability: 4, maintenance: 5, water: 5,
    areas: ['Living room', 'Bedroom', 'Kitchen'], cost: [120, 210],
    pros: ['100% waterproof', 'Click-lock DIY friendly', 'Can go over existing tiles'], cons: ['Feels less natural', 'Cannot be refinished', 'Hollow sound without underlay'],
  },
  {
    id: 'laminate-floor', name: 'Laminate flooring', group: 'Flooring', texture: T('wood', '#CDB79A', '#B49C7D', { planks: true }),
    appearance: 'Photographic wood print on HDF board', durability: 3, maintenance: 4, water: 2,
    areas: ['Bedroom', 'Living room'], cost: [95, 180],
    pros: ['Affordable wood look', 'Quick installation', 'Scratch resistant top'], cons: ['Swells if water seeps in', 'Cannot be refinished', 'Shorter lifespan'],
  },
  {
    id: 'vinyl', name: 'Vinyl flooring', group: 'Flooring', texture: T('concrete', '#A8A49E', '#97938D'),
    appearance: 'Flexible sheet or planks, many patterns', durability: 3, maintenance: 5, water: 5,
    areas: ['Bedroom', 'Kids room', 'Rentals'], cost: [45, 95],
    pros: ['Cheapest option', 'Soft and warm underfoot', 'Water resistant'], cons: ['Dents under heavy furniture', 'Can fade', 'Less premium'],
  },
  {
    id: 'microcement', name: 'Microcement', group: 'Flooring & walls', texture: T('concrete', '#C4BBAF', '#B3A99C'),
    appearance: 'Seamless, soft mineral texture', durability: 4, maintenance: 3, water: 4,
    areas: ['Bathroom', 'Living room', 'Walls'], cost: [350, 650],
    pros: ['Joint-free, modern look', 'Applies over existing tiles', 'Works on floors & walls'], cons: ['Skilled applicators needed', 'Can hairline crack', 'Needs resealing'],
  },
  {
    id: 'kota', name: 'Kota stone', group: 'Flooring', texture: T('stone', '#6E7A7A', '#5E6969'),
    appearance: 'Blue-grey natural limestone with subtle patina', durability: 5, maintenance: 4, water: 4,
    areas: ['Balcony', 'Outdoor', 'Living room'], cost: [35, 65],
    pros: ['Very economical', 'Extremely durable', 'Non-slip when matte'], cons: ['Limited colours', 'Dull without polishing', 'Can absorb oil stains'],
  },
  {
    id: 'ceramic', name: 'Ceramic tiles', group: 'Walls', texture: T('subway', '#F5F2EC', '#DAD3C7'),
    appearance: 'Glazed tiles in endless colours and shapes', durability: 3, maintenance: 4, water: 4,
    areas: ['Kitchen backsplash', 'Bathroom walls'], cost: [40, 110],
    pros: ['Affordable', 'Easy to clean', 'Decorative options'], cons: ['Chips more easily', 'Not for heavy traffic floors', 'Grout needs upkeep'],
  },
];

export const COMPARE_PRESETS = [
  ['marble', 'vitrified'],
  ['granite', 'quartz'],
  ['laminate', 'acrylic'],
  ['veneer', 'laminate'],
  ['wood', 'spc'],
  ['engineered', 'laminate-floor', 'spc'],
];
