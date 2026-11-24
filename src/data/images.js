/**
 * Curated interior photography (Unsplash). Every <Img> has a graceful
 * fallback, so a missing photo never breaks a layout.
 */
const u = (id, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const ids = {
  living: [
    '1618221195710-dd6b41faaea6',
    '1586023492125-27b2c045efd7',
    '1600210492486-724fe5c67fb0',
    '1616486338812-3dadae4b4ace',
    '1493663284031-b7e3aefcae8e',
    '1600607687939-ce8a6c25118c',
    '1615529328331-f8917597711f',
    '1567016432779-094069958ea5',
    '1505691938895-1758d7feb511',
    '1554995207-c18c203602cb',
    '1617104678098-de229db51175',
    '1600566753086-00f18fb6b3ea',
  ],
  bedroom: [
    '1616594039964-ae9021a400a0',
    '1505693416388-ac5ce068fe85',
    '1522771739844-6a9f6d5f14af',
    '1615874959474-d609969a20ed',
    '1631049307264-da0ec9d70304',
    '1540518614846-7eded433c457',
    '1560185007-cde436f6a4d0',
    '1595526114035-0d45ed16cfbf',
  ],
  kitchen: [
    '1556911220-bff31c812dba',
    '1600489000022-c2086d79f9d4',
    '1556909114-f6e7ad7d3136',
    '1484154218962-a197022b5858',
    '1565538810643-b5bdb714032a',
    '1556912173-3bb406ef7e77',
    '1600585154526-990dced4db0d',
    '1588854337221-4cf9fa96059c',
    '1600566752355-35792bedcfea',
  ],
  bathroom: [
    '1552321554-5fefe8c9ef14',
    '1584622650111-993a426fbf0a',
    '1620626011761-996317b8d101',
    '1600566752547-33cdeb6be0e8',
    '1507652313519-d4e9174996dd',
    '1564540583246-934409427776',
  ],
  dining: [
    '1617806118233-18e1de247200',
    '1615873968403-89e068629265',
    '1600210491369-e753d80a41f3',
    '1595514535415-dae8580c416c',
  ],
  office: [
    '1524758631624-e2822e304c36',
    '1593062096033-9a26b09da705',
    '1518455027359-f3f8164ba6bd',
    '1600494603989-9650cf6ddd3d',
  ],
  balcony: ['1600121848594-d8644e57abab', '1595521624992-48a59aef95e3', '1572025442646-866d16c84a54'],
  home: ['1600585154340-be6161a56a0c', '1613490493576-7fde63acd811', '1600596542815-ffad4c1539a9', '1600607687644-c7171b42498f'],
  wardrobe: ['1558997519-83ea9252edf8', '1595428774223-ef52624120d2', '1631679706909-1844bbd07221', '1600585152220-90363fe7e115'],
  sofa: ['1555041469-a586c61ea9bc', '1550254478-ead40cc54513', '1493663284031-b7e3aefcae8e'],
  chair: ['1567538096630-e0c55bd6374c', '1592078615290-033ee584e267', '1538688525198-9b88f6f53126', '1503602642458-232111445657'],
  table: ['1532372320572-cda25653a26d', '1556228453-efd6c1ff04f6', '1611967164521-abae8fba4668'],
  bed: ['1586105251261-72a756497a11', '1505693416388-ac5ce068fe85'],
  lighting: ['1513506003901-1e6a229e2d15', '1507473885765-e6ed057f782c', '1540932239986-30128078f3c5', '1524484485831-a92ffc0de03f'],
  decor: ['1581539250439-c96689b516dd', '1485955900006-10f4d324d411', '1524484485831-a92ffc0de03f', '1600166898405-da9535204843'],
  texture: ['1533090161767-e6ffed986c88', '1541123437800-1bb1317badc2', '1615529182904-14819c35db37'],
};

export const img = Object.fromEntries(Object.entries(ids).map(([k, list]) => [k, list.map((id) => u(id))]));
export const imgSmall = Object.fromEntries(Object.entries(ids).map(([k, list]) => [k, list.map((id) => u(id, 700))]));

/** pick deterministically from a group */
export const pick = (group, i = 0) => {
  const list = img[group] || img.living;
  return list[Math.abs(i) % list.length];
};

/** room label -> image group */
export const roomGroup = {
  'Living Room': 'living',
  'Master Bedroom': 'bedroom',
  'Guest Bedroom': 'bedroom',
  'Kids Bedroom': 'bedroom',
  Bedroom: 'bedroom',
  Kitchen: 'kitchen',
  'Dining Room': 'dining',
  Dining: 'dining',
  Bathroom: 'bathroom',
  'Home Office': 'office',
  'Study Room': 'office',
  Office: 'office',
  Balcony: 'balcony',
  'Entrance / Foyer': 'living',
  'Pooja Room': 'living',
  'Walk-in Closet': 'wardrobe',
  'Utility / Laundry Room': 'kitchen',
  'Entire Home Interiors': 'home',
  'Whole Home': 'home',
};

export const HERO = u('1618221195710-dd6b41faaea6', 2200);
