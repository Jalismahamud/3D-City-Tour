import type { CameraRig, CityId, CityTour, LandmarkStop } from '../types/tour';
const hero_dhaka = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/district_dhaka_1798105016728.jpg';
const hero_chattogram = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_chattogram_1798107470352.jpg';
const hero_sylhet = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_sylhet_1798107470557.jpg';
const hero_rajshahi = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_rajshahi_1798107470699.jpg';
const hero_khulna = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_khulna_1798107471888.jpg';
const hero_barishal = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_barishal_1798107469006.jpg';
const hero_rangpur = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_rangpur_1798107472781.jpg';
const hero_mymensingh = 'https://cdn.jsdelivr.net/gh/Jalismahamud/3D-City-Tour@main/src/assets/images/division_mymensingh_1798107473211.jpg';

interface StopSeed {
  id: string;
  district: string;
  title: string;
  category: string;
  searchQuery: string;
  summary: string;
  highlights?: string[];
  bestTimeNote?: string;
  camera?: Partial<CameraRig>;
  previewAnchor?: { x: number; y: number };
}

const ANCHOR_SLOTS: Array<{ x: number; y: number }> = [
  { x: 49, y: 38 },
  { x: 20, y: 32 },
  { x: 76, y: 32 },
  { x: 32, y: 45 },
  { x: 66, y: 45 },
  { x: 39, y: 27 },
  { x: 61, y: 27 },
];

function buildStops(seeds: StopSeed[]): LandmarkStop[] {
  return seeds.map((seed, index) => {
    const slot = ANCHOR_SLOTS[index % ANCHOR_SLOTS.length];
    return {
      id: seed.id,
      district: seed.district,
      title: seed.title,
      searchQuery: seed.searchQuery,
      chapterLabel: `${seed.district} · ${seed.category}`,
      summary: seed.summary,
      highlights: seed.highlights ?? [
        `Switch to Aerial preset to map ${seed.title} within the surrounding ${seed.district} landscape`,
        `Orbit gently to study the primary silhouette, water edges, and civic approaches`,
        `Use Close-Up preset or manual Tilt slider to frame architectural and natural detail`,
      ],
      bestTimeNote:
        seed.bestTimeNote ?? 'Late afternoon golden light reveals crisp depth and balanced reflections.',
      camera: {
        altitude: seed.camera?.altitude ?? 78,
        tilt: seed.camera?.tilt ?? 64,
        heading: seed.camera?.heading ?? ((index * 53 + 22) % 360),
        range: seed.camera?.range ?? 680,
        durationMillis: seed.camera?.durationMillis ?? 2400,
        orbitDurationMillis: seed.camera?.orbitDurationMillis ?? 31000,
      },
      previewAnchor: seed.previewAnchor ?? slot,
      stopNumber: index + 1,
    };
  });
}

/**
 * Complete Bangladesh 3D tour collection:
 * - All 8 administrative divisions
 * - All 64 official districts (Zilas)
 * - Curated iconic landmarks resolved lazily ON DEMAND per clicked stop
 *   via Google Maps Platform Places API (New) and cached for the session.
 */
export const CITY_TOURS: CityTour[] = [
  // ---------------------------------------------------------------------------
  // 1. DHAKA DIVISION — 13 districts
  // ---------------------------------------------------------------------------
  {
    id: 'dhaka',
    name: 'Dhaka',
    country: 'Bangladesh',
    regionLabel: 'Dhaka Division',
    tagline:
      'Modernist concrete geometry, Mughal riverfront citadels, ancient archaeological towns, and lush haors across all 13 Dhaka Division districts.',
    heroImage: hero_dhaka,
    stops: buildStops([
      {
        id: 'dhaka-parliament',
        district: 'Dhaka',
        title: 'Jatiya Sangsad Bhaban',
        category: 'Parliament',
        searchQuery: 'Jatiya Sangsad Bhaban National Parliament House Dhaka Bangladesh',
        summary:
          'Sweep across the calm crescent lake to study Louis Kahn’s monumental geometric concrete assembly rising from water and green lawns.',
        highlights: [
          'Align the southern ceremonial plaza along the central axis to reveal the reflecting pool symmetry',
          'Observe the sculptural circular, triangular, and rectangular light cutouts carved through concrete walls',
          'Orbit gently to trace the artificial lake wrapping the entire legislative complex',
        ],
        bestTimeNote: 'Late golden hour illuminates the pale concrete facades against mirror-calm water.',
        camera: { altitude: 96, tilt: 68, heading: 12, range: 820, durationMillis: 2600, orbitDurationMillis: 34000 },
        previewAnchor: { x: 49, y: 38 },
      },
      {
        id: 'dhaka-lalbagh',
        district: 'Dhaka',
        title: 'Lalbagh Fort',
        category: 'Mughal Fort',
        searchQuery: 'Lalbagh Fort Old Dhaka Bangladesh',
        summary:
          'Descend over the seventeenth-century brick walls of Old Dhaka to trace the terraced gardens, pavilion, and mausoleum.',
        highlights: [
          'Switch to Aerial preset to read the rectangular courtyard symmetry and central fountain axes',
          'Follow the red-brick ramparts and towering corner bastion framing the southern gate',
          'Close-Up preset highlights the dome proportions of Bibi Pari’s tomb and mosque silhouette',
        ],
        bestTimeNote: 'Soft morning light brings warm brick tones and crisp shadows across the garden paths.',
        camera: { altitude: 58, tilt: 63, heading: 315, range: 540, durationMillis: 2300, orbitDurationMillis: 30000 },
        previewAnchor: { x: 18, y: 32 },
      },
      {
        id: 'dhaka-ahsan-manzil',
        district: 'Dhaka',
        title: 'Ahsan Manzil',
        category: 'River Palace',
        searchQuery: 'Ahsan Manzil Museum Kumartoli Dhaka Bangladesh',
        summary:
          'Glide in from the Buriganga Riverfront to frame the iconic pink neoclassical palace, octagonal dome, and grand front staircase.',
        bestTimeNote: 'Afternoon sun from the southwest enriches the signature rose-pink facade.',
        camera: { altitude: 46, tilt: 66, heading: 22, range: 460, durationMillis: 2300, orbitDurationMillis: 29000 },
        previewAnchor: { x: 76, y: 31 },
      },
      {
        id: 'dhaka-shaheed-minar',
        district: 'Dhaka',
        title: 'Central Shaheed Minar',
        category: 'Monument',
        searchQuery: 'Central Shaheed Minar Dhaka Bangladesh',
        summary:
          'Approach the open memorial plaza framed by mature rain trees to inspect the austere white columns and crimson sun disc.',
        bestTimeNote: 'Early sunrise creates clean serene contrast behind the open sculptural columns.',
        camera: { altitude: 38, tilt: 65, heading: 184, range: 360, durationMillis: 2100, orbitDurationMillis: 26000 },
        previewAnchor: { x: 29, y: 46 },
      },
      {
        id: 'dhaka-curzon-hall',
        district: 'Dhaka',
        title: 'Curzon Hall',
        category: 'Heritage Hall',
        searchQuery: 'Curzon Hall University of Dhaka Bangladesh',
        summary:
          'Sweep above the leafy University of Dhaka campus to view the red-brick fusion of Mughal arches and European domes.',
        camera: { altitude: 48, tilt: 64, heading: 148, range: 440, durationMillis: 2200, orbitDurationMillis: 28000 },
        previewAnchor: { x: 67, y: 46 },
      },
      {
        id: 'dhaka-smriti-soudha',
        district: 'Dhaka',
        title: "National Martyrs' Memorial",
        category: 'Memorial',
        searchQuery: 'National Martyrs Memorial Jatiya Smriti Soudha Savar Bangladesh',
        summary:
          'Glide across landscaped lawns and still reflection ponds toward the seven soaring triangular concrete planes in Savar.',
        camera: { altitude: 84, tilt: 67, heading: 196, range: 680, durationMillis: 2500, orbitDurationMillis: 32000 },
        previewAnchor: { x: 38, y: 27 },
      },
      {
        id: 'dhaka-panam-city',
        district: 'Narayanganj',
        title: 'Panam City',
        category: 'Old Town',
        searchQuery: 'Panam Nagar Panam City Sonargaon Narayanganj Bangladesh',
        summary:
          'Follow the single quiet historic avenue lined with weathered century-old merchant mansions framed by canals and palms.',
        camera: { altitude: 62, tilt: 60, heading: 42, range: 620, durationMillis: 2400, orbitDurationMillis: 31000 },
        previewAnchor: { x: 61, y: 28 },
      },
      {
        id: 'dhaka-bhawal-park',
        district: 'Gazipur',
        title: 'Bhawal National Park',
        category: 'Sal Forest',
        searchQuery: 'Bhawal National Park Gazipur Bangladesh',
        summary:
          'Soar over rolling red-earth sal forest canopies interwoven with quiet woodland ponds just north of the capital.',
        camera: { altitude: 135, tilt: 60, heading: 40, range: 1200 },
      },
      {
        id: 'dhaka-wari-bateshwar',
        district: 'Narsingdi',
        title: 'Wari-Bateshwar Archaeological Site',
        category: 'Ancient Site',
        searchQuery: 'Wari Bateshwar Archaeological Site Belabo Narsingdi Bangladesh',
        summary:
          'Survey the ancient fortified river-port settlement uncovering more than two millennia of early Bengal trade heritage.',
        camera: { altitude: 95, tilt: 61, heading: 120, range: 860 },
      },
      {
        id: 'dhaka-201-dome',
        district: 'Tangail',
        title: '201 Dome Mosque',
        category: 'Grand Mosque',
        searchQuery: '201 Dome Mosque South Pathalia Gopalpur Tangail Bangladesh',
        summary:
          'Approach the towering multi-domed modern mosque landmark rising prominently over tranquil rural plains along the Jhenai River.',
        camera: { altitude: 74, tilt: 65, heading: 210, range: 580 },
      },
      {
        id: 'dhaka-nikli-haor',
        district: 'Kishoreganj',
        title: 'Nikli Haor',
        category: 'Wetlands',
        searchQuery: 'Nikli Haor Kishoreganj Bangladesh',
        summary:
          'Sweep across endless shimmering seasonal wetlands dotted with raised island villages and sweeping straight embankment roads.',
        camera: { altitude: 145, tilt: 64, heading: 285, range: 1450 },
      },
      {
        id: 'dhaka-baliati-palace',
        district: 'Manikganj',
        title: 'Baliati Zamindar Bari',
        category: 'Heritage Palace',
        searchQuery: 'Baliati Palace Zamindar Bari Saturia Manikganj Bangladesh',
        summary:
          'Trace the monumental neoclassical white colonnades and quiet symmetrical courtyards built by nineteenth-century merchants.',
        camera: { altitude: 58, tilt: 63, heading: 16, range: 480 },
      },
      {
        id: 'dhaka-idrakpur-fort',
        district: 'Munshiganj',
        title: 'Idrakpur Fort',
        category: 'River Fort',
        searchQuery: 'Idrakpur Fort Munshiganj Bangladesh',
        summary:
          'Descend above the historic circular brick bastion built by Mughal forces to guard the strategic river confluences south of Dhaka.',
        camera: { altitude: 52, tilt: 64, heading: 300, range: 420 },
      },
      {
        id: 'dhaka-jasimuddin-house',
        district: 'Faridpur',
        title: 'Jasimuddin Heritage House',
        category: 'Cultural Site',
        searchQuery: 'Palli Kabi Jasimuddin House Ambikapur Faridpur Bangladesh',
        summary:
          'Glide beside the tranquil riverfront courtyard celebrating Bengal’s famed pastoral poet amid lush rural shade trees.',
        camera: { altitude: 54, tilt: 63, heading: 75, range: 460 },
      },
      {
        id: 'dhaka-tungipara',
        district: 'Gopalganj',
        title: 'Tungipara Memorial Complex',
        category: 'Memorial',
        searchQuery: 'Tungipara Mausoleum Memorial Complex Gopalganj Bangladesh',
        summary:
          'Frame the serene white-domed memorial architecture set amidst manicured riverfront gardens along the Madhumati bank.',
        camera: { altitude: 68, tilt: 64, heading: 145, range: 540 },
      },
      {
        id: 'dhaka-shakuni-lake',
        district: 'Madaripur',
        title: 'Shakuni Lake',
        category: 'Civic Lake',
        searchQuery: 'Shakuni Lake Madaripur Bangladesh',
        summary:
          'Orbit gently above the peaceful broad town lake bordered by shaded walking promenades and historic civic pavilions.',
        camera: { altitude: 92, tilt: 59, heading: 230, range: 780 },
      },
      {
        id: 'dhaka-goalanda-ghat',
        district: 'Rajbari',
        title: 'Goalanda Ghat',
        category: 'River Confluence',
        searchQuery: 'Goalanda Ghat Daulatdia Padma River Rajbari Bangladesh',
        summary:
          'Survey the dramatic expansive waters where the mighty Padma and Jamuna converge along historic ferry crossings.',
        camera: { altitude: 165, tilt: 64, heading: 112, range: 1600 },
      },
      {
        id: 'dhaka-dhanuka-mansa',
        district: 'Shariatpur',
        title: 'Dhanuka Mansa Bari',
        category: 'Historic Temple',
        searchQuery: 'Dhanuka Mansa Bari Temple Shariatpur Bangladesh',
        summary:
          'Descend beside the centuries-old rural temple complex nestled calmly among green groves and reflecting ponds.',
        camera: { altitude: 50, tilt: 63, heading: 35, range: 420 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 2. CHATTOGRAM DIVISION — 11 districts
  // ---------------------------------------------------------------------------
  {
    id: 'chattogram',
    name: 'Chattogram',
    country: 'Bangladesh',
    regionLabel: 'Chattogram Division',
    tagline:
      'Sweeping Bay of Bengal coastlines, coral islands, mist-draped Hill Tracts, and ancient Mainamati ruins across all 11 districts.',
    heroImage: hero_chattogram,
    stops: buildStops([
      {
        id: 'ctg-coxs-bazar',
        district: "Cox's Bazar",
        title: "Cox's Bazar Sea Beach",
        category: 'Coast',
        searchQuery: "Cox's Bazar Sea Beach Bangladesh",
        summary:
          'Soar along the sweeping uninterrupted arc where golden sand dunes and rolling Bay of Bengal surf meet forested coastal ridges.',
        camera: { altitude: 140, tilt: 66, heading: 158, range: 1450, durationMillis: 2700, orbitDurationMillis: 36000 },
        previewAnchor: { x: 54, y: 40 },
      },
      {
        id: 'ctg-saint-martin',
        district: "Cox's Bazar",
        title: "Saint Martin's Island",
        category: 'Coral Island',
        searchQuery: "Saint Martin's Island Teknaf Cox's Bazar Bangladesh",
        summary:
          'Orbit above Bangladesh’s serene coral island framed by turquoise shallows, swaying coconut groves, and distant ocean horizons.',
        camera: { altitude: 190, tilt: 58, heading: 215, range: 2200, durationMillis: 2900, orbitDurationMillis: 38000 },
        previewAnchor: { x: 78, y: 31 },
      },
      {
        id: 'ctg-nilgiri',
        district: 'Bandarban',
        title: 'Nilgiri Hills',
        category: 'Highlands',
        searchQuery: 'Nilgiri Hill Resort Thanchi Bandarban Bangladesh',
        summary:
          'Climb above undulating mist-draped mountain ridges overlooking deep river valleys in the heart of the Bandarban hills.',
        camera: { altitude: 220, tilt: 70, heading: 62, range: 1650, durationMillis: 2800, orbitDurationMillis: 36000 },
        previewAnchor: { x: 22, y: 30 },
      },
      {
        id: 'ctg-boga-lake',
        district: 'Bandarban',
        title: 'Boga Lake',
        category: 'Mountain Lake',
        searchQuery: 'Boga Lake Ruma Bandarban Bangladesh',
        summary:
          'Hover peacefully above the deep emerald crater-like hill lake ringed tightly by lush bamboo ridges in Ruma.',
        camera: { altitude: 180, tilt: 61, heading: 335, range: 1200 },
      },
      {
        id: 'ctg-kaptai',
        district: 'Rangamati',
        title: 'Kaptai Lake',
        category: 'Lake',
        searchQuery: 'Kaptai Lake Hanging Bridge Rangamati Bangladesh',
        summary:
          'Glide across the intricate archipelago of emerald hills rising out of calm blue-green reservoir waters in Rangamati.',
        camera: { altitude: 160, tilt: 64, heading: 288, range: 1700, durationMillis: 2600, orbitDurationMillis: 35000 },
        previewAnchor: { x: 34, y: 45 },
      },
      {
        id: 'ctg-foys-lake',
        district: 'Chattogram',
        title: "Foy's Lake",
        category: 'Lake Valley',
        searchQuery: "Foy's Lake Pahartali Chattogram Bangladesh",
        summary:
          'Follow the tranquil man-made valley lake tucked right beside wooded hills on the green edge of Chattogram city.',
        camera: { altitude: 110, tilt: 62, heading: 120, range: 980, durationMillis: 2400, orbitDurationMillis: 32000 },
        previewAnchor: { x: 65, y: 46 },
      },
      {
        id: 'ctg-patenga',
        district: 'Chattogram',
        title: 'Patenga Sea Beach',
        category: 'Estuary',
        searchQuery: 'Patenga Sea Beach Chattogram Bangladesh',
        summary:
          'Survey the dramatic estuarine meeting point where the Karnaphuli River flows out alongside sea embankments and passing vessels.',
        camera: { altitude: 115, tilt: 65, heading: 245, range: 1180, durationMillis: 2500, orbitDurationMillis: 32000 },
        previewAnchor: { x: 46, y: 27 },
      },
      {
        id: 'ctg-alutila',
        district: 'Khagrachhari',
        title: 'Alutila Cave & Viewpoint',
        category: 'Hill Ridge',
        searchQuery: 'Alutila Cave Khagrachhari Bangladesh',
        summary:
          'Sweep high above the forested ridge winding above Khagrachhari valley toward the famous natural hilltop cavern.',
        camera: { altitude: 185, tilt: 66, heading: 48, range: 1350 },
      },
      {
        id: 'ctg-shalban-vihara',
        district: 'Cumilla',
        title: 'Shalban Buddhist Vihara',
        category: 'Archaeology',
        searchQuery: 'Shalban Vihara Mainamati Cumilla Bangladesh',
        summary:
          'Circle above the ancient red-brick monastic ruins of Mainamati nestled peacefully beside green rolling hillocks.',
        camera: { altitude: 82, tilt: 60, heading: 170, range: 690 },
      },
      {
        id: 'ctg-muhuri-project',
        district: 'Feni',
        title: 'Muhuri Project',
        category: 'Estuary & Dam',
        searchQuery: 'Muhuri Project Sonagazi Feni Bangladesh',
        summary:
          'Trace the expansive regulator embankment and breezy coastal grasslands looking out over open tidal river channels.',
        camera: { altitude: 120, tilt: 64, heading: 205, range: 1250 },
      },
      {
        id: 'ctg-nijhum-dwip',
        district: 'Noakhali',
        title: 'Nijhum Dwip',
        category: 'Island Forest',
        searchQuery: 'Nijhum Dwip Hatiya Noakhali Bangladesh',
        summary:
          'Soar across the serene tidal island forests and golden mudflats tucked into the wide Meghna estuary.',
        camera: { altitude: 180, tilt: 60, heading: 95, range: 1950 },
      },
      {
        id: 'ctg-dalal-bazar',
        district: 'Lakshmipur',
        title: 'Dalal Bazar Zamindar Bari',
        category: 'Heritage Manor',
        searchQuery: 'Dalal Bazar Zamindar Bari Lakshmipur Bangladesh',
        summary:
          'Descend beside the historic brick ruins and serene pond compound reflecting centuries of coastal trade history.',
        camera: { altitude: 58, tilt: 62, heading: 22, range: 460 },
      },
      {
        id: 'ctg-boro-station',
        district: 'Chandpur',
        title: 'Boro Station Molhead',
        category: 'Three Rivers',
        searchQuery: 'Boro Station Molhead Chandpur Bangladesh',
        summary:
          'Survey the dramatic wide horizon where the Padma, Meghna, and Dakatia rivers converge around Chandpur’s waterfront tip.',
        camera: { altitude: 128, tilt: 65, heading: 270, range: 1280 },
      },
      {
        id: 'ctg-arifail-mosque',
        district: 'Brahmanbaria',
        title: 'Arifail Mosque',
        category: 'Mughal Mosque',
        searchQuery: 'Arifail Mosque Sarail Brahmanbaria Bangladesh',
        summary:
          'Approach the serene seventeenth-century three-domed brick mosque standing quietly beside wide rural fields and water tanks.',
        camera: { altitude: 48, tilt: 64, heading: 140, range: 400 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 3. SYLHET DIVISION — 4 districts
  // ---------------------------------------------------------------------------
  {
    id: 'sylhet',
    name: 'Sylhet',
    country: 'Bangladesh',
    regionLabel: 'Sylhet Division',
    tagline:
      'Emerald terraced tea hills, freshwater swamp forests, vast Tanguar wetlands, and crystal foothill rivers across all 4 districts.',
    heroImage: hero_sylhet,
    stops: buildStops([
      {
        id: 'syl-ratargul',
        district: 'Sylhet',
        title: 'Ratargul Swamp Forest',
        category: 'Swamp Forest',
        searchQuery: 'Ratargul Swamp Forest Gowainghat Sylhet Bangladesh',
        summary:
          'Drift above the serene freshwater swamp forest where submerged tree canopies weave around quiet winding boat channels.',
        camera: { altitude: 120, tilt: 60, heading: 40, range: 1150, durationMillis: 2500, orbitDurationMillis: 33000 },
        previewAnchor: { x: 30, y: 31 },
      },
      {
        id: 'syl-jaflong',
        district: 'Sylhet',
        title: 'Jaflong',
        category: 'Foothills',
        searchQuery: 'Jaflong Zero Point Gowainghat Sylhet Bangladesh',
        summary:
          'Sweep across the boulder-strewn Piyain River flats toward the dramatic green escarpment of the Khasi hills rising northward.',
        camera: { altitude: 135, tilt: 69, heading: 8, range: 1380, durationMillis: 2600, orbitDurationMillis: 34000 },
        previewAnchor: { x: 56, y: 27 },
      },
      {
        id: 'syl-lalakhal',
        district: 'Sylhet',
        title: 'Lalakhal',
        category: 'River Gorge',
        searchQuery: 'Lalakhal Shari River Jaintiapur Sylhet Bangladesh',
        summary:
          'Follow the curving emerald-jade bends of the Shari River winding gracefully past forested tea gardens and northern hills.',
        camera: { altitude: 118, tilt: 64, heading: 315, range: 1120, durationMillis: 2500, orbitDurationMillis: 32000 },
        previewAnchor: { x: 76, y: 39 },
      },
      {
        id: 'syl-shah-jalal',
        district: 'Sylhet',
        title: 'Hazrat Shah Jalal Dargah',
        category: 'Shrine',
        searchQuery: 'Hazrat Shah Jalal Dargah Sharif Sylhet Bangladesh',
        summary:
          'Descend gently above the historic hilltop mosque complex, peaceful stone courtyards, and sacred water pond in central Sylhet.',
        camera: { altitude: 58, tilt: 63, heading: 200, range: 480, durationMillis: 2200, orbitDurationMillis: 29000 },
        previewAnchor: { x: 52, y: 44 },
      },
      {
        id: 'syl-sreemangal',
        district: 'Moulvibazar',
        title: 'Sreemangal Tea Gardens',
        category: 'Tea Hills',
        searchQuery: 'Sreemangal Tea Garden Lawachara Moulvibazar Bangladesh',
        summary:
          'Sail over sculpted rolling waves of meticulously terraced green tea estates stretching toward dense rainforest reserves.',
        camera: { altitude: 130, tilt: 63, heading: 164, range: 1280, durationMillis: 2500, orbitDurationMillis: 34000 },
        previewAnchor: { x: 24, y: 45 },
      },
      {
        id: 'syl-tanguar-haor',
        district: 'Sunamganj',
        title: 'Tanguar Haor',
        category: 'Wetland Reserve',
        searchQuery: 'Tanguar Haor Watch Tower Tahirpur Sunamganj Bangladesh',
        summary:
          'Glide across crystal-clear wetland channels mirrored beneath the soaring northern mountain wall of Meghalaya.',
        camera: { altitude: 160, tilt: 66, heading: 12, range: 1650 },
      },
      {
        id: 'syl-satchari',
        district: 'Habiganj',
        title: 'Satchari National Park',
        category: 'Rainforest',
        searchQuery: 'Satchari National Park Chunarughat Habiganj Bangladesh',
        summary:
          'Fly peacefully above dense subtropical canopy ridges laced with gentle forest streams and rolling green tea borders.',
        camera: { altitude: 132, tilt: 61, heading: 248, range: 1220 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 4. RAJSHAHI DIVISION — 8 districts
  // ---------------------------------------------------------------------------
  {
    id: 'rajshahi',
    name: 'Rajshahi',
    country: 'Bangladesh',
    regionLabel: 'Rajshahi Division',
    tagline:
      'UNESCO Pala terracotta monasteries, ancient Mahasthangarh ramparts, temple towns, and grand Padma bridges across all 8 districts.',
    heroImage: hero_rajshahi,
    stops: buildStops([
      {
        id: 'raj-paharpur',
        district: 'Naogaon',
        title: 'Somapura Mahavihara (Paharpur)',
        category: 'UNESCO Site',
        searchQuery: 'Somapura Mahavihara Paharpur Buddhist Vihara Naogaon Bangladesh',
        summary:
          'Rise above one of South Asia’s largest ancient Buddhist monastic quadrangles anchored by its stepped terracotta central stupa.',
        camera: { altitude: 92, tilt: 59, heading: 38, range: 760, durationMillis: 2600, orbitDurationMillis: 33000 },
        previewAnchor: { x: 48, y: 37 },
      },
      {
        id: 'raj-puthia',
        district: 'Rajshahi',
        title: 'Puthia Temple Complex',
        category: 'Temples',
        searchQuery: 'Puthia Rajbari Temple Complex Rajshahi Bangladesh',
        summary:
          'Survey the graceful ensemble of terracotta Hindu temples, reflecting tanks, and neoclassical palace wings.',
        camera: { altitude: 68, tilt: 63, heading: 145, range: 620, durationMillis: 2400, orbitDurationMillis: 30000 },
        previewAnchor: { x: 22, y: 31 },
      },
      {
        id: 'raj-mahasthangarh',
        district: 'Bogura',
        title: 'Mahasthangarh',
        category: 'Ancient Citadel',
        searchQuery: 'Mahasthangarh Citadel Bogura Bangladesh',
        summary:
          'Glide along the ancient fortified ramparts of Pundranagara overlooking the winding Karatoya River and archaeological mounds.',
        camera: { altitude: 110, tilt: 62, heading: 262, range: 980, durationMillis: 2500, orbitDurationMillis: 33000 },
        previewAnchor: { x: 74, y: 31 },
      },
      {
        id: 'raj-varendra',
        district: 'Rajshahi',
        title: 'Varendra Research Museum',
        category: 'Museum',
        searchQuery: 'Varendra Research Museum Rajshahi Bangladesh',
        summary:
          'Approach the oldest heritage museum in Bangladesh, displaying carved stone gateways and peaceful garden courtyards.',
        camera: { altitude: 44, tilt: 64, heading: 180, range: 380, durationMillis: 2100, orbitDurationMillis: 27000 },
        previewAnchor: { x: 32, y: 46 },
      },
      {
        id: 'raj-bagha',
        district: 'Rajshahi',
        title: 'Bagha Mosque',
        category: 'Sultanate',
        searchQuery: 'Bagha Mosque Shahi Masjid Rajshahi Bangladesh',
        summary:
          'Sweep softly beside the ten-domed sixteenth-century terracotta mosque reflected inside a tranquil broad historic water tank.',
        camera: { altitude: 50, tilt: 64, heading: 24, range: 430, durationMillis: 2200, orbitDurationMillis: 28000 },
        previewAnchor: { x: 68, y: 46 },
      },
      {
        id: 'raj-uttara-ganabhaban',
        district: 'Natore',
        title: 'Uttara Ganabhaban',
        category: 'Royal Estate',
        searchQuery: 'Uttara Ganabhaban Natore Rajbari Bangladesh',
        summary:
          'Orbit above the majestic moated palace compound wrapped in formal European gardens and towering century-old trees.',
        camera: { altitude: 72, tilt: 62, heading: 120, range: 640 },
      },
      {
        id: 'raj-choto-sona',
        district: 'Chapainawabganj',
        title: 'Choto Sona Mosque',
        category: 'Historic Mosque',
        searchQuery: 'Choto Sona Mosque Shibganj Chapainawabganj Bangladesh',
        summary:
          'Frame the carved stone and gilded-dome Sultanate gem tucked quietly amid lush mango groves near Gaur.',
        camera: { altitude: 48, tilt: 64, heading: 300, range: 390 },
      },
      {
        id: 'raj-hardinge-bridge',
        district: 'Pabna',
        title: 'Hardinge Bridge',
        category: 'Steel Bridge',
        searchQuery: 'Hardinge Bridge Paksey Ishwardi Pabna Bangladesh',
        summary:
          'Fly gracefully parallel to the iconic riveted steel rail spans crossing the vast seasonal breadth of the Padma River.',
        camera: { altitude: 118, tilt: 66, heading: 192, range: 1250 },
      },
      {
        id: 'raj-navaratna',
        district: 'Sirajganj',
        title: 'Hatikumrul Navaratna Temple',
        category: 'Terracotta',
        searchQuery: 'Hatikumrul Navaratna Temple Ullapara Sirajganj Bangladesh',
        summary:
          'Descend softly around the soaring three-storied brick temple rising cleanly across the quiet rural plains of Sirajganj.',
        camera: { altitude: 52, tilt: 64, heading: 55, range: 430 },
      },
      {
        id: 'raj-lockma-rajbari',
        district: 'Joypurhat',
        title: 'Lockma Rajbari',
        category: 'Heritage Ruins',
        searchQuery: 'Lockma Rajbari Panchbibi Joypurhat Bangladesh',
        summary:
          'Survey the quiet historic brick palace ruins standing peacefully along the lush northern green horizon of Joypurhat.',
        camera: { altitude: 56, tilt: 62, heading: 135, range: 480 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 5. KHULNA DIVISION — 10 districts
  // ---------------------------------------------------------------------------
  {
    id: 'khulna',
    name: 'Khulna',
    country: 'Bangladesh',
    regionLabel: 'Khulna Division',
    tagline:
      'Tidal emerald labyrinths of the Sundarbans, UNESCO Sultanate mosques, poetic estates, and historic shrines across all 10 districts.',
    heroImage: hero_khulna,
    stops: buildStops([
      {
        id: 'khu-sundarbans',
        district: 'Bagerhat',
        title: 'Sundarbans (Karamjal)',
        category: 'Mangrove',
        searchQuery: 'Karamjal Sundarbans Eco Tourism Center Mongla Bangladesh',
        summary:
          'Soar across the sweeping dark-emerald river bends entering the world’s largest tidal mangrove forest beside raised wooden trails.',
        camera: { altitude: 155, tilt: 62, heading: 192, range: 1550, durationMillis: 2700, orbitDurationMillis: 36000 },
        previewAnchor: { x: 50, y: 39 },
      },
      {
        id: 'khu-shat-gombuj',
        district: 'Bagerhat',
        title: 'Sixty Dome Mosque',
        category: 'UNESCO Site',
        searchQuery: 'Shat Gombuj Masjid Sixty Dome Mosque Bagerhat Bangladesh',
        summary:
          'Glide across the broad green lawn and calm reflecting dighi toward Khan Jahan Ali’s awe-inspiring multi-domed brick mosque.',
        camera: { altitude: 62, tilt: 62, heading: 112, range: 520, durationMillis: 2300, orbitDurationMillis: 29000 },
        previewAnchor: { x: 20, y: 32 },
      },
      {
        id: 'khu-kuthibari',
        district: 'Kushtia',
        title: 'Shilaidaha Rabindra Kuthibari',
        category: 'Heritage Estate',
        searchQuery: 'Shilaidaha Rabindra Kuthibari Kushtia Bangladesh',
        summary:
          'Approach the serene tiered terracotta-red manor surrounded by lush mango orchards where Rabindranath Tagore composed timeless works.',
        camera: { altitude: 50, tilt: 64, heading: 332, range: 420, durationMillis: 2200, orbitDurationMillis: 28000 },
        previewAnchor: { x: 76, y: 31 },
      },
      {
        id: 'khu-lalon-shrine',
        district: 'Kushtia',
        title: "Lalon Shah's Shrine",
        category: 'Cultural Site',
        searchQuery: 'Lalon Akhra Shrine Chheuriya Kushtia Bangladesh',
        summary:
          'Descend softly over the tranquil white-domed mausoleum and music courtyard beside the Kaliganga riverbank in Chheuriya.',
        camera: { altitude: 46, tilt: 64, heading: 45, range: 390, durationMillis: 2200, orbitDurationMillis: 27000 },
        previewAnchor: { x: 32, y: 46 },
      },
      {
        id: 'khu-mujibnagar',
        district: 'Meherpur',
        title: 'Mujibnagar Memorial Complex',
        category: 'Monument',
        searchQuery: 'Mujibnagar Memorial Complex Meherpur Bangladesh',
        summary:
          'Survey the twenty-three ascending triangular concrete pillars arranged in a sweeping historic arc surrounded by vast mango groves.',
        camera: { altitude: 72, tilt: 64, heading: 165, range: 590, durationMillis: 2300, orbitDurationMillis: 30000 },
        previewAnchor: { x: 68, y: 46 },
      },
      {
        id: 'khu-rupsha-bridge',
        district: 'Khulna',
        title: 'Rupsha Bridge',
        category: 'River Bridge',
        searchQuery: 'Khan Jahan Ali Bridge Rupsha Khulna Bangladesh',
        summary:
          'Track the sweeping parabolic river span arching dramatically above busy barge traffic on the Rupsha waterway.',
        camera: { altitude: 112, tilt: 66, heading: 225, range: 1180 },
      },
      {
        id: 'khu-satkhira-kalagachia',
        district: 'Satkhira',
        title: 'Kalagachia Eco Tourism (Sundarbans)',
        category: 'Mangrove Edge',
        searchQuery: 'Kalagachia Eco Tourism Center Munshiganj Shyamnagar Satkhira Bangladesh',
        summary:
          'Float quietly over western Sundarbans creek junctions where emerald mangrove walkways open onto shimmering river horizons.',
        camera: { altitude: 140, tilt: 62, heading: 110, range: 1320 },
      },
      {
        id: 'khu-sagardari',
        district: 'Jashore',
        title: 'Michael Madhusudan Sagardari House',
        category: 'Literary Heritage',
        searchQuery: 'Michael Madhusudan Dutt Bari Sagardari Keshabpur Jashore Bangladesh',
        summary:
          'Glide beside the peaceful riverside estate celebrating Bengal’s pioneering sonnet poet along the Kopotakkho River.',
        camera: { altitude: 52, tilt: 63, heading: 300, range: 440 },
      },
      {
        id: 'khu-barobazar',
        district: 'Jhenaidah',
        title: 'Barobazar Historic Mosques',
        category: 'Sultanate City',
        searchQuery: 'Gorar Mosque Barobazar Kaliganj Jhenaidah Bangladesh',
        summary:
          'Explore the quiet rural archaeological landscape preserving dozens of fifteenth-century Sultanate brick mosque mounds.',
        camera: { altitude: 56, tilt: 62, heading: 80, range: 460 },
      },
      {
        id: 'khu-sitaram-palace',
        district: 'Magura',
        title: "Raja Sitaram Ray's Palace",
        category: 'Historic Ruins',
        searchQuery: 'Raja Sitaram Ray Palace Mohammadpur Magura Bangladesh',
        summary:
          'Approach the atmospheric brick gateways and temples reflecting centuries of regional heritage near the Madhumati River.',
        camera: { altitude: 58, tilt: 62, heading: 195, range: 490 },
      },
      {
        id: 'khu-sm-sultan',
        district: 'Narail',
        title: 'SM Sultan Memorial Complex',
        category: 'Art Heritage',
        searchQuery: 'SM Sultan Memorial Complex Narail Bangladesh',
        summary:
          'Survey the serene riverside art gallery and grounds honoring the legendary painter along the calm Chitra River.',
        camera: { altitude: 54, tilt: 63, heading: 12, range: 460 },
      },
      {
        id: 'khu-carew-estate',
        district: 'Chuadanga',
        title: 'Carew & Co. Heritage Estate',
        category: 'Industrial Heritage',
        searchQuery: 'Carew and Co Darshana Chuadanga Bangladesh',
        summary:
          'Sweep above the leafy historic brick factory campus and vintage rail sidings defining Darshana’s heritage skyline.',
        camera: { altitude: 72, tilt: 61, heading: 255, range: 640 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 6. BARISHAL DIVISION — 6 districts
  // ---------------------------------------------------------------------------
  {
    id: 'barishal',
    name: 'Barishal',
    country: 'Bangladesh',
    regionLabel: 'Barishal Division',
    tagline:
      'Panoramic Kuakata beaches, lush delta waterways, floating markets, and serene coastal islands across all 6 Barishal Division districts.',
    heroImage: hero_barishal,
    stops: buildStops([
      {
        id: 'bar-kuakata',
        district: 'Patuakhali',
        title: 'Kuakata Sea Beach',
        category: 'Sea Beach',
        searchQuery: 'Kuakata Sea Beach Patuakhali Bangladesh',
        summary:
          'Sweep across the wide tranquil Bay of Bengal shoreline celebrated as one of the rare beaches viewing both sunrise and sunset over water.',
        camera: { altitude: 135, tilt: 67, heading: 210, range: 1380, durationMillis: 2600, orbitDurationMillis: 35000 },
        previewAnchor: { x: 52, y: 36 },
      },
      {
        id: 'bar-guthia',
        district: 'Barishal',
        title: 'Guthia Mosque',
        category: 'Mosque',
        searchQuery: 'Baitul Aman Jame Masjid Guthia Mosque Barishal Bangladesh',
        summary:
          'Glide across the manicured central pond toward the gleaming white domes and soaring slender minaret of Baitul Aman Jame Masjid.',
        camera: { altitude: 56, tilt: 64, heading: 24, range: 480, durationMillis: 2200, orbitDurationMillis: 29000 },
        previewAnchor: { x: 24, y: 34 },
      },
      {
        id: 'bar-durga-sagar',
        district: 'Barishal',
        title: 'Durga Sagar Dighi',
        category: 'Historic Pond',
        searchQuery: 'Durga Sagar Dighi Babuganj Barishal Bangladesh',
        summary:
          'Orbit above southern Bangladesh’s largest serene historic lake centered around a lush emerald bird-sanctuary island.',
        camera: { altitude: 108, tilt: 58, heading: 140, range: 920, durationMillis: 2400, orbitDurationMillis: 31000 },
        previewAnchor: { x: 75, y: 34 },
      },
      {
        id: 'bar-bhimruli',
        district: 'Jhalokati',
        title: 'Bhimruli Floating Guava Market',
        category: 'Waterways',
        searchQuery: 'Bhimruli Floating Guava Market Jhalokati Bangladesh',
        summary:
          'Follow the lush narrow delta canals branching through emerald guava orchards where country boats converge in vibrant river trade.',
        camera: { altitude: 82, tilt: 60, heading: 295, range: 760, durationMillis: 2400, orbitDurationMillis: 30000 },
        previewAnchor: { x: 42, y: 46 },
      },
      {
        id: 'bar-kukri-mukri',
        district: 'Bhola',
        title: 'Char Kukri-Mukri',
        category: 'Coastal Sanctuary',
        searchQuery: 'Char Kukri Mukri Char Fasson Bhola Bangladesh',
        summary:
          'Soar across remote green mangrove-fringed river islands meeting the dramatic wide tidewaters of the Bay of Bengal.',
        camera: { altitude: 165, tilt: 62, heading: 105, range: 1650 },
      },
      {
        id: 'bar-fatrar-char',
        district: 'Barguna',
        title: 'Fatrar Char (Sonakata)',
        category: 'Eco Forest',
        searchQuery: 'Fatrar Char Taltali Barguna Bangladesh',
        summary:
          'Sweep above the calm coastal forest peninsula sitting peacefully opposite the sweeping horizon line of Kuakata.',
        camera: { altitude: 130, tilt: 63, heading: 260, range: 1280 },
      },
      {
        id: 'bar-swarupkathi',
        district: 'Pirojpur',
        title: 'Atghar Kuriana Floating Market',
        category: 'Floating Market',
        searchQuery: 'Atghar Kuriana Floating Guava Market Swarupkathi Pirojpur Bangladesh',
        summary:
          'Trace the tranquil palm-shaded canal intersections bustling with wooden boats laden with fresh orchard harvests.',
        camera: { altitude: 86, tilt: 61, heading: 35, range: 760 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 7. RANGPUR DIVISION — 8 districts
  // ---------------------------------------------------------------------------
  {
    id: 'rangpur',
    name: 'Rangpur',
    country: 'Bangladesh',
    regionLabel: 'Rangpur Division',
    tagline:
      'Ornate terracotta temples, stately royal palaces, vast Teesta barrages, and lush northern tea plains across all 8 districts.',
    heroImage: hero_rangpur,
    stops: buildStops([
      {
        id: 'rng-kantajew',
        district: 'Dinajpur',
        title: 'Kantajew Temple',
        category: 'Terracotta',
        searchQuery: 'Kantajew Temple Kaharole Dinajpur Bangladesh',
        summary:
          'Descend gently around Bengal’s most celebrated terracotta temple wrapped completely in intricate narrative brick panels.',
        camera: { altitude: 46, tilt: 65, heading: 162, range: 360, durationMillis: 2200, orbitDurationMillis: 28000 },
        previewAnchor: { x: 49, y: 38 },
      },
      {
        id: 'rng-tajhat',
        district: 'Rangpur',
        title: 'Tajhat Palace',
        category: 'Royal Palace',
        searchQuery: 'Tajhat Palace Museum Rangpur Bangladesh',
        summary:
          'Approach the majestic early twentieth-century white palace framed by manicured lawns, marble staircase, and central dome.',
        camera: { altitude: 58, tilt: 64, heading: 18, range: 490, durationMillis: 2300, orbitDurationMillis: 29000 },
        previewAnchor: { x: 24, y: 32 },
      },
      {
        id: 'rng-ramsagar',
        district: 'Dinajpur',
        title: 'Ramsagar National Park',
        category: 'Lake Park',
        searchQuery: 'Ramsagar National Park Dinajpur Bangladesh',
        summary:
          'Soar across Bangladesh’s largest serene excavated water tank wrapped cleanly by leafy embankments and rural groves.',
        camera: { altitude: 125, tilt: 59, heading: 274, range: 1180, durationMillis: 2500, orbitDurationMillis: 33000 },
        previewAnchor: { x: 75, y: 32 },
      },
      {
        id: 'rng-nayabad',
        district: 'Dinajpur',
        title: 'Nayabad Mosque',
        category: 'Historic Mosque',
        searchQuery: 'Nayabad Mosque Kaharole Dinajpur Bangladesh',
        summary:
          'Glide beside the intimate three-domed Mughal terracotta mosque set quietly near the peaceful bend of the Dhepa River.',
        camera: { altitude: 42, tilt: 64, heading: 115, range: 340, durationMillis: 2100, orbitDurationMillis: 26000 },
        previewAnchor: { x: 35, y: 46 },
      },
      {
        id: 'rng-chilmari-port',
        district: 'Kurigram',
        title: 'Chilmari Brahmaputra Bank',
        category: 'River Port',
        searchQuery: 'Chilmari River Port Brahmaputra Kurigram Bangladesh',
        summary:
          'Survey the vast braided sandbars and shimmering horizons of the mighty Brahmaputra River framing historic Chilmari.',
        camera: { altitude: 165, tilt: 64, heading: 95, range: 1600 },
      },
      {
        id: 'rng-balashi-ghat',
        district: 'Gaibandha',
        title: 'Balashi Ghat',
        category: 'Riverfront',
        searchQuery: 'Balashi Ghat Fulchhari Gaibandha Bangladesh',
        summary:
          'Glide smoothly across the sweeping river embankments and golden char islands lining the Jamuna corridor.',
        camera: { altitude: 122, tilt: 64, heading: 210, range: 1180 },
      },
      {
        id: 'rng-teesta-barrage',
        district: 'Lalmonirhat',
        title: 'Teesta Barrage',
        category: 'River Barrage',
        searchQuery: 'Teesta Barrage Doani Lalmonirhat Bangladesh',
        summary:
          'Follow the clean geometric line of concrete sluice gates stretching dramatically across the sandy Teesta floodplain.',
        camera: { altitude: 118, tilt: 63, heading: 320, range: 1220 },
      },
      {
        id: 'rng-chini-mosque',
        district: 'Nilphamari',
        title: 'Chini Mosque',
        category: 'Ceramic Mosque',
        searchQuery: 'Chini Mosque Saidpur Nilphamari Bangladesh',
        summary:
          'Inspect the glittering porcelain-mosaic domes and colorful floral facades unique to historic Saidpur town.',
        camera: { altitude: 44, tilt: 64, heading: 145, range: 360 },
      },
      {
        id: 'rng-tetulia-tea',
        district: 'Panchagarh',
        title: 'Tetulia Tea Gardens',
        category: 'Northern Plains',
        searchQuery: 'Tetulia Tea Garden Banglabandha Panchagarh Bangladesh',
        summary:
          'Sail across flat emerald tea estates reaching straight toward the northernmost horizon of Bangladesh.',
        camera: { altitude: 116, tilt: 65, heading: 14, range: 1180 },
      },
      {
        id: 'rng-haripur-rajbari',
        district: 'Thakurgaon',
        title: 'Haripur Rajbari',
        category: 'Palace Ruins',
        searchQuery: 'Haripur Rajbari Thakurgaon Bangladesh',
        summary:
          'Descend beside the weathered riverside palace ruins framed peacefully by quiet green orchards along the Nagor River.',
        camera: { altitude: 52, tilt: 63, heading: 245, range: 440 },
      },
    ]),
  },

  // ---------------------------------------------------------------------------
  // 8. MYMENSINGH DIVISION — 4 districts
  // ---------------------------------------------------------------------------
  {
    id: 'mymensingh',
    name: 'Mymensingh',
    country: 'Bangladesh',
    regionLabel: 'Mymensingh Division',
    tagline:
      'Turquoise clay-hill lakes of Birishiri, stately riverfront residences, art museums, and Garo Hills vistas across all 4 districts.',
    heroImage: hero_mymensingh,
    stops: buildStops([
      {
        id: 'mym-birishiri',
        district: 'Netrokona',
        title: 'Birishiri (Susang Durgapur)',
        category: 'Clay Hills',
        searchQuery: 'Birishiri China Clay Hills Bijoypur Netrokona Bangladesh',
        summary:
          'Rise above the surreal pastel white clay ridges plunging straight into calm turquoise pools beside the Someshwari River valley.',
        camera: { altitude: 118, tilt: 65, heading: 34, range: 980, durationMillis: 2500, orbitDurationMillis: 33000 },
        previewAnchor: { x: 34, y: 38 },
      },
      {
        id: 'mym-shashi-lodge',
        district: 'Mymensingh',
        title: 'Shashi Lodge',
        category: 'Palace',
        searchQuery: 'Shashi Lodge Mymensingh Bangladesh',
        summary:
          'Descend softly toward the stately neoclassical palace renowned for its lush fountain courtyard and cream-and-terracotta facade.',
        camera: { altitude: 46, tilt: 64, heading: 185, range: 390, durationMillis: 2200, orbitDurationMillis: 27000 },
        previewAnchor: { x: 64, y: 31 },
      },
      {
        id: 'mym-bau-botanical',
        district: 'Mymensingh',
        title: 'BAU Botanical Garden',
        category: 'Riverbank',
        searchQuery: 'Botanical Garden Bangladesh Agricultural University Mymensingh Bangladesh',
        summary:
          'Sweep softly along the leafy botanical sanctuary stretching beside the gentle bends of the Old Brahmaputra River.',
        camera: { altitude: 88, tilt: 61, heading: 122, range: 760, durationMillis: 2400, orbitDurationMillis: 31000 },
        previewAnchor: { x: 74, y: 45 },
      },
      {
        id: 'mym-zainul-museum',
        district: 'Mymensingh',
        title: 'Zainul Abedin Sangrahashala',
        category: 'Art Museum',
        searchQuery: 'Shilpacharya Zainul Abedin Sangrahashala Mymensingh Bangladesh',
        summary:
          'Glide gently over the peaceful riverside art gallery celebrating Bengal’s master painter overlooking the Old Brahmaputra Park.',
        camera: { altitude: 48, tilt: 63, heading: 62, range: 420, durationMillis: 2200, orbitDurationMillis: 28000 },
        previewAnchor: { x: 50, y: 46 },
      },
      {
        id: 'mym-gandhi-ashram',
        district: 'Jamalpur',
        title: 'Gandhi Ashram',
        category: 'Heritage Site',
        searchQuery: 'Gandhi Ashram Melandaha Jamalpur Bangladesh',
        summary:
          'Orbit gently around the historic peaceful rural ashram courtyard preserving timeless heritage along Jamalpur’s green plains.',
        camera: { altitude: 52, tilt: 63, heading: 205, range: 440 },
      },
      {
        id: 'mym-gajni-abakash',
        district: 'Sherpur',
        title: 'Gajni Abakash (Garo Hills)',
        category: 'Border Hills',
        searchQuery: 'Gajni Abakash Kendra Jhenaigati Sherpur Bangladesh',
        summary:
          'Climb above rolling sal-forested foothills framing dramatic borderland ridges and peaceful hillside lakes in Sherpur.',
        camera: { altitude: 148, tilt: 67, heading: 16, range: 1320 },
      },
    ]),
  },
];

/** All 8 divisions and 64 districts of Bangladesh are now live. */
export const PLANNED_DISTRICTS: string[] = [];

export const DEFAULT_CITY_ID: CityId = 'dhaka';

export function getCityTour(cityId: CityId): CityTour {
  return CITY_TOURS.find((city) => city.id === cityId) ?? CITY_TOURS[0];
}

export function getTotalDistrictCount(): number {
  const unique = new Set<string>();
  for (const division of CITY_TOURS) {
    for (const stop of division.stops) {
      unique.add(stop.district);
    }
  }
  return unique.size;
}

export function getTotalLandmarkCount(): number {
  return CITY_TOURS.reduce((sum, division) => sum + division.stops.length, 0);
}
