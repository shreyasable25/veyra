/**
 * Field definitions for the admin catalogue editor, per item type.
 * type: text | textarea | number | select | list | image | color | checkbox
 */
import { INTERIOR_GROUPS, STYLES, ROOMS } from '../../data/interiors';
import { KITCHEN_OPTIONS } from '../../data/kitchens';
import { WARDROBE_OPTIONS } from '../../data/wardrobes';
import { MATERIAL_FILTERS } from '../../data/materials';
import { FURNITURE_GROUPS } from '../../data/furniture';
import { VENDOR_CATEGORIES, CITIES, BUDGET_TIERS, AVAILABILITY } from '../../data/vendors';

const range = (unit = '') => [
  { key: 'priceMin', label: `Min price (₹${unit})`, type: 'number', half: true },
  { key: 'priceMax', label: `Max price (₹${unit})`, type: 'number', half: true },
];
const base = (opts = {}) => [
  { key: 'title', label: 'Name', type: 'text', required: true },
  ...(opts.noImage ? [] : [{ key: 'image', label: 'Image', type: 'image' }]),
];
const desc = { key: 'description', label: 'Description', type: 'textarea' };

export const EDITABLE_TYPES = ['interior', 'kitchen', 'wardrobe', 'material', 'wall', 'paint', 'ceiling', 'light', 'door', 'furniture', 'package', 'vendor'];

export const CATALOG_SCHEMA = {
  interior: [
    ...base(),
    { key: 'group', label: 'Section', type: 'select', options: INTERIOR_GROUPS.map((g) => g.name), half: true, required: true },
    { key: 'room', label: 'Room', type: 'select', options: ROOMS.map((r) => r.name), half: true, required: true },
    { key: 'subcategory', label: 'Category', type: 'text', half: true, placeholder: 'e.g. TV unit designs' },
    { key: 'style', label: 'Style', type: 'select', options: STYLES, half: true },
    ...range(),
    { key: 'area', label: 'Approx. area (sq ft)', type: 'number', half: true },
    { key: 'features', label: 'Design highlights', type: 'list' },
    { key: 'palette', label: 'Colour palette (hex codes)', type: 'list', placeholder: '#EFE7DB, #C9B59C, #6B4A33' },
    desc,
  ],
  kitchen: [
    ...base(),
    { key: 'layout', label: 'Layout', type: 'select', options: KITCHEN_OPTIONS.layout, half: true, required: true },
    { key: 'style', label: 'Style', type: 'select', options: KITCHEN_OPTIONS.style, half: true },
    { key: 'finish', label: 'Cabinet finish', type: 'select', options: KITCHEN_OPTIONS.finish, half: true },
    { key: 'color', label: 'Colour', type: 'select', options: KITCHEN_OPTIONS.color, half: true },
    { key: 'countertop', label: 'Countertop', type: 'select', options: KITCHEN_OPTIONS.countertop, half: true },
    { key: 'backsplash', label: 'Backsplash', type: 'select', options: KITCHEN_OPTIONS.backsplash, half: true },
    { key: 'size', label: 'Size (sq ft)', type: 'number', half: true },
    ...range(),
    { key: 'storage', label: 'Storage features', type: 'list', placeholder: KITCHEN_OPTIONS.storage.slice(0, 3).join(', ') },
    { key: 'appliances', label: 'Appliances', type: 'list', placeholder: KITCHEN_OPTIONS.appliances.slice(0, 3).join(', ') },
    desc,
  ],
  wardrobe: [
    ...base(),
    { key: 'wardrobeType', label: 'Type', type: 'select', options: WARDROBE_OPTIONS.type, half: true, required: true },
    { key: 'style', label: 'Style', type: 'select', options: WARDROBE_OPTIONS.style, half: true },
    { key: 'finish', label: 'Finish', type: 'select', options: WARDROBE_OPTIONS.finish, half: true },
    { key: 'dimensions', label: 'Dimensions', type: 'text', half: true, placeholder: "8' W × 7' H × 2' D" },
    ...range(),
    { key: 'internal', label: 'Internal organisation', type: 'list', placeholder: 'Drawers, Shelves, Shoe storage' },
    { key: 'customization', label: 'Customisation options', type: 'list' },
    desc,
  ],
  material: [
    ...base(),
    { key: 'swatch', label: 'Swatch colour (used when there is no image)', type: 'color' },
    { key: 'materialType', label: 'Material group', type: 'select', options: MATERIAL_FILTERS.materialType, half: true, required: true },
    { key: 'category', label: 'Type', type: 'text', half: true, placeholder: 'e.g. Porcelain tiles' },
    { key: 'finish', label: 'Finish', type: 'select', options: MATERIAL_FILTERS.finish, half: true },
    { key: 'color', label: 'Colour', type: 'text', half: true },
    { key: 'size', label: 'Size', type: 'text', half: true, placeholder: '600 × 1200 mm' },
    { key: 'sizeClass', label: 'Size class', type: 'select', options: MATERIAL_FILTERS.sizeClass, half: true },
    ...range(' per sq ft'),
    { key: 'applications', label: 'Areas of application', type: 'list', placeholder: MATERIAL_FILTERS.applications.slice(0, 3).join(', ') },
    desc,
  ],
  wall: [
    ...base(),
    { key: 'swatch', label: 'Swatch colour (used when there is no image)', type: 'color' },
    { key: 'group', label: 'Group', type: 'select', options: ['Paint', 'Wallpaper', 'Panels', 'Cladding', 'Mouldings'], half: true, required: true },
    { key: 'category', label: 'Finish type', type: 'text', half: true },
    ...range(' per sq ft'),
    { key: 'rooms', label: 'Suitable rooms', type: 'list' },
    desc,
  ],
  paint: [
    ...base({ noImage: true }),
    { key: 'hex', label: 'Colour', type: 'color', required: true },
    { key: 'family', label: 'Colour family', type: 'select', options: ['Whites', 'Neutrals', 'Greens', 'Earth', 'Blues', 'Pinks', 'Darks'], half: true },
    { key: 'code', label: 'Shade code', type: 'text', half: true },
    { key: 'finish', label: 'Finish', type: 'select', options: ['Matte', 'Eggshell', 'Satin', 'Gloss'], half: true },
    { key: 'price', label: 'Price (₹ per litre)', type: 'number', half: true },
    { key: 'lrv', label: 'Light reflectance (0–100)', type: 'number', half: true },
    desc,
  ],
  ceiling: [
    ...base(),
    { key: 'room', label: 'Room', type: 'select', options: ['Living room', 'Bedroom', 'Dining', 'Kitchen', 'Bathroom', 'Office'], half: true },
    ...range(' per sq ft'),
    desc,
  ],
  light: [
    ...base(),
    { key: 'category', label: 'Type', type: 'select', options: ['Chandeliers', 'Pendant lights', 'Ceiling lights', 'Recessed lights', 'Track lights', 'Spotlights', 'Cove lighting', 'LED strips', 'Wall sconces', 'Floor lamps', 'Table lamps', 'Decorative lights'], half: true, required: true },
    { key: 'style', label: 'Style', type: 'text', half: true },
    { key: 'colorTemp', label: 'Colour temperature', type: 'text', half: true, placeholder: '2700K warm' },
    { key: 'usage', label: 'Room usage', type: 'text', half: true },
    { key: 'price', label: 'Price (₹)', type: 'number', half: true },
    desc,
  ],
  door: [
    ...base(),
    { key: 'group', label: 'Range', type: 'select', options: ['Doors', 'Windows', 'Partitions'], half: true, required: true },
    { key: 'category', label: 'Type', type: 'text', half: true },
    { key: 'material', label: 'Material', type: 'text', half: true },
    { key: 'style', label: 'Style', type: 'text', half: true },
    { key: 'dimensions', label: 'Dimensions', type: 'text', half: true },
    { key: 'priceUnit', label: 'Priced', type: 'select', options: [{ value: '', label: 'Per unit' }, { value: 'sq ft', label: 'Per sq ft' }], half: true },
    ...range(),
    desc,
  ],
  furniture: [
    ...base(),
    { key: 'group', label: 'Section', type: 'select', options: Object.keys(FURNITURE_GROUPS), half: true, required: true },
    { key: 'category', label: 'Category', type: 'text', half: true, placeholder: 'e.g. Sofas' },
    { key: 'material', label: 'Material', type: 'text', half: true },
    { key: 'color', label: 'Colour', type: 'text', half: true },
    { key: 'dimensions', label: 'Dimensions', type: 'text', half: true },
    { key: 'price', label: 'Price (₹)', type: 'number', half: true, required: true },
    desc,
  ],
  package: [
    ...base(),
    { key: 'style', label: 'Style', type: 'text', half: true },
    { key: 'scope', label: 'Scope of work', type: 'text', half: true },
    ...range(),
    { key: 'rooms', label: 'Rooms covered', type: 'list' },
    { key: 'includes', label: "What's included", type: 'list' },
    desc,
  ],
  vendor: [
    ...base(),
    { key: 'category', label: 'Service category', type: 'select', options: VENDOR_CATEGORIES, half: true, required: true },
    { key: 'tier', label: 'Budget tier', type: 'select', options: BUDGET_TIERS, half: true },
    { key: 'city', label: 'City', type: 'select', options: Object.keys(CITIES), half: true, required: true },
    { key: 'locality', label: 'Locality', type: 'text', half: true },
    { key: 'phone', label: 'Phone', type: 'text', half: true },
    { key: 'email', label: 'Email', type: 'text', half: true },
    { key: 'experience', label: 'Years of experience', type: 'number', half: true },
    { key: 'availability', label: 'Availability', type: 'select', options: AVAILABILITY, half: true },
    ...range(),
    { key: 'services', label: 'Services offered', type: 'list' },
    { key: 'segment', label: 'Project types', type: 'list', placeholder: 'Residential, Commercial' },
    { key: 'verified', label: 'Show “verified” badge', type: 'checkbox' },
    desc,
    { key: 'about', label: 'About the business', type: 'textarea' },
  ],
};

/** Returns an error map (empty when valid) */
export function validateCatalogItem(type, v) {
  const errors = {};
  CATALOG_SCHEMA[type].forEach((f) => {
    const val = v[f.key];
    if (f.required && (val == null || String(val).trim() === '')) errors[f.key] = `${f.label} is required`;
    if (f.type === 'number' && val !== '' && val != null && (Number.isNaN(Number(val)) || Number(val) < 0)) errors[f.key] = 'Enter a positive number';
    if (f.type === 'color' && val && !/^#[0-9a-f]{6}$/i.test(val)) errors[f.key] = 'Use a 6-digit hex colour like #E8DFD0';
  });
  const hasMin = v.priceMin !== '' && v.priceMin != null;
  const hasMax = v.priceMax !== '' && v.priceMax != null;
  if (hasMin !== hasMax) errors[hasMin ? 'priceMax' : 'priceMin'] = 'Enter both min and max price';
  if (hasMin && hasMax && Number(v.priceMin) > Number(v.priceMax)) errors.priceMax = 'Max must be at least the min price';
  if (type === 'vendor' && v.email && !/^\S+@\S+\.\S+$/.test(v.email)) errors.email = 'Enter a valid email';
  if (v.title && String(v.title).trim().length < 2) errors.title = 'Name is too short';
  return errors;
}

/** Converts an item into editable form values (lists → comma text) */
export function toFormValues(type, item = {}) {
  const out = {};
  CATALOG_SCHEMA[type].forEach((f) => {
    const v = item[f.key];
    if (f.type === 'list') out[f.key] = Array.isArray(v) ? v.join(', ') : v || '';
    else if (f.type === 'checkbox') out[f.key] = Boolean(v);
    else if (f.type === 'color') out[f.key] = v || (f.key === 'swatch' ? item.texture?.base || '' : '');
    else out[f.key] = v ?? '';
  });
  return out;
}
