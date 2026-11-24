import { slugify } from '../utils/helpers';

const T = (kind, base, accent, extra = {}) => ({ kind, base, accent, ...extra });

export const WALL_FINISHES = [
  ['Texture paint', 'Paint', 'Sandstone Texture Paint', T('stucco', '#D9CBB4', '#C9B99F'), 45, 90, 'Rough-trowel mineral effect that hides wall imperfections.'],
  ['Wallpaper', 'Wallpaper', 'Botanical Linen Wallpaper', T('linen', '#E8E0D2', '#D6CBB8'), 60, 180, 'Non-woven, breathable wallpaper with a soft linen weave.'],
  ['3D wall panels', 'Panels', 'Wave 3D Gypsum Panel', T('waves', '#EFEBE4', '#D7D0C5'), 220, 420, 'Sculpted panels that catch grazing light beautifully.'],
  ['Wooden wall panels', 'Panels', 'Walnut Slat Panel', T('fluted', '#6B4A33', '#4E3524'), 450, 950, 'Solid walnut slats on acoustic felt backing.'],
  ['WPC panels', 'Panels', 'Teak WPC Louvre', T('fluted', '#9B6F4A', '#7E5739'), 180, 320, 'Waterproof wood-plastic composite — termite-proof and low upkeep.'],
  ['Fluted panels', 'Panels', 'Ivory Fluted MDF', T('fluted', '#EDE6DA', '#D9CFBF'), 260, 480, 'Paint-grade fluted MDF for headboards, TV walls and islands.'],
  ['Stone cladding', 'Cladding', 'Ledge Stone Cladding', T('ledge', '#A99D8C', '#8C806F'), 180, 380, 'Split-face natural stone strips for feature walls.'],
  ['Brick walls', 'Cladding', 'Reclaimed Brick Veneer', T('brick', '#A4614A', '#8B4E3A'), 120, 260, 'Thin brick tiles with authentic texture and colour variation.'],
  ['Microcement', 'Paint', 'Microcement Wall Finish', T('concrete', '#C4BBAF', '#B3A99C'), 350, 650, 'Seamless mineral coat for walls, showers and vanities.'],
  ['Accent walls', 'Paint', 'Terracotta Limewash Accent', T('limewash', '#C47E5A', '#B06A48'), 65, 140, 'Cloudy, hand-brushed limewash for a single statement wall.'],
  ['Upholstered wall panels', 'Panels', 'Boucle Upholstered Panel', T('boucle', '#EAE3D7', '#DCD3C4'), 650, 1400, 'Padded fabric panels — soft, acoustic and luxurious.'],
  ['Decorative wall mouldings', 'Mouldings', 'Classic Picture-frame Mouldings', T('moulding', '#F1ECE4', '#DCD4C7'), 140, 300, 'PU or MDF mouldings in a picture-frame layout.'],
  ['Interior paint colors', 'Paint', 'Premium Emulsion (Matte)', T('plain', '#E8DFD0', '#E0D6C5'), 18, 35, 'Low-VOC, washable matte emulsion in 1,800+ shades.'],
  ['Color palettes', 'Paint', 'Curated Two-tone Wall', T('split', '#E8DFD0', '#8A9479'), 25, 45, 'Two-tone dado-height colour split for depth.'],
].map(([category, group, title, texture, priceMin, priceMax, blurb]) => ({
  id: `wall-${slugify(title)}`,
  type: 'wall',
  title,
  category,
  group,
  texture,
  priceMin,
  priceMax,
  priceUnit: 'sq ft',
  description: `${blurb} Indicative installed rate.`,
  rooms: ['Living room', 'Bedroom', 'Dining', 'Foyer'].slice(0, 2 + (title.length % 3)),
}));

export const PAINT_COLORS = [
  ['Warm Ivory', '#F3ECDF', 'Whites'], ['Chalk Linen', '#EAE3D6', 'Whites'], ['Porcelain', '#F1EFEA', 'Whites'],
  ['Sand Dune', '#DCCBB0', 'Neutrals'], ['Oat Milk', '#E4D7C3', 'Neutrals'], ['Warm Taupe', '#A8998A', 'Neutrals'], ['Mushroom', '#B8AA98', 'Neutrals'], ['Greige Stone', '#C2B9AC', 'Neutrals'],
  ['Sage Leaf', '#A3AC8F', 'Greens'], ['Olive Grove', '#6B7351', 'Greens'], ['Eucalyptus', '#8E9C88', 'Greens'], ['Moss Velvet', '#56603F', 'Greens'],
  ['Terracotta', '#C47E5A', 'Earth'], ['Clay Pot', '#B06A48', 'Earth'], ['Ochre Dust', '#C9A15F', 'Earth'], ['Walnut Shell', '#6B4A33', 'Earth'],
  ['Dusty Blue', '#93A3AE', 'Blues'], ['Indigo Ink', '#34415A', 'Blues'], ['Sea Mist', '#B8C5C4', 'Blues'],
  ['Blush Plaster', '#E3C7B8', 'Pinks'], ['Rosewood', '#9B5E55', 'Pinks'],
  ['Charcoal', '#3B3835', 'Darks'], ['Espresso', '#2E2420', 'Darks'], ['Slate Grey', '#6D6B67', 'Darks'],
].map(([name, hex, family], i) => ({
  id: `paint-${slugify(name)}`,
  type: 'paint',
  title: name,
  hex,
  family,
  code: `VY-${String(1020 + i * 7)}`,
  finish: i % 3 === 0 ? 'Matte' : i % 3 === 1 ? 'Eggshell' : 'Satin',
  price: 380 + (i % 5) * 70,
  priceUnit: 'litre',
  lrv: Math.max(6, Math.round(100 - i * 3.6)),
  description: `${name} is a ${family.toLowerCase()} shade from the Veyra demo palette. Pairs well with natural wood, linen and warm stone.`,
}));

export const PALETTES = [
  { name: 'Warm Minimal', mood: 'Calm, airy, timeless', colors: ['#F3ECDF', '#DCCBB0', '#A8998A', '#3B3835'], floor: 'mat-european-oak-engineered', wood: 'Light oak' },
  { name: 'Sage & Stone', mood: 'Grounded and fresh', colors: ['#EAE3D6', '#A3AC8F', '#6B7351', '#2E2420'], floor: 'mat-classic-travertine', wood: 'Natural ash' },
  { name: 'Terracotta Sun', mood: 'Earthy, Mediterranean', colors: ['#F1EFEA', '#E3C7B8', '#C47E5A', '#6B4A33'], floor: 'mat-terra-anti-skid', wood: 'Teak' },
  { name: 'Coastal Mist', mood: 'Breezy, light-filled', colors: ['#F1EFEA', '#B8C5C4', '#93A3AE', '#34415A'], floor: 'mat-nordic-ash-laminate', wood: 'Whitewashed oak' },
  { name: 'Moody Walnut', mood: 'Rich, cocooning', colors: ['#E4D7C3', '#9B5E55', '#6B4A33', '#2E2420'], floor: 'mat-walnut-spc-click', wood: 'Walnut' },
  { name: 'Gallery White', mood: 'Crisp and architectural', colors: ['#F1EFEA', '#C2B9AC', '#6D6B67', '#3B3835'], floor: 'mat-statuario-venato', wood: 'Smoked oak' },
  { name: 'Indian Heritage', mood: 'Warm, crafted, festive', colors: ['#F3ECDF', '#C9A15F', '#B06A48', '#56603F'], floor: 'mat-kota-blue-stone', wood: 'Sheesham' },
  { name: 'Japandi Calm', mood: 'Serene and balanced', colors: ['#EAE3D6', '#B8AA98', '#8E9C88', '#3B3835'], floor: 'mat-smoked-oak-plank-tile', wood: 'Ash' },
].map((p) => ({ ...p, id: `pal-${slugify(p.name)}`, type: 'palette', title: p.name }));
