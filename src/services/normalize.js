/**
 * Fills in defaults so every catalogue item has the fields the UI expects,
 * whether it came from sample data, the admin editor or the API.
 */
const arr = (v) => (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? v.split(',').map((x) => x.trim()).filter(Boolean) : []);
const num = (v, d = null) => (v === '' || v == null || Number.isNaN(Number(v)) ? d : Number(v));
const initials = (s) => String(s || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const DEFAULT_TEXTURE = { kind: 'plain', base: '#E8DFD0', accent: '#D9CCB7' };

export function normalizeItem(type, raw = {}) {
  const i = { ...raw, type, title: String(raw.title || 'Untitled').trim(), description: raw.description || '' };
  i.priceMin = num(i.priceMin);
  i.priceMax = num(i.priceMax);
  i.price = num(i.price);
  if (i.priceMin == null || i.priceMax == null) {
    delete i.priceMin;
    delete i.priceMax;
  }
  if (i.price == null) delete i.price;
  i.popularity = num(i.popularity, 0);
  const gallery = arr(i.gallery);
  if (i.image && !gallery.includes(i.image)) gallery.unshift(i.image);

  switch (type) {
    case 'interior':
      Object.assign(i, { features: arr(i.features), palette: arr(i.palette), area: num(i.area, 0), gallery });
      break;
    case 'kitchen':
      i.storage = arr(i.storage);
      i.appliances = arr(i.appliances);
      i.size = num(i.size, 0);
      i.sizeLabel = i.size ? `${i.size} sq ft` : i.sizeLabel || '—';
      i.subtitle = i.subtitle || [i.layout, i.style].filter(Boolean).join(' · ');
      i.gallery = gallery;
      break;
    case 'wardrobe':
      Object.assign(i, { internal: arr(i.internal), customization: arr(i.customization), gallery });
      break;
    case 'material':
      i.applications = arr(i.applications);
      i.priceUnit = 'sq ft';
      i.texture = i.texture || (i.image ? null : { ...DEFAULT_TEXTURE, base: i.swatch || DEFAULT_TEXTURE.base });
      break;
    case 'wall':
      i.rooms = arr(i.rooms);
      i.priceUnit = 'sq ft';
      i.texture = i.texture || (i.image ? null : { ...DEFAULT_TEXTURE, base: i.swatch || DEFAULT_TEXTURE.base });
      break;
    case 'paint':
      i.hex = i.hex || '#E8DFD0';
      i.priceUnit = 'litre';
      i.lrv = num(i.lrv, 50);
      break;
    case 'ceiling':
      i.category = i.category || 'False ceiling';
      i.priceUnit = 'sq ft';
      break;
    case 'furniture':
      i.gallery = gallery;
      i.rating = i.rating || '4.5';
      i.delivery = i.delivery || '7–12 days';
      break;
    case 'package':
      Object.assign(i, { rooms: arr(i.rooms), includes: arr(i.includes), gallery: gallery.length ? gallery : [i.image].filter(Boolean) });
      break;
    case 'vendor': {
      const g = gallery.length ? gallery : [i.image].filter(Boolean);
      while (g.length && g.length < 2) g.push(g[0]);
      Object.assign(i, {
        services: arr(i.services),
        segment: arr(i.segment).length ? arr(i.segment) : ['Residential'],
        serviceAreas: arr(i.serviceAreas).length ? arr(i.serviceAreas) : [i.locality, i.city].filter(Boolean),
        testimonials: Array.isArray(i.testimonials) ? i.testimonials : [],
        completed: Array.isArray(i.completed) ? i.completed : [],
        gallery: g,
        rating: num(i.rating, 4.5),
        reviews: num(i.reviews, 0),
        experience: num(i.experience, 1),
        projects: num(i.projects, 0),
        tier: i.tier || 'Mid-range',
        availability: i.availability || 'Available this month',
        verified: Boolean(i.verified),
        logo: i.logo || initials(i.title),
        about: i.about || i.description,
      });
      break;
    }
    default:
      break;
  }
  return i;
}
