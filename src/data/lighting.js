import { pick } from './images';
import { slugify } from '../utils/helpers';

export const CEILINGS = [
  ['POP ceilings', 'Living room', 'Classic POP peripheral ceiling with a central recess.', 85, 140],
  ['Gypsum ceilings', 'Living room', 'Board-based gypsum — faster, cleaner and crack resistant.', 75, 130],
  ['Simple false ceilings', 'Bedroom', 'Single drop with recessed downlights for clean lines.', 65, 100],
  ['Cove ceilings', 'Living room', 'Hidden LED coves that wash the ceiling with soft light.', 110, 180],
  ['Layered ceilings', 'Dining', 'Multi-level design that defines zones in open plans.', 140, 240],
  ['Wooden ceilings', 'Living room', 'Veneer or WPC slats that add warmth overhead.', 280, 560],
  ['Minimal ceilings', 'Bedroom', 'Shadow-gap edge detail with trimless lights.', 95, 160],
  ['Bedroom ceilings', 'Bedroom', 'Soft cove above the bed with a dimmable layer.', 90, 150],
  ['Living room ceilings', 'Living room', 'Statement tray ceiling for a chandelier.', 120, 210],
  ['Kitchen ceilings', 'Kitchen', 'Moisture-resistant gypsum with grease-safe spots.', 90, 140],
].map(([title, room, blurb, priceMin, priceMax], i) => ({
  id: `ceil-${slugify(title)}`,
  type: 'ceiling',
  title,
  category: 'False ceiling',
  room,
  image: pick(room === 'Bedroom' ? 'bedroom' : room === 'Kitchen' ? 'kitchen' : room === 'Dining' ? 'dining' : 'living', i + 2),
  priceMin,
  priceMax,
  priceUnit: 'sq ft',
  description: `${blurb} Rates include framing, board and finishing; lights are extra.`,
}));

export const LIGHTS = [
  ['Chandeliers', 'Halo Brass Chandelier', 'Statement', '2700K warm', 'Dining, Living', 48000],
  ['Pendant lights', 'Ribbed Glass Pendant', 'Contemporary', '3000K warm', 'Kitchen island, Dining', 6800],
  ['Ceiling lights', 'Linen Drum Ceiling Light', 'Minimal', '3000K warm', 'Bedroom', 5200],
  ['Recessed lights', 'Trimless COB Downlight', 'Architectural', '3000K / 4000K', 'All rooms', 1400],
  ['Track lights', 'Magnetic Track System', 'Modern', '3000K', 'Living, Gallery walls', 18500],
  ['Spotlights', 'Adjustable Surface Spot', 'Modern', '3500K', 'Art, Shelving', 2200],
  ['Cove lighting', 'Cove LED Profile', 'Ambient', '2700K', 'Ceiling coves', 650],
  ['LED strips', 'Neon Flex LED Strip', 'Ambient', '3000K', 'Wardrobes, Backlit panels', 450],
  ['Wall sconces', 'Alabaster Wall Sconce', 'Classic', '2700K warm', 'Bedside, Corridor', 7400],
  ['Floor lamps', 'Arc Walnut Floor Lamp', 'Mid-century', '2700K warm', 'Reading corner', 14500],
  ['Table lamps', 'Ceramic Bedside Lamp', 'Japandi', '2700K warm', 'Bedside, Study', 4600],
  ['Decorative lights', 'Paper Lantern Cluster', 'Organic', '2700K', 'Living, Balcony', 9800],
].map(([category, title, style, colorTemp, usage, price], i) => ({
  id: `light-${slugify(title)}`,
  type: 'light',
  title,
  category,
  style,
  colorTemp,
  usage,
  price,
  priceUnit: ['Cove LED Profile', 'Neon Flex LED Strip'].includes(title) ? 'metre' : null,
  image: pick('lighting', i),
  description: `${title} — ${style.toLowerCase()} ${category.toLowerCase()} rated at ${colorTemp}. Suggested for ${usage.toLowerCase()}. Demo price includes the fixture only.`,
}));
