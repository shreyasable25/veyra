/**
 * Catalogue service — the single access point for catalogue data.
 * API mode: GET /catalog once at start-up; admin edits via /admin/catalog.
 * Local mode: bundled sample data in src/data plus admin edits in localStorage.
 */
import { INTERIORS, ROOMS } from '../data/interiors';
import { KITCHENS } from '../data/kitchens';
import { WARDROBES } from '../data/wardrobes';
import { MATERIALS } from '../data/materials';
import { WALL_FINISHES, PAINT_COLORS, PALETTES } from '../data/walls';
import { CEILINGS, LIGHTS } from '../data/lighting';
import { DOORS } from '../data/doors';
import { FURNITURE } from '../data/furniture';
import { PACKAGES } from '../data/packages';
import { VENDORS } from '../data/vendors';
import { USE_API } from '../api/config';
import { api, local } from '../api/client';
import { storage } from '../utils/storage';
import { slugify } from '../utils/helpers';
import { normalizeItem } from './normalize';

export const TYPE_META = {
  interior: { label: 'Interior design', plural: 'Interior designs', path: (id) => `/interiors/${id}`, section: { label: 'Interiors', to: '/interiors' } },
  kitchen: { label: 'Kitchen concept', plural: 'Kitchen concepts', path: (id) => `/modular-kitchen/${id}`, section: { label: 'Modular Kitchens', to: '/modular-kitchen' } },
  wardrobe: { label: 'Wardrobe', plural: 'Wardrobes', path: (id) => `/wardrobes/${id}`, section: { label: 'Wardrobes', to: '/wardrobes' } },
  material: { label: 'Material', plural: 'Flooring, tiles & marble', path: (id) => `/materials/${id}`, section: { label: 'Materials', to: '/materials' } },
  wall: { label: 'Wall finish', plural: 'Wall finishes', path: (id) => `/walls-paint/${id}`, section: { label: 'Walls & Paint', to: '/walls-paint' } },
  paint: { label: 'Paint colour', plural: 'Paint colours', path: (id) => `/walls-paint/${id}`, section: { label: 'Walls & Paint', to: '/walls-paint' } },
  palette: { label: 'Colour palette', plural: 'Paint palettes', path: () => `/walls-paint?tab=palettes`, section: { label: 'Walls & Paint', to: '/walls-paint' } },
  ceiling: { label: 'Ceiling design', plural: 'Ceiling designs', path: (id) => `/ceiling-lighting/${id}`, section: { label: 'Ceiling & Lighting', to: '/ceiling-lighting' } },
  light: { label: 'Lighting', plural: 'Lighting', path: (id) => `/ceiling-lighting/${id}`, section: { label: 'Ceiling & Lighting', to: '/ceiling-lighting' } },
  door: { label: 'Door / partition', plural: 'Doors & partitions', path: (id) => `/doors-partitions/${id}`, section: { label: 'Doors & Partitions', to: '/doors-partitions' } },
  furniture: { label: 'Furniture', plural: 'Furniture & decor', path: (id) => `/furniture/${id}`, section: { label: 'Furniture', to: '/furniture' } },
  package: { label: 'Ready package', plural: 'Ready-made packages', path: (id) => `/ready-solutions/${id}`, section: { label: 'Ready Solutions', to: '/ready-solutions' } },
  vendor: { label: 'Professional', plural: 'Vendors', path: (id) => `/vendors/${id}`, section: { label: 'Vendors', to: '/vendors' } },
};

/* ------------------------------------------------------------------
 * In-memory catalogue store. Filled once at start-up by loadCatalog()
 * (from the API, or from the bundled data + admin edits in local mode).
 * Pages read it synchronously through getItems / getItem / getByKey.
 * ------------------------------------------------------------------ */
export const CATALOG_TYPES = Object.keys(TYPE_META);
const LOCAL_SOURCE = {
  interior: INTERIORS,
  kitchen: KITCHENS,
  wardrobe: WARDROBES,
  material: MATERIALS,
  wall: WALL_FINISHES,
  paint: PAINT_COLORS,
  palette: PALETTES,
  ceiling: CEILINGS,
  light: LIGHTS,
  door: DOORS,
  furniture: FURNITURE,
  package: PACKAGES,
  vendor: VENDORS,
};

let COLLECTIONS = Object.fromEntries(CATALOG_TYPES.map((t) => [t, []]));
const INDEX = new Map();

function setCatalog(collections) {
  COLLECTIONS = Object.fromEntries(CATALOG_TYPES.map((t) => [t, (collections[t] || []).map((i) => normalizeItem(t, i))]));
  INDEX.clear();
  Object.values(COLLECTIONS).forEach((list) => list.forEach((item) => INDEX.set(`${item.type}:${item.id}`, item)));
}

const OVERRIDES_KEY = 'catalog:overrides';
const readOverrides = () => storage.get(OVERRIDES_KEY, { upserts: {}, deleted: [] });

function localCollections() {
  const { upserts, deleted } = readOverrides();
  const out = {};
  CATALOG_TYPES.forEach((t) => {
    const base = LOCAL_SOURCE[t].filter((i) => !deleted.includes(`${t}:${i.id}`)).map((i) => upserts[`${t}:${i.id}`] || i);
    const added = Object.values(upserts).filter((i) => i.type === t && !LOCAL_SOURCE[t].some((b) => b.id === i.id) && !deleted.includes(`${t}:${i.id}`));
    out[t] = [...added, ...base];
  });
  return out;
}

/** Loads the whole catalogue. Call once at start-up (CatalogProvider does). */
export async function loadCatalog() {
  if (USE_API) {
    const { items } = await api.get('/catalog', { auth: false });
    setCatalog(items || {});
  } else {
    await local(() => setCatalog(localCollections()), 120);
  }
  return COLLECTIONS;
}

const ID_PREFIX = { interior: 'int', kitchen: 'kit', wardrobe: 'wrd', material: 'mat', wall: 'wall', paint: 'paint', palette: 'pal', ceiling: 'ceil', light: 'light', door: 'door', furniture: 'fur', package: 'pkg', vendor: 'ven' };

/** Admin: create or update an item. Returns the saved item. */
export async function saveCatalogItem(type, data) {
  const isNew = !data.id;
  const draft = normalizeItem(type, { ...data, type, id: data.id || `${ID_PREFIX[type]}-${slugify(data.title || 'item')}-${Math.random().toString(36).slice(2, 6)}` });
  let saved = draft;
  if (USE_API) {
    const res = isNew ? await api.post(`/admin/catalog/${type}`, draft) : await api.put(`/admin/catalog/${type}/${draft.id}`, draft);
    saved = normalizeItem(type, res.item || draft);
  } else {
    await local(() => {
      const o = readOverrides();
      o.upserts[`${type}:${saved.id}`] = saved;
      o.deleted = o.deleted.filter((k) => k !== `${type}:${saved.id}`);
      storage.set(OVERRIDES_KEY, o);
    });
  }
  COLLECTIONS[type] = isNew ? [saved, ...COLLECTIONS[type]] : COLLECTIONS[type].map((i) => (i.id === saved.id ? saved : i));
  INDEX.set(`${type}:${saved.id}`, saved);
  return saved;
}

/** Admin: delete an item */
export async function deleteCatalogItem(type, id) {
  if (USE_API) await api.delete(`/admin/catalog/${type}/${id}`);
  else {
    await local(() => {
      const o = readOverrides();
      delete o.upserts[`${type}:${id}`];
      if (LOCAL_SOURCE[type].some((i) => i.id === id)) o.deleted = [...new Set([...o.deleted, `${type}:${id}`])];
      storage.set(OVERRIDES_KEY, o);
    });
  }
  COLLECTIONS[type] = COLLECTIONS[type].filter((i) => i.id !== id);
  INDEX.delete(`${type}:${id}`);
}

/** Admin (local mode): undo every catalogue edit */
export async function resetCatalogEdits() {
  if (USE_API) return;
  storage.remove(OVERRIDES_KEY);
  await loadCatalog();
}

export const getItems = (type) => COLLECTIONS[type] || [];
export const getItem = (type, id) => INDEX.get(`${type}:${id}`) || null;
export const getByKey = (key) => INDEX.get(key) || null;
export const allItems = () => [...INDEX.values()];
export const getRooms = () => ROOMS;
export const getRoom = (slug) => ROOMS.find((r) => r.slug === slug) || null;

/** Search groups shown in the UI */
export const SEARCH_GROUPS = [
  { key: 'interior', label: 'Interior designs' },
  { key: 'room', label: 'Rooms' },
  { key: 'kitchen', label: 'Modular kitchens' },
  { key: 'wardrobe', label: 'Wardrobes' },
  { key: 'tiles', label: 'Tiles' },
  { key: 'marble', label: 'Marble & stone' },
  { key: 'flooring', label: 'Flooring' },
  { key: 'walls', label: 'Walls & paint' },
  { key: 'furniture', label: 'Furniture' },
  { key: 'lighting', label: 'Lighting & ceilings' },
  { key: 'decor', label: 'Decor' },
  { key: 'door', label: 'Doors & partitions' },
  { key: 'vendor', label: 'Vendors' },
  { key: 'package', label: 'Ready-made packages' },
];

function groupOf(item) {
  if (item.type === 'material') {
    if (item.materialType === 'Tiles') return 'tiles';
    if (item.materialType === 'Marble' || item.materialType === 'Natural Stone') return 'marble';
    return 'flooring';
  }
  if (item.type === 'furniture') return item.group === 'Decor' ? 'decor' : 'furniture';
  if (['wall', 'paint', 'palette'].includes(item.type)) return 'walls';
  if (['light', 'ceiling'].includes(item.type)) return 'lighting';
  return item.type;
}

const haystack = (item) =>
  [item.title, item.category, item.subcategory, item.style, item.room, item.group, item.materialType, item.finish, item.color, item.layout, item.city, item.locality, item.family, item.material, ...(item.services || []), ...(item.applications || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

/** Simple ranked search across every catalogue + rooms */
export function search(query, { limitPerGroup = Infinity } = {}) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  const scored = [];
  INDEX.forEach((item) => {
    const hay = haystack(item);
    if (!terms.every((t) => hay.includes(t))) return;
    const title = item.title.toLowerCase();
    const score = (title.startsWith(q) ? 30 : 0) + (title.includes(q) ? 15 : 0) + terms.filter((t) => title.includes(t)).length * 5;
    scored.push({ item, group: groupOf(item), score });
  });
  ROOMS.forEach((room) => {
    const hay = `${room.name} ${room.styles.join(' ')} ${room.blurb}`.toLowerCase();
    if (terms.every((t) => hay.includes(t))) {
      scored.push({ item: { ...room, id: room.slug, type: 'room', title: room.name }, group: 'room', score: room.name.toLowerCase().startsWith(q) ? 40 : 20 });
    }
  });
  scored.sort((a, b) => b.score - a.score);
  if (limitPerGroup === Infinity) return scored;
  const counts = {};
  return scored.filter((r) => (counts[r.group] = (counts[r.group] || 0) + 1) <= limitPerGroup);
}

export const POPULAR_SEARCHES = ['Japandi living room', 'L-shaped kitchen', 'Sliding wardrobe', 'Italian marble', 'Wood-look tiles', 'Fluted panels', 'Interior designers Bengaluru', 'Pooja room', '2 BHK package', 'Pendant lights'];

/** Brief pause so skeleton placeholders don't flash */
export const simulateLoad = (ms = 250) => new Promise((res) => setTimeout(res, ms));
