import { pick } from './images';
import { slugify } from '../utils/helpers';

export const PACKAGES = [
  {
    title: 'Complete 1 BHK Interior Package', style: 'Warm Minimal', rooms: ['Living', 'Bedroom', 'Kitchen', 'Bathroom'], range: [450000, 750000], img: ['home', 0],
    includes: ['L-shaped modular kitchen', 'Sliding wardrobe', 'TV unit & shoe rack', 'False ceiling in living', 'Full-home painting', 'Lighting plan'],
    scope: 'Design, procurement and turnkey execution in ~45 days.',
  },
  {
    title: '2 BHK Interior Package', style: 'Contemporary', rooms: ['Living', 'Dining', '2 Bedrooms', 'Kitchen', '2 Bathrooms'], range: [750000, 1300000], img: ['living', 1],
    includes: ['Modular kitchen with tall unit', '2 wardrobes with lofts', 'TV & crockery units', 'Cove ceilings', 'Painting & wallpaper', 'Decor styling'],
    scope: 'End-to-end design and execution with 3D views, ~60 days.',
  },
  {
    title: '3 BHK Interior Package', style: 'Indian Modern', rooms: ['Living', 'Dining', '3 Bedrooms', 'Kitchen', 'Pooja', '3 Bathrooms'], range: [1200000, 2200000], img: ['living', 4],
    includes: ['Island or U-shaped kitchen', '3 wardrobes', 'Pooja unit', 'Foyer & shoe storage', 'Layered ceilings', 'Full lighting & decor'],
    scope: 'Turnkey execution with dedicated project manager, ~75 days.',
  },
  {
    title: 'Budget Home Makeover', style: 'Scandinavian', rooms: ['Living', 'Bedroom'], range: [150000, 300000], img: ['living', 7],
    includes: ['Repainting & accent wall', 'Curtains & rugs', 'Lighting upgrade', 'Furniture refresh', 'Decor styling'],
    scope: 'No civil work — completed in under 3 weeks.',
  },
  {
    title: 'Premium Luxury Home Package', style: 'Quiet Luxury', rooms: ['Entire home'], range: [3500000, 8000000], img: ['home', 1],
    includes: ['Italian marble flooring', 'PU / veneer kitchen', 'Walk-in wardrobe', 'Home automation-ready lighting', 'Bespoke furniture', 'Art curation'],
    scope: 'Architect-led design with bespoke joinery, ~120 days.',
  },
  {
    title: 'Modular Kitchen Package', style: 'Modern', rooms: ['Kitchen'], range: [180000, 450000], img: ['kitchen', 0],
    includes: ['BWP ply carcasses', 'Acrylic or laminate shutters', 'Quartz counter', 'Chimney & hob', 'Tandem drawers', 'Tall pantry'],
    scope: 'Measure, design, factory-make and install in ~30 days.',
  },
  {
    title: 'Bedroom Makeover', style: 'Japandi', rooms: ['Master bedroom'], range: [220000, 480000], img: ['bedroom', 0],
    includes: ['Upholstered headboard wall', 'Sliding wardrobe', 'Bedside units', 'Cove ceiling', 'Curtains & lighting'],
    scope: 'Design and execution in ~25 days.',
  },
  {
    title: 'Living Room Makeover', style: 'Contemporary', rooms: ['Living room'], range: [250000, 600000], img: ['living', 2],
    includes: ['TV & media wall', 'Fluted panelling', 'False ceiling', 'Sofa & coffee table', 'Rug, art & styling'],
    scope: 'Design and execution in ~30 days.',
  },
  {
    title: 'Rental Home Makeover', style: 'Warm Minimal', rooms: ['Living', 'Bedroom'], range: [60000, 180000], img: ['living', 9],
    includes: ['Removable wallpaper', 'Plug-in lighting', 'Freestanding storage', 'Soft furnishings', 'Plants & decor'],
    scope: 'Zero drilling, deposit-friendly. Done in a weekend.',
  },
  {
    title: 'Compact Apartment Solution', style: 'Minimalist', rooms: ['Studio / 1 BHK'], range: [300000, 550000], img: ['living', 10],
    includes: ['Murphy or storage bed', 'Fold-down desk', 'Straight kitchen', 'Mirror wardrobe', 'Space-saving furniture'],
    scope: 'Space planning focused on storage, ~35 days.',
  },
  {
    title: 'New Home Setup', style: 'Contemporary', rooms: ['Entire home'], range: [500000, 1500000], img: ['home', 2],
    includes: ['Furniture & appliances', 'Curtains & blinds', 'Light fixtures', 'Kitchen essentials', 'Move-in styling'],
    scope: 'Fully furnished, ready-to-live in ~40 days.',
  },
  {
    title: 'Renovation Package', style: 'Modern', rooms: ['Kitchen', 'Bathrooms', 'Flooring'], range: [600000, 1800000], img: ['bathroom', 0],
    includes: ['Demolition & debris', 'Plumbing & electrical', 'New flooring', 'Bathroom fittings', 'Kitchen rebuild', 'Painting'],
    scope: 'Civil + interiors with phased handover, ~90 days.',
  },
].map((p, i) => ({
  id: `pkg-${slugify(p.title)}`,
  type: 'package',
  title: p.title,
  style: p.style,
  rooms: p.rooms,
  includes: p.includes,
  scope: p.scope,
  priceMin: p.range[0],
  priceMax: p.range[1],
  image: pick(p.img[0], p.img[1]),
  gallery: [pick(p.img[0], p.img[1]), pick(p.img[0], p.img[1] + 2), pick(i % 2 ? 'bedroom' : 'kitchen', i)],
  description: `${p.title} — a curated, fixed-scope solution in a ${p.style.toLowerCase()} style. ${p.scope} Budget ranges are indicative for metro cities.`,
}));
