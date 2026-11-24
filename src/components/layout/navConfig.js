import { Compass, LayoutGrid, WandSparkles, Repeat, Package, Sofa, ChefHat, Shirt, Lamp, DoorOpen, House, Layers, Blocks, Gem, Paintbrush, Scale, Users, FileText, Ruler, PenTool } from 'lucide-react';

export const NAV = [
  { label: 'Home', to: '/' },
  {
    label: 'Explore',
    to: '/explore',
    children: [
      { label: 'Explore everything', to: '/explore', note: 'All categories at a glance', icon: Compass },
      { label: 'Explore by room', to: '/rooms', note: '15 room types', icon: LayoutGrid },
      { label: 'Design Studio', to: '/design-studio', note: 'Configure a room step by step', icon: WandSparkles },
      { label: 'Before & After', to: '/transformations', note: 'Real-feel makeovers', icon: Repeat },
      { label: 'Ready Solutions', to: '/ready-solutions', note: 'Curated packages', icon: Package },
    ],
  },
  {
    label: 'Interiors',
    to: '/interiors',
    mega: true,
    children: [
      { label: 'Interior catalogue', to: '/interiors', note: 'Living, bedroom, bath & more', icon: Sofa },
      { label: 'Modular kitchens', to: '/modular-kitchen', note: 'Layouts, finishes, storage', icon: ChefHat },
      { label: 'Wardrobes & storage', to: '/wardrobes', note: 'Sliding, walk-in, lofts', icon: Shirt },
      { label: 'Ceiling & lighting', to: '/ceiling-lighting', note: 'False ceilings & fixtures', icon: Lamp },
      { label: 'Doors & partitions', to: '/doors-partitions', note: 'Doors, windows, dividers', icon: DoorOpen },
      { label: 'Whole-home concepts', to: '/interiors?group=Whole+Home', note: '1 BHK to villas', icon: House },
    ],
  },
  {
    label: 'Materials',
    to: '/materials',
    children: [
      { label: 'Flooring, tiles & marble', to: '/materials', note: '30+ surfaces', icon: Layers },
      { label: 'Tiles', to: '/materials?materialType=Tiles', note: 'Vitrified to mosaic', icon: Blocks },
      { label: 'Marble & natural stone', to: '/materials?materialType=Marble&materialType=Natural+Stone', note: 'Italian & Indian', icon: Gem },
      { label: 'Walls & paint', to: '/walls-paint', note: 'Colours, panels, cladding', icon: Paintbrush },
      { label: 'Compare materials', to: '/compare', note: 'Side-by-side, up to 3', icon: Scale },
    ],
  },
  { label: 'Furniture', to: '/furniture' },
  {
    label: 'Vendors',
    to: '/vendors',
    children: [
      { label: 'Find professionals', to: '/vendors', note: '24 service categories', icon: Users },
      { label: 'Interior designers', to: '/vendors?category=Interior+designers', note: 'Design-led studios', icon: PenTool },
      { label: 'Architects', to: '/vendors?category=Architects', note: 'Homes & renovations', icon: Ruler },
      { label: 'Request a quote', to: '/quote', note: 'Demo quotation flow', icon: FileText },
    ],
  },
  { label: 'Projects', to: '/projects' },
  { label: 'Budget Planner', to: '/budget-planner' },
];
