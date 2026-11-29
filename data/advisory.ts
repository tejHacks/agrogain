/**
 * Smart crop advisory: planting windows and cultivation roadmaps by Nigerian
 * agro-ecological zone. Rainfall figures are typical long-term ranges, not a
 * forecast. Seasons shift year to year, so plant after the rains are steady.
 */

export type Zone = 'south' | 'middle' | 'north';

export const zones: Record<Zone, { name: string; rains: string; rainfall: string; note: string }> = {
  south: {
    name: 'Rainforest and coastal south',
    rains: 'March to November, with a short break in August',
    rainfall: '1,500–3,000 mm a year',
    note: 'Two growing seasons are possible: early (March–July) and late (August–November).',
  },
  middle: {
    name: 'Guinea savanna (Middle Belt)',
    rains: 'April to October',
    rainfall: '1,000–1,500 mm a year',
    note: 'One long season. The food basket for yam, rice, soybean and maize.',
  },
  north: {
    name: 'Sudan and Sahel savanna (far north)',
    rains: 'June to September',
    rainfall: '500–1,000 mm a year',
    note: 'Short rainy season; dry-season farming relies on irrigation (fadama).',
  },
};

export const states: { name: string; zone: Zone }[] = [
  ...['Abia', 'Akwa Ibom', 'Anambra', 'Bayelsa', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Imo', 'Lagos', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Rivers'].map((name) => ({ name, zone: 'south' as Zone })),
  ...['Adamawa', 'Benue', 'FCT Abuja', 'Kaduna', 'Kogi', 'Kwara', 'Nasarawa', 'Niger', 'Plateau', 'Taraba'].map((name) => ({ name, zone: 'middle' as Zone })),
  ...['Bauchi', 'Borno', 'Gombe', 'Jigawa', 'Kano', 'Katsina', 'Kebbi', 'Sokoto', 'Yobe', 'Zamfara'].map((name) => ({ name, zone: 'north' as Zone })),
].sort((a, b) => a.name.localeCompare(b.name));

export interface Guide {
  id: string;
  name: string;
  /** Months (1–12) that are good for planting, per zone. Empty = not advised. */
  windows: Record<Zone, number[]>;
  /** Weeks from planting to harvest */
  maturityWeeks: number;
  spacing: string;
  /** Roadmap, in weeks relative to planting (negative = before) */
  steps: { week: number; title: string; detail: string }[];
}

export const guides: Guide[] = [
  {
    id: 'maize',
    name: 'Maize',
    windows: { south: [3, 4, 8], middle: [5, 6], north: [6, 7] },
    maturityWeeks: 14,
    spacing: '75 cm between rows, 25 cm between plants (1 seed per hole)',
    steps: [
      { week: -2, title: 'Clear and prepare land', detail: 'Clear, plough or make ridges once the rains are steady.' },
      { week: 0, title: 'Plant', detail: 'Plant 2 seeds per hole 3–5 cm deep after a good rain; thin to 1 plant later.' },
      { week: 2, title: 'First fertiliser', detail: 'Apply NPK 15-15-15 in a ring 5 cm from each plant.' },
      { week: 3, title: 'First weeding', detail: 'Weed by hoe or with a selective herbicide.' },
      { week: 3, title: 'Scout for fall armyworm', detail: 'Check funnels twice a week until tasselling.' },
      { week: 6, title: 'Top-dress with urea', detail: 'Apply urea beside the plants, then cover with soil.' },
      { week: 6, title: 'Second weeding', detail: 'Keep the field clean until the canopy closes.' },
      { week: 14, title: 'Harvest', detail: 'Harvest when husks are dry and kernels are hard. Dry to below 13% moisture before storage.' },
    ],
  },
  {
    id: 'cassava',
    name: 'Cassava',
    windows: { south: [3, 4, 5, 9, 10], middle: [4, 5, 6, 7], north: [6, 7] },
    maturityWeeks: 52,
    spacing: '1 m × 1 m (10,000 stands per hectare)',
    steps: [
      { week: -2, title: 'Prepare land', detail: 'Clear and make ridges or mounds on heavy soil.' },
      { week: 0, title: 'Plant cuttings', detail: 'Plant healthy 20–25 cm stem cuttings at an angle, two-thirds in the soil.' },
      { week: 4, title: 'First weeding', detail: 'Weeds cause the biggest yield loss in the first 3 months.' },
      { week: 8, title: 'Fertiliser and second weeding', detail: 'Apply NPK 15-15-15 and weed again.' },
      { week: 8, title: 'Check for mosaic disease', detail: 'Uproot plants with mosaic leaves early.' },
      { week: 12, title: 'Third weeding', detail: 'After this the canopy shades out most weeds.' },
      { week: 52, title: 'Harvest', detail: 'Harvest from 9–18 months depending on variety. Process within 2 days of uprooting.' },
    ],
  },
  {
    id: 'yam',
    name: 'Yam',
    windows: { south: [2, 3, 4], middle: [2, 3, 4], north: [] },
    maturityWeeks: 34,
    spacing: '1 m × 1 m mounds or ridges',
    steps: [
      { week: -3, title: 'Make mounds or ridges', detail: 'Large loose mounds give bigger tubers.' },
      { week: 0, title: 'Plant setts', detail: 'Plant 200–300 g setts treated with fungicide and ash, cut side up.' },
      { week: 4, title: 'Mulch', detail: 'Cover mounds with dry grass to keep soil cool and moist.' },
      { week: 6, title: 'Stake vines', detail: 'Stake when vines appear; staked yam yields more.' },
      { week: 8, title: 'First weeding and fertiliser', detail: 'Weed and apply NPK on the mound.' },
      { week: 14, title: 'Second weeding', detail: 'Watch for black leaf spots (anthracnose).' },
      { week: 34, title: 'Harvest', detail: 'Harvest when leaves turn yellow and dry (7–10 months). Store in a cool, airy barn.' },
    ],
  },
  {
    id: 'rice',
    name: 'Rice (lowland)',
    windows: { south: [4, 5], middle: [5, 6, 7], north: [6, 7] },
    maturityWeeks: 18,
    spacing: '20 cm × 20 cm, 2–3 seedlings per hill',
    steps: [
      { week: -3, title: 'Raise nursery', detail: 'Sow clean certified seed in a nursery bed.' },
      { week: -1, title: 'Prepare field', detail: 'Plough, puddle and level the field; repair bunds.' },
      { week: 0, title: 'Transplant', detail: 'Transplant 21-day-old seedlings.' },
      { week: 2, title: 'First fertiliser and weeding', detail: 'Apply NPK and weed (or use a recommended herbicide).' },
      { week: 7, title: 'Top-dress with urea', detail: 'Apply at panicle initiation. Do not overdo nitrogen: it invites blast.' },
      { week: 10, title: 'Bird scaring', detail: 'Protect grains from birds from flowering until harvest.' },
      { week: 18, title: 'Harvest', detail: 'Harvest when 80–85% of grains are straw-coloured. Dry before threshing.' },
    ],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    windows: { south: [9, 10, 11], middle: [9, 10], north: [10, 11, 12] },
    maturityWeeks: 14,
    spacing: '60 cm × 50 cm',
    steps: [
      { week: -4, title: 'Raise nursery', detail: 'Sow seeds in a shaded nursery; water lightly every day.' },
      { week: -1, title: 'Harden seedlings and prepare beds', detail: 'Reduce watering; add compost or manure to beds.' },
      { week: 0, title: 'Transplant', detail: 'Transplant 4-week-old seedlings in the evening; water well.' },
      { week: 2, title: 'Fertiliser', detail: 'Apply NPK in a ring around each plant.' },
      { week: 3, title: 'Stake and mulch', detail: 'Stake plants and mulch to stop soil splash (blight).' },
      { week: 3, title: 'Set Tuta absoluta traps', detail: 'Pheromone or water traps from transplanting until harvest.' },
      { week: 6, title: 'Spray schedule', detail: 'Protective fungicide every 7–10 days in humid weather.' },
      { week: 10, title: 'Start harvest', detail: 'Pick at the breaker stage (first colour) for transport to market.' },
      { week: 14, title: 'Last harvest and clean-up', detail: 'Remove and destroy old plants to break pest cycles.' },
    ],
  },
  {
    id: 'sorghum',
    name: 'Sorghum (guinea corn)',
    windows: { south: [], middle: [6, 7], north: [6, 7] },
    maturityWeeks: 16,
    spacing: '75 cm × 30 cm',
    steps: [
      { week: -1, title: 'Prepare ridges', detail: 'Make ridges after the first steady rains.' },
      { week: 0, title: 'Plant', detail: 'Plant several seeds per hole and thin to 2 plants.' },
      { week: 2, title: 'Fertiliser', detail: 'Apply NPK.' },
      { week: 3, title: 'First weeding', detail: 'Weed and remove Striga (witchweed) before it flowers.' },
      { week: 6, title: 'Top-dress and second weeding', detail: 'Apply urea and weed.' },
      { week: 16, title: 'Harvest', detail: 'Harvest heads when grains are hard; dry on clean ground or a tarpaulin.' },
    ],
  },
  {
    id: 'cowpea',
    name: 'Cowpea (beans)',
    windows: { south: [8, 9], middle: [7, 8], north: [7, 8] },
    maturityWeeks: 11,
    spacing: '75 cm × 20 cm',
    steps: [
      { week: 0, title: 'Plant', detail: 'Plant 2 seeds per hole, later in the season so pods dry in dry weather.' },
      { week: 2, title: 'Fertiliser', detail: 'Apply a little single super phosphate (SSP). Little nitrogen is needed.' },
      { week: 3, title: 'Weeding', detail: 'Weed before the canopy closes.' },
      { week: 5, title: 'Insect control at flowering', detail: 'Spray against flower thrips and pod borers (Maruca) at flowering and podding.' },
      { week: 11, title: 'Harvest', detail: 'Pick dry pods. Store grain in airtight (PICS) bags against weevils.' },
    ],
  },
  {
    id: 'soybean',
    name: 'Soybean',
    windows: { south: [], middle: [6, 7], north: [6, 7] },
    maturityWeeks: 15,
    spacing: '75 cm × 5 cm',
    steps: [
      { week: 0, title: 'Plant', detail: 'Plant inoculated seed on ridges once rains are steady.' },
      { week: 2, title: 'Fertiliser', detail: 'Apply SSP for phosphorus.' },
      { week: 3, title: 'First weeding', detail: 'Weed by hoe or with a recommended herbicide.' },
      { week: 6, title: 'Second weeding', detail: 'Keep weeds down until flowering.' },
      { week: 15, title: 'Harvest', detail: 'Harvest when most pods are brown and dry, before they shatter.' },
    ],
  },
];

export function zoneOf(state: string): Zone {
  return states.find((s) => s.name === state)?.zone ?? 'south';
}

export function getGuide(id: string) {
  const g = guides.find((x) => x.id === id);
  if (!g) throw new Error(`Unknown guide: ${id}`);
  return g;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (m: number) => MONTHS[m - 1];

export interface Roadmap {
  suitable: boolean;
  inWindow: boolean;
  windowText: string;
  steps: { date: Date; title: string; detail: string }[];
  harvest: Date;
}

/** Build dated steps from a planting date. */
export function buildRoadmap(guideId: string, state: string, plantDate: Date): Roadmap {
  const g = getGuide(guideId);
  const zone = zoneOf(state);
  const window = g.windows[zone];
  const addWeeks = (w: number) => new Date(plantDate.getTime() + w * 7 * 86_400_000);
  return {
    suitable: window.length > 0,
    inWindow: window.includes(plantDate.getMonth() + 1),
    windowText: window.length ? window.map(monthName).join(', ') : 'Not recommended in this zone',
    steps: g.steps.map((s) => ({ date: addWeeks(s.week), title: s.title, detail: s.detail })),
    harvest: addWeeks(g.maturityWeeks),
  };
}

/** The next good planting date: today if we are inside a window, else the 1st of the next window month. */
export function suggestPlantDate(guideId: string, state: string, today = new Date()): Date {
  const window = getGuide(guideId).windows[zoneOf(state)];
  const m = today.getMonth() + 1;
  if (!window.length || window.includes(m)) return today;
  for (let i = 1; i <= 12; i++) {
    const mm = ((m - 1 + i) % 12) + 1;
    if (window.includes(mm)) return new Date(today.getFullYear() + (m - 1 + i >= 12 ? 1 : 0), mm - 1, 1);
  }
  return today;
}
