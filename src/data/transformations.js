import { pick } from './images';

export const TRANSFORMATIONS = [
  { category: 'Living rooms', title: '1990s living room to warm contemporary', city: 'Pune', budget: '₹6.2L', duration: '7 weeks', before: pick('living', 9), after: pick('living', 0), changes: ['Removed heavy wall units', 'Added cove ceiling', 'Oak-look flooring', 'Limewash accent wall'] },
  { category: 'Kitchens', title: 'Closed galley kitchen to open L-shape', city: 'Bengaluru', budget: '₹4.8L', duration: '5 weeks', before: pick('kitchen', 3), after: pick('kitchen', 1), changes: ['Opened a non-structural wall', 'Quartz counters', 'Tall pantry unit', 'Under-cabinet lighting'] },
  { category: 'Bedrooms', title: 'Rental bedroom refresh, zero drilling', city: 'Mumbai', budget: '₹1.1L', duration: '9 days', before: pick('bedroom', 6), after: pick('bedroom', 0), changes: ['Peel-and-stick wallpaper', 'Plug-in sconces', 'Linen bedding', 'Freestanding storage'] },
  { category: 'Bathrooms', title: 'Dated bathroom to spa-like retreat', city: 'Hyderabad', budget: '₹3.4L', duration: '4 weeks', before: pick('bathroom', 4), after: pick('bathroom', 0), changes: ['Wet/dry zoning', 'Large-format tiles', 'Wall-hung vanity', 'Frameless glass partition'] },
  { category: 'Small apartments', title: '450 sq ft studio, reorganised', city: 'Delhi', budget: '₹5.5L', duration: '6 weeks', before: pick('living', 11), after: pick('living', 7), changes: ['Murphy bed', 'Fold-down dining', 'Mirror wardrobe', 'Continuous flooring'] },
  { category: 'Balconies', title: 'Bare balcony to garden nook', city: 'Chennai', budget: '₹65K', duration: '6 days', before: pick('balcony', 2), after: pick('balcony', 0), changes: ['Deck tiles', 'Vertical planters', 'Cane seating', 'Festoon lights'] },
  { category: 'Budget renovations', title: 'Paint-and-styling makeover under ₹1L', city: 'Jaipur', budget: '₹92K', duration: '10 days', before: pick('living', 3), after: pick('living', 5), changes: ['Repainted in Sand Dune', 'New curtains & rug', 'Lighting swap', 'Re-upholstered sofa'] },
  { category: 'Kitchens', title: 'Builder-grade kitchen to sage modular', city: 'Kochi', budget: '₹3.9L', duration: '4 weeks', before: pick('kitchen', 5), after: pick('kitchen', 7), changes: ['PU sage shutters', 'Subway backsplash', 'Magic corner', 'Brass hardware'] },
].map((t, i) => ({ ...t, id: `tr-${i + 1}`, type: 'transformation' }));
