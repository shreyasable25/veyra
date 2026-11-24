import { pick } from './images';
import { slugify } from '../utils/helpers';

export const DOORS = [
  ['Main entrance doors', 'Doors', 'Solid teak with brass inlay', 'Traditional', "3.5' × 7.5'", 65000, 180000],
  ['Bedroom doors', 'Doors', 'Laminated flush with groove pattern', 'Modern', "3' × 7'", 14000, 28000],
  ['Flush doors', 'Doors', 'BWP flush door, paint-grade', 'Minimal', "3' × 7'", 6500, 14000],
  ['Wooden doors', 'Doors', 'Sal wood panelled', 'Classic', "3' × 7'", 22000, 48000],
  ['Veneer doors', 'Doors', 'Walnut veneer with PU polish', 'Contemporary', "3' × 7'", 18000, 36000],
  ['Glass doors', 'Doors', 'Fluted glass in black aluminium frame', 'Modern', "3' × 7'", 24000, 52000],
  ['Sliding doors', 'Doors', 'Soft-close top-hung slider', 'Modern', "4' × 7.5'", 32000, 70000],
  ['French doors', 'Doors', 'Twin-leaf glazed French doors', 'Classic', "5' × 7.5'", 45000, 95000],
  ['Aluminium windows', 'Windows', 'Slim-profile thermal-break aluminium', 'Modern', "5' × 4'", 900, 1600],
  ['UPVC windows', 'Windows', 'UPVC casement with toughened glass', 'Minimal', "5' × 4'", 650, 1100],
  ['Wooden windows', 'Windows', 'Teak frame with louvred shutters', 'Traditional', "4' × 4'", 1400, 2600],
  ['Glass partitions', 'Partitions', 'Frameless toughened glass partition', 'Minimal', 'Custom', 450, 850],
  ['Sliding partitions', 'Partitions', 'Ribbed glass sliding partition', 'Contemporary', 'Custom', 700, 1300],
  ['Folding partitions', 'Partitions', 'Bi-fold cane panel partition', 'Japandi', 'Custom', 600, 1100],
  ['Room dividers', 'Partitions', 'Freestanding slatted divider', 'Scandinavian', "6' × 6'", 18000, 42000],
  ['Decorative partitions', 'Partitions', 'Brass-edged arch partition', 'Luxury', 'Custom', 1200, 2400],
  ['CNC partitions', 'Partitions', 'CNC jaali in MDF or metal', 'Indian Modern', 'Custom', 450, 950],
].map(([category, group, material, style, dimensions, priceMin, priceMax], i) => {
  const perSqft = priceMax < 3000;
  return {
    id: `door-${slugify(category)}`,
    type: 'door',
    title: category.replace(/s$/, '').replace(/(^\w)/, (c) => c.toUpperCase()),
    category,
    group,
    material,
    style,
    dimensions,
    priceMin,
    priceMax,
    priceUnit: perSqft ? 'sq ft' : null,
    image: pick(i % 3 === 0 ? 'home' : i % 3 === 1 ? 'living' : 'dining', i + 1),
    description: `${material}. A ${style.toLowerCase()} option in the ${group.toLowerCase()} range. Pricing is indicative and varies with hardware and site conditions.`,
  };
});
