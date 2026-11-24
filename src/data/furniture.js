import { pick } from './images';
import { slugify } from '../utils/helpers';

export const FURNITURE_GROUPS = {
  'Living Room': ['Sofas', 'Sectional sofas', 'Recliners', 'Coffee tables', 'Side tables', 'TV units', 'Console tables', 'Bookshelves'],
  Bedroom: ['Beds', 'Bedside tables', 'Dressers', 'Dressing tables', 'Wardrobes', 'Mattresses'],
  Dining: ['Dining tables', 'Dining chairs', 'Bar stools', 'Crockery cabinets'],
  'Home Office': ['Study desks', 'Office chairs', 'Storage', 'Bookshelves'],
  Decor: ['Rugs', 'Curtains', 'Cushions', 'Mirrors', 'Wall art', 'Vases', 'Plants', 'Decorative accessories'],
};

const imgFor = {
  Sofas: 'sofa', 'Sectional sofas': 'sofa', Recliners: 'chair', 'Coffee tables': 'table', 'Side tables': 'table', 'TV units': 'living', 'Console tables': 'table', Bookshelves: 'office',
  Beds: 'bed', 'Bedside tables': 'bedroom', Dressers: 'bedroom', 'Dressing tables': 'bedroom', Wardrobes: 'wardrobe', Mattresses: 'bed',
  'Dining tables': 'dining', 'Dining chairs': 'chair', 'Bar stools': 'chair', 'Crockery cabinets': 'dining',
  'Study desks': 'office', 'Office chairs': 'chair', Storage: 'office',
  Rugs: 'decor', Curtains: 'living', Cushions: 'sofa', Mirrors: 'decor', 'Wall art': 'decor', Vases: 'decor', Plants: 'decor', 'Decorative accessories': 'decor',
};

// [group, category, name, material, color, dimensions, price]
const rows = [
  ['Living Room', 'Sofas', 'Aira 3-Seater Sofa', 'Boucle, solid oak legs', 'Ivory', '84" × 36" × 32"', 68500],
  ['Living Room', 'Sofas', 'Kova Linen Sofa', 'Linen blend, sheesham frame', 'Sand', '78" × 34" × 31"', 54900],
  ['Living Room', 'Sectional sofas', 'Marlo L-Sectional', 'Performance velvet', 'Taupe', '110" × 66" × 30"', 124000],
  ['Living Room', 'Recliners', 'Ease Leather Recliner', 'Top-grain leather', 'Cognac', '36" × 38" × 40"', 46500],
  ['Living Room', 'Coffee tables', 'Orbit Travertine Coffee Table', 'Travertine', 'Beige', '36" Ø × 14"', 38900],
  ['Living Room', 'Coffee tables', 'Nest Walnut Coffee Tables', 'Walnut veneer', 'Walnut', '32" + 24" Ø', 24500],
  ['Living Room', 'Side tables', 'Pillar Side Table', 'Fluted mango wood', 'Natural', '16" Ø × 22"', 8900],
  ['Living Room', 'TV units', 'Linea Floating TV Unit', 'Oak veneer, fluted shutters', 'Light oak', '72" × 16" × 18"', 42000],
  ['Living Room', 'Console tables', 'Arch Console', 'Solid ash, brass caps', 'Smoked ash', '48" × 14" × 30"', 27500],
  ['Living Room', 'Bookshelves', 'Grid Open Bookshelf', 'Powder-coated steel, oak', 'Black & oak', '36" × 14" × 72"', 19800],
  ['Bedroom', 'Beds', 'Sora Upholstered Bed', 'Linen, engineered wood', 'Oat', 'King · 78" × 84"', 72000],
  ['Bedroom', 'Beds', 'Teak Platform Bed', 'Solid teak', 'Honey teak', 'Queen · 66" × 82"', 64500],
  ['Bedroom', 'Bedside tables', 'Cove Bedside Table', 'Oak veneer, cane front', 'Natural', '20" × 16" × 22"', 11500],
  ['Bedroom', 'Dressers', 'Halden 6-Drawer Dresser', 'Walnut veneer', 'Walnut', '60" × 18" × 32"', 48000],
  ['Bedroom', 'Dressing tables', 'Muse Dressing Table', 'Ash, round mirror', 'Ivory', '40" × 16" × 56"', 26500],
  ['Bedroom', 'Wardrobes', 'Mori 3-Door Wardrobe', 'Laminate, soft-close', 'Greige', '54" × 22" × 84"', 58000],
  ['Bedroom', 'Mattresses', 'Cloud Hybrid Mattress', 'Pocket spring & latex', 'White', 'King · 8"', 39500],
  ['Dining', 'Dining tables', 'Rhea 6-Seater Dining Table', 'Solid acacia', 'Natural', '72" × 36" × 30"', 56000],
  ['Dining', 'Dining tables', 'Luna Round Marble Table', 'Carrara marble, steel base', 'White', '48" Ø × 30"', 78500],
  ['Dining', 'Dining chairs', 'Weave Cane Dining Chair', 'Beech, natural cane', 'Natural', '18" × 20" × 32"', 9800],
  ['Dining', 'Dining chairs', 'Oslo Upholstered Chair', 'Oak, linen seat', 'Sand', '19" × 21" × 31"', 11200],
  ['Dining', 'Bar stools', 'Perch Counter Stool', 'Oak, leather seat', 'Tan', '16" × 16" × 26"', 8400],
  ['Dining', 'Crockery cabinets', 'Vitrine Crockery Unit', 'Fluted glass, walnut', 'Walnut', '40" × 16" × 72"', 46000],
  ['Home Office', 'Study desks', 'Atelier Writing Desk', 'Solid oak', 'Light oak', '48" × 24" × 30"', 28500],
  ['Home Office', 'Study desks', 'Compact Wall Desk', 'Plywood, laminate', 'White', '36" × 18" × 30"', 12900],
  ['Home Office', 'Office chairs', 'Form Ergonomic Chair', 'Mesh, aluminium base', 'Charcoal', 'Adjustable', 24900],
  ['Home Office', 'Storage', 'Stack Filing Cabinet', 'Steel, oak top', 'Sage', '16" × 20" × 26"', 14500],
  ['Home Office', 'Bookshelves', 'Ladder Bookshelf', 'Solid ash', 'Natural', '30" × 16" × 74"', 15800],
  ['Decor', 'Rugs', 'Dhurrie Hand-woven Rug', 'Cotton & jute', 'Ivory & rust', "5' × 8'", 14500],
  ['Decor', 'Rugs', 'Tonal Wool Rug', 'Hand-tufted wool', 'Taupe', "6' × 9'", 26900],
  ['Decor', 'Curtains', 'Linen Sheer Curtains (pair)', 'Linen blend', 'Off-white', "4.5' × 9'", 6400],
  ['Decor', 'Curtains', 'Blackout Velvet Drapes (pair)', 'Velvet', 'Olive', "4.5' × 9'", 9800],
  ['Decor', 'Cushions', 'Textured Cushion Set of 4', 'Cotton boucle', 'Earth tones', '18" × 18"', 4200],
  ['Decor', 'Mirrors', 'Arched Brass Mirror', 'Brass frame', 'Antique brass', '24" × 48"', 16500],
  ['Decor', 'Wall art', 'Abstract Earth Triptych', 'Canvas, oak frames', 'Neutrals', '3 × 20" × 28"', 18900],
  ['Decor', 'Vases', 'Stoneware Vase Trio', 'Glazed stoneware', 'Sand & charcoal', 'Assorted', 5600],
  ['Decor', 'Plants', 'Olive Tree in Terracotta', 'Live plant, clay pot', 'Green', '4 ft', 7800],
  ['Decor', 'Plants', 'Fiddle Leaf Fig', 'Live plant, cement pot', 'Green', '5 ft', 5900],
  ['Decor', 'Decorative accessories', 'Brass Candle Holders', 'Solid brass', 'Brass', 'Set of 3', 3800],
  ['Decor', 'Decorative accessories', 'Marble Tray & Bowl Set', 'Marble', 'White', '14" tray', 4900],
];

export const FURNITURE = rows.map(([group, category, title, material, color, dimensions, price], i) => {
  const image = pick(imgFor[category] || 'living', i);
  return {
    id: `fur-${slugify(title)}`,
    type: 'furniture',
    title,
    group,
    category,
    material,
    color,
    dimensions,
    price,
    image,
    gallery: [image, pick(imgFor[category] || 'living', i + 1), pick(group === 'Bedroom' ? 'bedroom' : 'living', i + 2)],
    rating: (4 + ((i * 7) % 10) / 10).toFixed(1),
    delivery: `${5 + (i % 4) * 3}–${10 + (i % 4) * 3} days`,
    description: `${title} in ${material.toLowerCase()}. Designed for everyday Indian homes — proportioned for apartments and finished by hand. Demo listing; specifications are illustrative.`,
    popularity: (i * 137) % 1000,
  };
});
