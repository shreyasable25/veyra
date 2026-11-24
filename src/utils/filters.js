import { itemEstimate } from './formatCurrency';

/** Price-band filter definition for CatalogView */
export function budgetBands(bands, key = 'budget', label = 'Budget') {
  return {
    key,
    label,
    options: bands.map(([, , l]) => l),
    test: (item, selected) => {
      const band = bands.find(([, , l]) => l === selected);
      if (!band) return true;
      const v = item.priceMin != null ? item.priceMin : itemEstimate(item, 1);
      return v >= band[0] && v < band[1];
    },
  };
}
