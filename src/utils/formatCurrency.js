import { perAreaPrice, getUnit } from './units';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** ₹1,25,000 */
export function formatINR(value) {
  const n = Number(value) || 0;
  return inr.format(Math.round(n));
}

/** Compact Indian notation: ₹85K, ₹4.2L, ₹1.3Cr */
export function formatCompactINR(value) {
  const n = Number(value) || 0;
  if (n >= 1e7) return `₹${trim(n / 1e7)}Cr`;
  if (n >= 1e5) return `₹${trim(n / 1e5)}L`;
  if (n >= 1e3) return `₹${trim(n / 1e3)}K`;
  return `₹${Math.round(n)}`;
}

function trim(n) {
  return n.toFixed(n >= 10 ? 0 : 1).replace(/\.0$/, '');
}

/** Price label for any catalogue item */
export function formatItemPrice(item) {
  if (!item) return '';
  const area = item.priceUnit === 'sq ft';
  const unit = item.priceUnit ? ` / ${area ? getUnit() : item.priceUnit}` : '';
  const conv = (v) => (area ? perAreaPrice(v) : v);
  if (item.priceMin != null && item.priceMax != null) {
    if (item.priceUnit) return `₹${conv(item.priceMin).toLocaleString('en-IN')}–${conv(item.priceMax).toLocaleString('en-IN')}${unit}`;
    return `${formatCompactINR(item.priceMin)} – ${formatCompactINR(item.priceMax)}`;
  }
  if (item.price != null) return item.priceUnit ? `₹${conv(item.price).toLocaleString('en-IN')}${unit}` : formatINR(item.price);
  return 'Price on request';
}

/** A single representative number used for estimates */
export function itemEstimate(item, qty = 1) {
  if (!item) return 0;
  if (item.priceMin != null && item.priceMax != null) {
    const mid = (item.priceMin + item.priceMax) / 2;
    return item.priceUnit ? mid * (qty || 100) : mid * (qty || 1);
  }
  if (item.price != null) return item.priceUnit ? item.price * (qty || 100) : item.price * (qty || 1);
  return 0;
}
