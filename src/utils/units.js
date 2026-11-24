/**
 * Area unit preference (sq ft / sq m). AppProvider sets it from the
 * user's settings; formatting helpers read it.
 */
export const SQFT_PER_SQM = 10.7639;
let unit = 'sq ft';

export const setUnitPreference = (u) => {
  unit = u === 'sq m' ? 'sq m' : 'sq ft';
};
export const getUnit = () => unit;
export const isMetric = () => unit === 'sq m';

/** 120 (sq ft) → "120 sq ft" or "11.1 sq m" */
export function formatArea(sqft, { decimals } = {}) {
  const n = Number(sqft) || 0;
  if (!isMetric()) return `${Math.round(n).toLocaleString('en-IN')} sq ft`;
  const m = n / SQFT_PER_SQM;
  const d = decimals ?? (m < 100 ? 1 : 0);
  return `${m.toLocaleString('en-IN', { maximumFractionDigits: d })} sq m`;
}

/** Price per sq ft → price in the user's unit (per sq m multiplies) */
export const perAreaPrice = (pricePerSqft) => (isMetric() ? Math.round(pricePerSqft * SQFT_PER_SQM) : pricePerSqft);

/** Converts an area typed in the user's unit back to sq ft */
export const toSqft = (value) => (isMetric() ? Number(value) * SQFT_PER_SQM : Number(value));
/** Converts sq ft to the user's unit for an input field */
export const fromSqft = (sqft) => (isMetric() ? Math.round((Number(sqft) / SQFT_PER_SQM) * 10) / 10 : Number(sqft));
