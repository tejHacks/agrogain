/**
 * Common diseases and pests of Nigerian crops, with field symptoms, treatment
 * and a day-by-day plan that AgroGain turns into farm tasks.
 *
 * This is general extension guidance. Always read the product label, wear
 * protective gear when spraying, and confirm with your state ADP extension
 * officer before treating a large farm.
 */

export type CropId = 'cassava' | 'maize' | 'tomato' | 'yam' | 'rice' | 'cocoa' | 'plantain';

export interface Crop {
  id: CropId;
  name: string;
  symptoms: { id: string; label: string }[];
}

export interface Disease {
  id: string;
  crop: CropId;
  name: string;
  kind: 'disease' | 'pest' | 'virus';
  cause: string;
  symptoms: string[];
  severity: 'moderate' | 'high';
  treatment: string[];
  prevention: string[];
  /** Day offsets from the diagnosis date */
  plan: { day: number; task: string }[];
}

export const crops: Crop[] = [
  {
    id: 'cassava',
    name: 'Cassava',
    symptoms: [
      { id: 'mosaic', label: 'Yellow and green patches (mosaic) on leaves' },
      { id: 'distorted', label: 'Leaves twisted, curled or shrunken' },
      { id: 'stunted', label: 'Plant is stunted' },
      { id: 'angular-spots', label: 'Angular, water-soaked spots on leaves' },
      { id: 'wilt', label: 'Leaves wilting or drying from the tip' },
      { id: 'gum', label: 'Sticky gum oozing from stems' },
      { id: 'speckles', label: 'Tiny yellow speckles on young leaves' },
      { id: 'candlestick', label: 'Small leaves bunched at the top of the stem' },
    ],
  },
  {
    id: 'maize',
    name: 'Maize',
    symptoms: [
      { id: 'ragged-holes', label: 'Ragged holes in leaves' },
      { id: 'frass', label: 'Sawdust-like droppings in the funnel (whorl)' },
      { id: 'caterpillar', label: 'Caterpillars in the funnel or cob' },
      { id: 'streaks', label: 'Thin yellow streaks running along the leaf veins' },
      { id: 'stunted', label: 'Plant is stunted' },
      { id: 'cigar-lesions', label: 'Long grey-green, cigar-shaped lesions' },
      { id: 'lower-leaves-dead', label: 'Lower leaves dying early' },
    ],
  },
  {
    id: 'tomato',
    name: 'Tomato',
    symptoms: [
      { id: 'target-spots', label: 'Brown spots with rings, like a target' },
      { id: 'older-leaves-first', label: 'Older, lower leaves affected first' },
      { id: 'dark-patches', label: 'Large dark, wet-looking patches on leaves' },
      { id: 'white-mould', label: 'White mould under leaves in wet weather' },
      { id: 'fruit-rot', label: 'Brown, firm rot on fruits' },
      { id: 'leaf-mines', label: 'Pale tunnels or blotches inside leaves' },
      { id: 'fruit-holes', label: 'Small holes in fruits' },
      { id: 'sudden-wilt', label: 'Whole plant wilts suddenly while leaves stay green' },
      { id: 'brown-stem', label: 'Brown streaks inside a cut stem' },
    ],
  },
  {
    id: 'yam',
    name: 'Yam',
    symptoms: [
      { id: 'black-spots', label: 'Dark brown or black spots on leaves' },
      { id: 'scorch', label: 'Leaves and vines look scorched and die back' },
      { id: 'mosaic', label: 'Yellow and green mosaic on leaves' },
      { id: 'distorted', label: 'Leaves twisted or narrow' },
    ],
  },
  {
    id: 'rice',
    name: 'Rice',
    symptoms: [
      { id: 'diamond-lesions', label: 'Diamond-shaped spots with grey centres' },
      { id: 'neck-rot', label: 'Panicle neck turns black and breaks' },
      { id: 'tip-yellow', label: 'Leaves yellowing from the tip along the edges' },
      { id: 'wavy-edges', label: 'Lesions with wavy edges that turn white or grey' },
    ],
  },
  {
    id: 'cocoa',
    name: 'Cocoa',
    symptoms: [
      { id: 'pod-spots', label: 'Brown or black spots spreading on pods' },
      { id: 'white-mould', label: 'White mould on rotting pods' },
      { id: 'pod-rot', label: 'Whole pods turning black' },
    ],
  },
  {
    id: 'plantain',
    name: 'Plantain / Banana',
    symptoms: [
      { id: 'streaks', label: 'Thin brown streaks on leaves' },
      { id: 'black-spots', label: 'Black spots with grey centres' },
      { id: 'early-death', label: 'Leaves dying early, small bunches' },
    ],
  },
];

export const diseases: Disease[] = [
  // ── Cassava ──
  {
    id: 'cmd',
    crop: 'cassava',
    name: 'Cassava mosaic disease',
    kind: 'virus',
    cause: 'A virus spread by whiteflies and by planting infected stem cuttings.',
    symptoms: ['mosaic', 'distorted', 'stunted'],
    severity: 'high',
    treatment: [
      'There is no cure. Uproot infected plants early and burn or bury them away from the farm.',
      'Control whiteflies on the remaining plants, for example with neem extract.',
      'Replant gaps with cuttings from healthy plants or a resistant variety (such as TME 419).',
    ],
    prevention: ['Plant only clean stem cuttings from healthy fields.', 'Use resistant improved varieties.', 'Check the farm every week in the first 3 months.'],
    plan: [
      { day: 0, task: 'Walk the farm and mark every plant with mosaic leaves' },
      { day: 1, task: 'Uproot and destroy the marked plants' },
      { day: 3, task: 'Spray neem extract to reduce whiteflies' },
      { day: 7, task: 'Re-check for new infected plants' },
      { day: 14, task: 'Replant gaps with clean or resistant cuttings' },
    ],
  },
  {
    id: 'cbb',
    crop: 'cassava',
    name: 'Cassava bacterial blight',
    kind: 'disease',
    cause: 'Bacteria spread by rain splash, tools and infected cuttings.',
    symptoms: ['angular-spots', 'wilt', 'gum'],
    severity: 'high',
    treatment: [
      'Cut off and destroy infected stems and leaves.',
      'Disinfect cutlasses after each infected plant (bleach solution or fire).',
      'Do not use stems from this field for planting.',
    ],
    prevention: ['Use clean cuttings.', 'Rotate with a cereal or legume.', 'Avoid working in the field when plants are wet.'],
    plan: [
      { day: 0, task: 'Remove and burn infected stems' },
      { day: 0, task: 'Disinfect tools after use' },
      { day: 7, task: 'Inspect for new angular leaf spots' },
      { day: 21, task: 'Inspect again and remove any new infection' },
    ],
  },
  {
    id: 'cgm',
    crop: 'cassava',
    name: 'Cassava green mite',
    kind: 'pest',
    cause: 'Tiny mites that suck sap from young leaves, worse in the dry season.',
    symptoms: ['speckles', 'candlestick', 'stunted'],
    severity: 'moderate',
    treatment: ['Remove and destroy heavily infested shoot tips.', 'Spray neem extract under the leaves.', 'Plants usually recover when the rains return.'],
    prevention: ['Plant early in the rainy season.', 'Use tolerant varieties.', 'Keep the farm weeded.'],
    plan: [
      { day: 0, task: 'Cut off badly infested shoot tips' },
      { day: 2, task: 'Spray neem extract under leaves' },
      { day: 9, task: 'Repeat neem spray' },
      { day: 16, task: 'Check new leaves for speckles' },
    ],
  },
  // ── Maize ──
  {
    id: 'faw',
    crop: 'maize',
    name: 'Fall armyworm',
    kind: 'pest',
    cause: 'Caterpillars of a moth that feed inside the maize funnel and cob.',
    symptoms: ['ragged-holes', 'frass', 'caterpillar'],
    severity: 'high',
    treatment: [
      'Handpick and crush caterpillars in small farms.',
      'Spray an approved insecticide (such as emamectin benzoate) or neem extract directly into the funnel, early morning or evening.',
      'Repeat after 7 days if fresh damage appears.',
    ],
    prevention: ['Plant early and at the same time as neighbours.', 'Scout twice a week for the first 6 weeks.', 'Intercrop with legumes.'],
    plan: [
      { day: 0, task: 'Scout 20 plants and count damaged funnels' },
      { day: 0, task: 'Handpick caterpillars' },
      { day: 1, task: 'Spray into the funnels (early morning)' },
      { day: 8, task: 'Scout again; respray only if fresh damage' },
      { day: 15, task: 'Final scouting' },
    ],
  },
  {
    id: 'msv',
    crop: 'maize',
    name: 'Maize streak virus',
    kind: 'virus',
    cause: 'A virus spread by leafhoppers.',
    symptoms: ['streaks', 'stunted'],
    severity: 'high',
    treatment: ['No cure. Remove and destroy badly infected young plants.', 'Control leafhoppers and grassy weeds around the farm.'],
    prevention: ['Plant streak-resistant varieties.', 'Avoid planting late next to older maize.', 'Keep field edges weeded.'],
    plan: [
      { day: 0, task: 'Remove stunted, streaked plants' },
      { day: 2, task: 'Clear grassy weeds around the farm' },
      { day: 10, task: 'Check for new streak symptoms' },
    ],
  },
  {
    id: 'nclb',
    crop: 'maize',
    name: 'Northern leaf blight',
    kind: 'disease',
    cause: 'A fungus favoured by warm, humid weather.',
    symptoms: ['cigar-lesions', 'lower-leaves-dead'],
    severity: 'moderate',
    treatment: ['Spray a fungicide such as mancozeb when lesions first appear.', 'Repeat after 10–14 days in wet weather.'],
    prevention: ['Rotate maize with legumes.', 'Plough in or remove crop residue.', 'Use resistant hybrids.'],
    plan: [
      { day: 0, task: 'Spray fungicide on affected plants' },
      { day: 12, task: 'Second fungicide spray if rain continues' },
      { day: 20, task: 'Check upper leaves for new lesions' },
    ],
  },
  // ── Tomato ──
  {
    id: 'early-blight',
    crop: 'tomato',
    name: 'Early blight',
    kind: 'disease',
    cause: 'A fungus (Alternaria) that starts on older leaves.',
    symptoms: ['target-spots', 'older-leaves-first'],
    severity: 'moderate',
    treatment: ['Remove infected lower leaves.', 'Spray mancozeb or a copper fungicide every 7–10 days.', 'Mulch to stop soil splashing onto leaves.'],
    prevention: ['Rotate away from tomato, pepper and garden egg for 2 years.', 'Stake plants for airflow.', 'Water the soil, not the leaves.'],
    plan: [
      { day: 0, task: 'Remove infected lower leaves' },
      { day: 1, task: 'Spray fungicide' },
      { day: 2, task: 'Mulch around plants' },
      { day: 8, task: 'Second fungicide spray' },
      { day: 15, task: 'Third spray and inspection' },
    ],
  },
  {
    id: 'late-blight',
    crop: 'tomato',
    name: 'Late blight',
    kind: 'disease',
    cause: 'A water mould (Phytophthora) that spreads very fast in cool, wet weather.',
    symptoms: ['dark-patches', 'white-mould', 'fruit-rot'],
    severity: 'high',
    treatment: [
      'Act today: remove and destroy all infected plants and fruits.',
      'Protect healthy plants with a fungicide containing metalaxyl plus mancozeb, or copper.',
      'Repeat every 7 days while the weather is wet.',
    ],
    prevention: ['Avoid overhead watering.', 'Space and stake plants.', 'Plant in the dry season with irrigation where possible.'],
    plan: [
      { day: 0, task: 'Remove and destroy infected plants and fruits' },
      { day: 0, task: 'Spray healthy plants with fungicide' },
      { day: 7, task: 'Second spray' },
      { day: 14, task: 'Third spray and inspection' },
    ],
  },
  {
    id: 'tuta',
    crop: 'tomato',
    name: 'Tomato leaf miner (Tuta absoluta)',
    kind: 'pest',
    cause: 'A small moth whose larvae tunnel through leaves, stems and fruits.',
    symptoms: ['leaf-mines', 'fruit-holes'],
    severity: 'high',
    treatment: [
      'Remove and destroy mined leaves and holed fruits (bag them, do not leave them on the farm).',
      'Set pheromone or water traps to catch the moths.',
      'Use an insecticide recommended by your extension officer, rotating products.',
    ],
    prevention: ['Use clean seedlings.', 'Keep traps up all season.', 'Clear old tomato plants after harvest.'],
    plan: [
      { day: 0, task: 'Remove mined leaves and damaged fruits' },
      { day: 1, task: 'Set up pheromone or water traps' },
      { day: 2, task: 'Spray recommended insecticide' },
      { day: 7, task: 'Check traps and count moths' },
      { day: 9, task: 'Second spray with a different product' },
    ],
  },
  {
    id: 'bacterial-wilt',
    crop: 'tomato',
    name: 'Bacterial wilt',
    kind: 'disease',
    cause: 'Soil bacteria that block the water vessels of the plant.',
    symptoms: ['sudden-wilt', 'brown-stem'],
    severity: 'high',
    treatment: [
      'No cure. Uproot wilted plants with the soil around the roots and destroy them.',
      'Test: put a cut stem in clear water. Milky threads flowing out confirm it.',
      'Do not plant tomato, pepper, garden egg or Irish potato there for 3 years.',
    ],
    prevention: ['Rotate with cereals.', 'Improve drainage.', 'Use grafted or tolerant varieties.'],
    plan: [
      { day: 0, task: 'Do the stem-in-water test' },
      { day: 0, task: 'Uproot and destroy wilted plants' },
      { day: 3, task: 'Check neighbouring plants for wilting' },
      { day: 30, task: 'Plan rotation: no tomato family crops on this bed' },
    ],
  },
  // ── Yam ──
  {
    id: 'yam-anthracnose',
    crop: 'yam',
    name: 'Yam anthracnose (leaf scorch)',
    kind: 'disease',
    cause: 'A fungus (Colletotrichum) spread by rain splash.',
    symptoms: ['black-spots', 'scorch'],
    severity: 'high',
    treatment: ['Spray mancozeb at the first spots and every 2 weeks in the rains.', 'Remove and burn badly scorched vines.'],
    prevention: ['Plant clean setts treated with fungicide.', 'Use tolerant varieties.', 'Stake vines for airflow.'],
    plan: [
      { day: 0, task: 'Remove scorched vines' },
      { day: 1, task: 'Spray fungicide' },
      { day: 14, task: 'Second spray' },
      { day: 28, task: 'Third spray and inspection' },
    ],
  },
  {
    id: 'yam-mosaic',
    crop: 'yam',
    name: 'Yam mosaic virus',
    kind: 'virus',
    cause: 'A virus spread by aphids and infected setts.',
    symptoms: ['mosaic', 'distorted'],
    severity: 'moderate',
    treatment: ['No cure. Mark infected plants and do not use their tubers as seed yam.', 'Remove badly affected plants.'],
    prevention: ['Use certified, clean seed yam.', 'Control aphids.'],
    plan: [
      { day: 0, task: 'Mark infected plants' },
      { day: 1, task: 'Remove badly affected plants' },
      { day: 120, task: 'At harvest: keep marked tubers out of your seed yam' },
    ],
  },
  // ── Rice ──
  {
    id: 'blast',
    crop: 'rice',
    name: 'Rice blast',
    kind: 'disease',
    cause: 'A fungus favoured by too much nitrogen and humid nights.',
    symptoms: ['diamond-lesions', 'neck-rot'],
    severity: 'high',
    treatment: ['Spray a blast fungicide (such as tricyclazole) at first symptoms and at booting.', 'Stop extra urea until the disease is controlled.'],
    prevention: ['Use resistant varieties.', 'Split nitrogen into smaller doses.', 'Keep fields flooded where possible.'],
    plan: [
      { day: 0, task: 'Spray fungicide' },
      { day: 0, task: 'Pause urea top-dressing' },
      { day: 10, task: 'Second spray at booting' },
      { day: 20, task: 'Inspect panicle necks' },
    ],
  },
  {
    id: 'blb',
    crop: 'rice',
    name: 'Bacterial leaf blight',
    kind: 'disease',
    cause: 'Bacteria spread by water, wind and infected seed.',
    symptoms: ['tip-yellow', 'wavy-edges'],
    severity: 'moderate',
    treatment: ['Drain the field for a few days.', 'Avoid extra nitrogen.', 'Remove weeds and infected stubble.'],
    prevention: ['Use clean, certified seed.', 'Balanced fertiliser with potassium.', 'Resistant varieties.'],
    plan: [
      { day: 0, task: 'Drain the field' },
      { day: 2, task: 'Clear weeds on bunds' },
      { day: 7, task: 'Re-flood and inspect' },
    ],
  },
  // ── Cocoa ──
  {
    id: 'black-pod',
    crop: 'cocoa',
    name: 'Black pod disease',
    kind: 'disease',
    cause: 'A water mould (Phytophthora) that thrives in the rainy season.',
    symptoms: ['pod-spots', 'white-mould', 'pod-rot'],
    severity: 'high',
    treatment: [
      'Remove all black pods every week and bury them away from the trees.',
      'Spray a copper fungicide on pods every 3–4 weeks in the rains.',
      'Prune to open the canopy.',
    ],
    prevention: ['Weekly sanitation harvest.', 'Shade management and pruning.', 'Start spraying at the beginning of the rains.'],
    plan: [
      { day: 0, task: 'Remove and bury all infected pods' },
      { day: 1, task: 'Spray copper fungicide on pods' },
      { day: 7, task: 'Weekly pod sanitation' },
      { day: 14, task: 'Weekly pod sanitation' },
      { day: 25, task: 'Second fungicide spray' },
    ],
  },
  // ── Plantain ──
  {
    id: 'sigatoka',
    crop: 'plantain',
    name: 'Black Sigatoka',
    kind: 'disease',
    cause: 'A fungus that spreads in humid weather and destroys leaves.',
    symptoms: ['streaks', 'black-spots', 'early-death'],
    severity: 'high',
    treatment: ['Cut off and remove badly spotted leaves (deleafing).', 'Spray a recommended fungicide on young leaves in heavy infection.'],
    prevention: ['Good spacing and drainage.', 'Remove old leaves monthly.', 'Use tolerant hybrids.'],
    plan: [
      { day: 0, task: 'Deleaf badly spotted leaves' },
      { day: 2, task: 'Clear leaves from the farm' },
      { day: 30, task: 'Monthly deleafing' },
    ],
  },
];

export function getCrop(id: CropId) {
  return crops.find((c) => c.id === id)!;
}

export function getDisease(id: string) {
  const d = diseases.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown disease: ${id}`);
  return d;
}

/** Rank the crop's diseases by how many of the ticked symptoms they explain. */
export function matchDiseases(crop: CropId, symptoms: string[]) {
  const ticked = new Set(symptoms);
  return diseases
    .filter((d) => d.crop === crop)
    .map((d) => {
      const hits = d.symptoms.filter((s) => ticked.has(s)).length;
      const confidence = hits === 0 ? 0 : hits / d.symptoms.length;
      return { disease: d, hits, confidence };
    })
    .filter((m) => m.hits > 0)
    .sort((a, b) => b.confidence - a.confidence || b.hits - a.hits);
}
