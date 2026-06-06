export interface Weapon {
  id: string;
  name: string;
  class: 'Drone' | 'Ballistic Missile' | 'Cruise Missile' | 'Glide Bomb' | 'Fighter Jet' | 'Air Defense' | 'Artillery';
  range_km: number;
  speed_mach: number;
  payload_kg: number;
  manufacturer: string;
  countries_using: string[];
  historical_usage: string;
  icon_url: string;
  specs: {
    guidance: string;
    propulsion: string;
    unitCost?: string;
  };
}

export interface Conflict {
  id: string;
  slug: string;
  name: string;
  active: boolean;
  description: string;
  default_lat: number;
  default_long: number;
  default_zoom: number;
  color_theme: string;
  intensity_score: number; // 1-100
  heat_indicator: 'stable' | 'rising' | 'critical' | 'declining';
  summary: string;
}

export interface Event {
  id: string;
  conflict_id: string;
  timestamp: string; // ISO string UTC
  country: string;
  lat: number;
  long: number;
  attacker: string;
  victim: string;
  weapon_used: string;
  weapon_class: 'Drone' | 'Ballistic Missile' | 'Cruise Missile' | 'Glide Bomb' | 'Fighter Jet' | 'Artillery' | 'Infantry';
  duration: number; // in minutes
  casualties: {
    deaths: number;
    wounded: number;
    civilianImpact: boolean;
  };
  impact_description: string;
  media_urls: string[]; // images/videos/hyperlinks
  source_links: { title: string; url: string }[];
  confidence_score: 'low' | 'medium' | 'verified' | 'osint' | 'government';
  route_origin_lat?: number;
  route_origin_long?: number;
  route_dest_lat?: number;
  route_dest_long?: number;
  severity: 'low' | 'medium' | 'high' | 'extreme';
  infrastructure_affected: string[];
  tags: string[];
  ceasefire_status: boolean;
  military_unit?: string;
  metadata?: Record<string, unknown>;
}

export interface CountryIntelligence {
  code: string;
  name: string;
  alliances: string[];
  capabilities: {
    airDefenseStrength: 'High' | 'Medium' | 'Low';
    activePersonnel: string;
    primarySupplier: string;
  };
  geopoliticalNote: string;
}

export interface NewsCorrelation {
  id: string;
  event_id: string;
  timestamp: string;
  headline: string;
  category: 'diplomatic' | 'sanctions' | 'military' | 'humanitarian';
  description: string;
  source: string;
}

export const mockWeapons: Weapon[] = [
  {
    id: 'shahed-136',
    name: 'Shahed-136',
    class: 'Drone',
    range_km: 2500,
    speed_mach: 0.15,
    payload_kg: 50,
    manufacturer: 'HESA (Iran)',
    countries_using: ['Iran', 'Russia', 'Yemen (Houthi)', 'Syria'],
    historical_usage: 'Extensively used by Russian forces in Ukraine (designated Geran-2) and in regional Middle East strikes.',
    icon_url: '📡',
    specs: {
      guidance: 'GPS/INS, Anti-jamming receiver, optical seeker in late variants',
      propulsion: 'Mado MD-550 piston engine (copy of Limbach L550)',
      unitCost: '$20,000 - $40,000'
    }
  },
  {
    id: 'iskander-m',
    name: 'Iskander-M (9K720)',
    class: 'Ballistic Missile',
    range_km: 500,
    speed_mach: 5.9,
    payload_kg: 700,
    manufacturer: 'KBM (Russia)',
    countries_using: ['Russia', 'Belarus', 'Armenia'],
    historical_usage: 'Primary tactical ballistic missile system used by Russia for precision strikes against high-value targets in Ukraine.',
    icon_url: '🚀',
    specs: {
      guidance: 'Optical DSMAC, GLONASS, Inertial',
      propulsion: 'Single-stage solid propellant rocket',
      unitCost: '$3,000,000'
    }
  },
  {
    id: 'fab-1500-umpt',
    name: 'FAB-1500 UMPK',
    class: 'Glide Bomb',
    range_km: 70,
    speed_mach: 0.9,
    payload_kg: 675,
    manufacturer: 'Tactical Missiles Corporation (Russia)',
    countries_using: ['Russia'],
    historical_usage: 'Deployed by Russian fighter jets (Su-34/Su-35) to obliterate fortified positions and infrastructure in eastern Ukraine.',
    icon_url: '💣',
    specs: {
      guidance: 'GLONASS/GPS satellite guidance with wing kit',
      propulsion: 'Unpowered (gravity glide with folding wings)',
      unitCost: '$25,000'
    }
  },
  {
    id: 'patriot-pac-3',
    name: 'MIM-104 Patriot (PAC-3)',
    class: 'Air Defense',
    range_km: 160,
    speed_mach: 4.1,
    payload_kg: 74,
    manufacturer: 'Raytheon / Lockheed Martin (USA)',
    countries_using: ['USA', 'Ukraine', 'Israel', 'Saudi Arabia', 'UAE', 'Germany', 'Japan', 'Taiwan'],
    historical_usage: 'Highly effective in intercepting ballistic missiles, cruise missiles, and advanced drones in Ukraine and Saudi Arabia.',
    icon_url: '🛡️',
    specs: {
      guidance: 'Track-via-missile (TVM) and Active Radar homing (PAC-3)',
      propulsion: 'Solid-fuel rocket motor',
      unitCost: '$4,000,000 per missile'
    }
  },
  {
    id: 'iron-dome',
    name: 'Iron Dome (Tamir Interceptor)',
    class: 'Air Defense',
    range_km: 70,
    speed_mach: 2.2,
    payload_kg: 11,
    manufacturer: 'Rafael Advanced Defense Systems (Israel)',
    countries_using: ['Israel', 'USA'],
    historical_usage: 'Intercepted thousands of short-range rockets and mortar shells fired by Hamas, Hezbollah, and other groups.',
    icon_url: '🏹',
    specs: {
      guidance: 'Active Radar terminal homing with electro-optical backup',
      propulsion: 'Solid-propellant rocket booster',
      unitCost: '$50,000 per interceptor'
    }
  },
  {
    id: 'harop',
    name: 'IAI Harop',
    class: 'Drone',
    range_km: 1000,
    speed_mach: 0.35,
    payload_kg: 23,
    manufacturer: 'Israel Aerospace Industries',
    countries_using: ['Israel', 'Azerbaijan', 'India', 'Germany', 'Turkey'],
    historical_usage: 'Used extensively in the Nagorno-Karabakh conflict for destroying radar systems and mobile air defenses.',
    icon_url: '🛰️',
    specs: {
      guidance: 'Anti-radar radiation seeker + electro-optical sensor',
      propulsion: 'Piston engine driving a pusher propeller',
      unitCost: '$100,000'
    }
  },
  {
    id: 'fateh-110',
    name: 'Fateh-110',
    class: 'Ballistic Missile',
    range_km: 300,
    speed_mach: 3.5,
    payload_kg: 500,
    manufacturer: 'AIO (Iran)',
    countries_using: ['Iran', 'Syria', 'Hezbollah'],
    historical_usage: 'Fired by Iranian forces against regional military bases and supplied to proxies like Hezbollah in Lebanon.',
    icon_url: '🔥',
    specs: {
      guidance: 'GPS, Inertial (INS) with terminal optical seeker',
      propulsion: 'Single-stage solid propellant rocket',
      unitCost: '$100,000'
    }
  }
];

export const mockConflicts: Conflict[] = [
  {
    id: 'russia-ukraine',
    slug: 'russia-ukraine',
    name: 'Russia–Ukraine Conflict',
    active: true,
    description: 'Ongoing large-scale conventional warfare involving intensive drone, missile, glide bomb, and artillery usage across frontlines and deep infrastructure strikes.',
    default_lat: 48.3794,
    default_long: 31.1656,
    default_zoom: 1.8,
    color_theme: '#ef4444',
    intensity_score: 95,
    heat_indicator: 'critical',
    summary: 'The conflict has evolved into a war of attrition characterized by massive civilian infrastructure destruction via glide bombs and loitering drones, paired with strategic deep strikes on energy depots.'
  },
  {
    id: 'middle-east',
    slug: 'middle-east',
    name: 'Middle East Conflict',
    active: true,
    description: 'Regional multi-front confrontation involving Israel, Iran, Lebanon (Hezbollah), Yemen (Houthis), and allied groups, marked by state-level missile exchanges and drone swarms.',
    default_lat: 31.0461,
    default_long: 34.8516,
    default_zoom: 2.2,
    color_theme: '#f59e0b',
    intensity_score: 88,
    heat_indicator: 'rising',
    summary: 'Direct missile defense interceptions and long-range drone corridors characterize this high-tech radar and interception warfare across multiple borders.'
  },
  {
    id: 'sudan',
    slug: 'sudan',
    name: 'Sudan Civil Conflict',
    active: true,
    description: 'Armed conflict between the Sudanese Armed Forces (SAF) and the Rapid Support Forces (RSF) paramilitary group, primarily involving urban warfare, artillery, and regional air sorties.',
    default_lat: 15.5007,
    default_long: 32.5599,
    default_zoom: 2.5,
    color_theme: '#10b981',
    intensity_score: 72,
    heat_indicator: 'stable',
    summary: 'Severe humanitarian impact centered around Khartoum, Darfur, and Port Sudan. Heavy infantry clashes combined with localized drone reconnaissance.'
  },
  {
    id: 'myanmar',
    slug: 'myanmar',
    name: 'Myanmar Civil War',
    active: true,
    description: 'Decentralized military campaign between the Myanmar Junta (SAC) and various ethnic armed organizations (EAOs) alongside the Peoples Defense Force (PDF), marked by aerial bombardment.',
    default_lat: 21.9162,
    default_long: 95.9560,
    default_zoom: 2.6,
    color_theme: '#a855f7',
    intensity_score: 65,
    heat_indicator: 'rising',
    summary: 'Resistance alliances capturing border hubs, triggering retaliatory air attacks by the military junta using fighter-bombers on civilian centers.'
  },
  {
    id: 'afghan-pak',
    slug: 'afghan-pak',
    name: 'Afghanistan–Pakistan Border Conflict',
    active: true,
    description: 'Border skirmishes, cross-border artillery duels, and counter-insurgency air strikes along the Durand Line border dividing Afghanistan and Pakistan.',
    default_lat: 33.0000,
    default_long: 70.0000,
    default_zoom: 3.0,
    color_theme: '#06b6d4',
    intensity_score: 45,
    heat_indicator: 'stable',
    summary: 'Localized artillery shellings and occasional drone reconnaissance flights over border outposts amidst tense diplomatic negotiations.'
  }
];

export const mockCountries: CountryIntelligence[] = [
  {
    code: 'UKR',
    name: 'Ukraine',
    alliances: ['USA', 'NATO', 'EU', 'UK'],
    capabilities: {
      airDefenseStrength: 'Medium',
      activePersonnel: '800,000',
      primarySupplier: 'USA/Germany'
    },
    geopoliticalNote: 'Relies heavily on Western air defense systems (Patriot, IRIS-T, NASAMS) to combat dense missile and drone barrages.'
  },
  {
    code: 'RUS',
    name: 'Russian Federation',
    alliances: ['Belarus', 'Iran', 'North Korea', 'China (Economic)'],
    capabilities: {
      airDefenseStrength: 'High',
      activePersonnel: '1,300,000',
      primarySupplier: 'Domestic / Iranian Drone Tech'
    },
    geopoliticalNote: 'Maintains vast stockpiles of tactical nuclear, ballistic, and glide bomb weapons, while operating integrated S-400 radar shields.'
  },
  {
    code: 'ISR',
    name: 'Israel',
    alliances: ['USA', 'UK'],
    capabilities: {
      airDefenseStrength: 'High',
      activePersonnel: '170,000 (plus 300,000 reserves)',
      primarySupplier: 'USA / Domestic Rafael'
    },
    geopoliticalNote: 'Operates the world\'s most dense multi-layered air defense grid, including Iron Dome, David\'s Sling, and Arrow-3.'
  },
  {
    code: 'IRN',
    name: 'Iran',
    alliances: ['Russia', 'Syria', 'Hezbollah', 'Ansar Allah (Houthis)'],
    capabilities: {
      airDefenseStrength: 'Medium',
      activePersonnel: '610,000',
      primarySupplier: 'Domestic / Russian Air Systems'
    },
    geopoliticalNote: 'Specializes in asymmetric warfare, mass drone swarming logistics, and long-range solid-fuel tactical ballistic missile systems.'
  }
];

// Seeded dataset covering the date range May 1 to May 15, 2026.
export const mockEvents: Event[] = [
  // --- Russia-Ukraine Conflict ---
  {
    id: 'ru-ua-1',
    conflict_id: 'russia-ukraine',
    timestamp: '2026-05-01T02:15:00Z',
    country: 'Ukraine',
    lat: 49.9935,
    long: 36.2304,
    attacker: 'Russia',
    victim: 'Ukraine',
    weapon_used: 'FAB-1500 UMPK',
    weapon_class: 'Glide Bomb',
    duration: 6,
    casualties: {
      deaths: 3,
      wounded: 14,
      civilianImpact: true
    },
    impact_description: 'Double strike by heavy Russian glide bombs targeting an industrial logistics hub in eastern Kharkiv, damaging electrical substations and local warehouses.',
    media_urls: [
      'https://images.unsplash.com/photo-1599740831676-d1847672a228?w=800&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'Kyiv Independent Report', url: 'https://kyivindependent.com' },
      { title: 'OSINT Telegram Feed', url: 'https://t.me' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 50.2796,
    route_origin_long: 37.8015,
    route_dest_lat: 49.9935,
    route_dest_long: 36.2304,
    severity: 'high',
    infrastructure_affected: ['Power Grid', 'Logistics Terminal'],
    tags: ['Kharkiv', 'Glide Bomb', 'Energy Grid'],
    ceasefire_status: false,
    military_unit: 'Russian Aerospace Forces (VKS) 105th Guard Aviation Division'
  },
  {
    id: 'ru-ua-2',
    conflict_id: 'russia-ukraine',
    timestamp: '2026-05-04T23:45:00Z',
    country: 'Ukraine',
    lat: 50.4501,
    long: 30.5234,
    attacker: 'Russia',
    victim: 'Ukraine',
    weapon_used: 'Shahed-136',
    weapon_class: 'Drone',
    duration: 180,
    casualties: {
      deaths: 1,
      wounded: 8,
      civilianImpact: true
    },
    impact_description: 'A wave of 15 loitering drones targeted Kyiv from the north. 12 were intercepted by Patriot air defense, but 3 struck residential buildings causing localized fires.',
    media_urls: [
      'https://images.unsplash.com/photo-1579705745811-a32be78fe7a3?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'Kyiv City Military Administration', url: 'https://kyiv.gov.ua' }
    ],
    confidence_score: 'government',
    route_origin_lat: 52.6378,
    route_origin_long: 33.6841, // Bryansk launch site
    route_dest_lat: 50.4501,
    route_dest_long: 30.5234,
    severity: 'medium',
    infrastructure_affected: ['Residential block'],
    tags: ['Kyiv', 'Shahed', 'Air Defense Intercept'],
    ceasefire_status: false,
    military_unit: 'Shahed Command Bryansk'
  },
  {
    id: 'ru-ua-3',
    conflict_id: 'russia-ukraine',
    timestamp: '2026-05-08T04:30:00Z',
    country: 'Russian Federation',
    lat: 50.5975,
    long: 36.5858,
    attacker: 'Ukraine',
    victim: 'Russia',
    weapon_used: 'Custom Long-range UAV',
    weapon_class: 'Drone',
    duration: 120,
    casualties: {
      deaths: 0,
      wounded: 2,
      civilianImpact: false
    },
    impact_description: 'Ukrainian long-range kamikaze drones targeted an oil storage depot in Belgorod. Massive explosions triggered a fuel fire across four storage tanks.',
    media_urls: [
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'TASS Russian News Agency', url: 'https://tass.ru' },
      { title: 'Rybar Telegram', url: 'https://t.me/rybar' }
    ],
    confidence_score: 'osint',
    route_origin_lat: 50.2796,
    route_origin_long: 36.2304, // Kharkiv launch
    route_dest_lat: 50.5975,
    route_dest_long: 36.5858,
    severity: 'high',
    infrastructure_affected: ['Oil Depot', 'Fuel Reserves'],
    tags: ['Belgorod', 'Oil Refineries', 'Counter-offensive'],
    ceasefire_status: false,
    military_unit: 'HUR (Main Directorate of Intelligence of Ukraine)'
  },
  {
    id: 'ru-ua-4',
    conflict_id: 'russia-ukraine',
    timestamp: '2026-05-12T11:20:00Z',
    country: 'Ukraine',
    lat: 47.8388,
    long: 35.1396,
    attacker: 'Russia',
    victim: 'Ukraine',
    weapon_used: 'Iskander-M',
    weapon_class: 'Ballistic Missile',
    duration: 8,
    casualties: {
      deaths: 12,
      wounded: 45,
      civilianImpact: true
    },
    impact_description: 'Catastrophic ballistic missile strike on a civilian railway terminal in Zaporizhzhia during passenger boarding. High casualties due to direct impact on passenger cars.',
    media_urls: [
      'https://images.unsplash.com/photo-1533035353720-f1c6a75cd8ab?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'State Emergency Service of Ukraine', url: 'https://dsns.gov.ua' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 45.2494,
    route_origin_long: 34.6121, // Dzhankoi, Crimea
    route_dest_lat: 47.8388,
    route_dest_long: 35.1396,
    severity: 'extreme',
    infrastructure_affected: ['Railway Depot', 'Civic Center'],
    tags: ['Zaporizhzhia', 'Iskander', 'Railway Strike', 'Mass Casualties'],
    ceasefire_status: false
  },

  // --- Middle East Conflict ---
  {
    id: 'me-1',
    conflict_id: 'middle-east',
    timestamp: '2026-05-02T19:00:00Z',
    country: 'Israel',
    lat: 32.0853,
    long: 34.7818,
    attacker: 'Iran',
    victim: 'Israel',
    weapon_used: 'Fateh-110',
    weapon_class: 'Ballistic Missile',
    duration: 12,
    casualties: {
      deaths: 1,
      wounded: 9,
      civilianImpact: true
    },
    impact_description: 'An Iranian Fateh-110 ballistic missile slipped through the Arrow-3 radar network, impacting a suburban commercial street in Tel Aviv. Severe building facade damage.',
    media_urls: [
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'Haaretz breaking news', url: 'https://haaretz.com' },
      { title: 'IRNA News Agency Report', url: 'https://irna.ir' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 34.3496,
    route_origin_long: 47.0679, // Kermanshah, Iran
    route_dest_lat: 32.0853,
    route_dest_long: 34.7818,
    severity: 'extreme',
    infrastructure_affected: ['Commercial district', 'Power grid'],
    tags: ['Tel Aviv', 'Iran-Israel Direct', 'Fateh-110'],
    ceasefire_status: false,
    military_unit: 'IRGC Aerospace Force'
  },
  {
    id: 'me-2',
    conflict_id: 'middle-east',
    timestamp: '2026-05-05T08:15:00Z',
    country: 'Lebanon',
    lat: 33.8938,
    long: 35.5018,
    attacker: 'Israel',
    victim: 'Hezbollah (Lebanon)',
    weapon_used: 'F-15I Ra\'am',
    weapon_class: 'Fighter Jet',
    duration: 25,
    casualties: {
      deaths: 6,
      wounded: 12,
      civilianImpact: false
    },
    impact_description: 'Israeli Air Force conducted targeted precision sorties using F-15I fighter jets against Hezbollah radar posts and ammunition stockpiles in southern Beirut.',
    media_urls: [
      'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?w=800&auto=format&fit=crop&q=60'
    ],
    source_links: [
      { title: 'IDF Official Spokesperson', url: 'https://idf.il' },
      { title: 'Al Manar Network', url: 'https://almanar.com.lb' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 32.6996,
    route_origin_long: 34.8015, // Ramat David Airbase
    route_dest_lat: 33.8938,
    route_dest_long: 35.5018,
    severity: 'high',
    infrastructure_affected: ['Ammunition Depot', 'Radar tower'],
    tags: ['Beirut', 'IDF Air Strike', 'Fighter Jets'],
    ceasefire_status: false,
    military_unit: 'IAF 69 Squadron'
  },
  {
    id: 'me-3',
    conflict_id: 'middle-east',
    timestamp: '2026-05-10T14:40:00Z',
    country: 'UAE',
    lat: 24.4539,
    long: 54.3773,
    attacker: 'Ansar Allah (Yemen)',
    victim: 'UAE',
    weapon_used: 'Shahed-136',
    weapon_class: 'Drone',
    duration: 210,
    casualties: {
      deaths: 0,
      wounded: 3,
      civilianImpact: true
    },
    impact_description: 'Long-range proxy drone attack targeting industrial shipping containers near Abu Dhabi. Intercepted by THAAD system near the destination; debris caused small cargo fires.',
    media_urls: [],
    source_links: [
      { title: 'Reuters Middle East feed', url: 'https://reuters.com' }
    ],
    confidence_score: 'medium',
    route_origin_lat: 15.3694,
    route_origin_long: 44.1910, // Sanaa, Yemen
    route_dest_lat: 24.4539,
    route_dest_long: 54.3773,
    severity: 'medium',
    infrastructure_affected: ['Industrial Container Terminal'],
    tags: ['Abu Dhabi', 'Houthi Drone', 'THAAD Intercept'],
    ceasefire_status: false
  },

  // --- Sudan Conflict ---
  {
    id: 'sd-1',
    conflict_id: 'sudan',
    timestamp: '2026-05-03T10:00:00Z',
    country: 'Sudan',
    lat: 15.5007,
    long: 32.5599,
    attacker: 'RSF Paramilitary',
    victim: 'Sudanese Armed Forces (SAF)',
    weapon_used: 'Heavy Artillery shell',
    weapon_class: 'Artillery',
    duration: 45,
    casualties: {
      deaths: 18,
      wounded: 50,
      civilianImpact: true
    },
    impact_description: 'Intense, indiscriminate RSF shellings hit the residential blocks surrounding the Al-Mugran district, Khartoum. Local market destroyed, causing heavy civilian casualties.',
    media_urls: [],
    source_links: [
      { title: 'Sudan Tribune News', url: 'https://sudantribune.com' },
      { title: 'Sudanese Doctors Committee Report', url: 'https://sudanndoctors.org' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 15.4200,
    route_origin_long: 32.4800, // RSF base south
    route_dest_lat: 15.5007,
    route_dest_long: 32.5599,
    severity: 'high',
    infrastructure_affected: ['Civilian Market', 'Water Treatment Station'],
    tags: ['Khartoum', 'RSF', 'Artillery Strike', 'Civilian Casualty'],
    ceasefire_status: false
  },
  {
    id: 'sd-2',
    conflict_id: 'sudan',
    timestamp: '2026-05-09T16:20:00Z',
    country: 'Sudan',
    lat: 13.6231,
    long: 25.3512,
    attacker: 'Sudanese Armed Forces (SAF)',
    victim: 'RSF Paramilitary',
    weapon_used: 'MiG-29 Jet Sortie',
    weapon_class: 'Fighter Jet',
    duration: 30,
    casualties: {
      deaths: 14,
      wounded: 30,
      civilianImpact: false
    },
    impact_description: 'Sudanese government MiG-29s bombed a remote RSF mobilization convoy in North Darfur. Multiple armored vehicles and utility trucks destroyed.',
    media_urls: [],
    source_links: [
      { title: 'SAF Military Command', url: 'https://sudanarmy.org' }
    ],
    confidence_score: 'medium',
    route_origin_lat: 15.6186,
    route_origin_long: 32.5492, // Khartoum military airbase
    route_dest_lat: 13.6231,
    route_dest_long: 25.3512,
    severity: 'medium',
    infrastructure_affected: ['Convoy Vehicles'],
    tags: ['Darfur', 'SAF Air Strike', 'MiG-29'],
    ceasefire_status: false
  },

  // --- Myanmar Conflict ---
  {
    id: 'mm-1',
    conflict_id: 'myanmar',
    timestamp: '2026-05-05T03:10:00Z',
    country: 'Myanmar',
    lat: 24.2388,
    long: 97.2341,
    attacker: 'Myanmar Military Junta (SAC)',
    victim: 'Kachin Independence Army (KIA)',
    weapon_used: 'K-8 Karakorom Jet',
    weapon_class: 'Fighter Jet',
    duration: 15,
    casualties: {
      deaths: 8,
      wounded: 22,
      civilianImpact: true
    },
    impact_description: 'Military junta fighter jet launched unguided rockets at a regional school and medical clinic in KIA-controlled territory near the China border.',
    media_urls: [],
    source_links: [
      { title: 'Myanmar Now coverage', url: 'https://myanmar-now.org' },
      { title: 'Kachin News Group Feed', url: 'https://kachinnews.com' }
    ],
    confidence_score: 'verified',
    route_origin_lat: 21.9961,
    route_origin_long: 96.0841, // Tada-U Airbase, Mandalay
    route_dest_lat: 24.2388,
    route_dest_long: 97.2341,
    severity: 'high',
    infrastructure_affected: ['School', 'Medical Clinic'],
    tags: ['Kachin State', 'SAC Air Strike', 'Junta Bombing'],
    ceasefire_status: false
  },
  {
    id: 'mm-2',
    conflict_id: 'myanmar',
    timestamp: '2026-05-11T09:40:00Z',
    country: 'Myanmar',
    lat: 19.7633,
    long: 96.0785,
    attacker: 'People\'s Defense Force (PDF)',
    victim: 'Myanmar Military Junta (SAC)',
    weapon_used: 'Commercial Octocopter Bomber',
    weapon_class: 'Drone',
    duration: 40,
    casualties: {
      deaths: 2,
      wounded: 5,
      civilianImpact: false
    },
    impact_description: 'Resistance forces launched a coordinated drone strike using heavy commercial octocopters equipped with mortar release drop rigs. Struck the command bunker of a Junta infantry regiment.',
    media_urls: [],
    source_links: [
      { title: 'Khrweb resistance update', url: 'https://khitthitnews.com' }
    ],
    confidence_score: 'osint',
    route_origin_lat: 19.6500,
    route_origin_long: 96.1200, // Resistance camp
    route_dest_lat: 19.7633,
    route_dest_long: 96.0785,
    severity: 'medium',
    infrastructure_affected: ['Military Command Bunker'],
    tags: ['Naypyidaw', 'Resistance Drone', 'Mortar Release'],
    ceasefire_status: false
  },

  // --- Afghanistan-Pakistan border ---
  {
    id: 'ap-1',
    conflict_id: 'afghan-pak',
    timestamp: '2026-05-07T05:00:00Z',
    country: 'Afghanistan',
    lat: 34.1481,
    long: 71.1396,
    attacker: 'Pakistan Military',
    victim: 'Tehrik-i-Taliban (TTP)',
    weapon_used: 'Heavy Mortar Barrage',
    weapon_class: 'Artillery',
    duration: 60,
    casualties: {
      deaths: 4,
      wounded: 10,
      civilianImpact: false
    },
    impact_description: 'Pakistan border artillery shelled TTP tactical training camps nestled in the Nangarhar province hills, in response to a cross-border sniper incident.',
    media_urls: [],
    source_links: [
      { title: 'ISPR Press Release', url: 'https://ispr.gov.pk' }
    ],
    confidence_score: 'government',
    route_origin_lat: 34.0000,
    route_origin_long: 71.3000, // Khyber Border Post
    route_dest_lat: 34.1481,
    route_dest_long: 71.1396,
    severity: 'low',
    infrastructure_affected: ['TTP Training Outpost'],
    tags: ['Durand Line', 'Border Skirmish', 'Artillery exchange'],
    ceasefire_status: false
  },
  {
    id: 'ap-2',
    conflict_id: 'afghan-pak',
    timestamp: '2026-05-14T15:10:00Z',
    country: 'Pakistan',
    lat: 32.9731,
    long: 70.1345,
    attacker: 'Afghan Taliban Forces',
    victim: 'Pakistan Border Posts',
    weapon_used: 'RPG & Heavy Machine Gun Fire',
    weapon_class: 'Infantry',
    duration: 120,
    casualties: {
      deaths: 2,
      wounded: 6,
      civilianImpact: false
    },
    impact_description: 'Violent direct infantry gunfight erupted at the Ghulam Khan border crossing. Border security forces exchanged heavy machine gun rounds for over two hours before commander mediation.',
    media_urls: [],
    source_links: [
      { title: 'Pajhwok Afghan News', url: 'https://pajhwok.com' }
    ],
    confidence_score: 'medium',
    route_origin_lat: 32.9900,
    route_origin_long: 70.0800, // Khost border
    route_dest_lat: 32.9731,
    route_dest_long: 70.1345,
    severity: 'low',
    infrastructure_affected: ['Border Outpost Guard Tower'],
    tags: ['Ghulam Khan', 'Infantry Duel', 'Taliban Skirmish'],
    ceasefire_status: false
  }
];

export const mockNewsCorrelations: NewsCorrelation[] = [
  {
    id: 'news-1',
    event_id: 'ru-ua-1',
    timestamp: '2026-05-01T12:00:00Z',
    headline: 'EU Pledges Emergency Generators Following Kharkiv Power Grid Attack',
    category: 'humanitarian',
    description: 'European Commission announces an immediate package of 2,000 high-capacity generators and electrical grid repair components dispatched to Kharkiv.',
    source: 'Euronews'
  },
  {
    id: 'news-2',
    event_id: 'ru-ua-1',
    timestamp: '2026-05-02T15:30:00Z',
    headline: 'US Condemns Double-Tap Glide Bomb Tactics targeting Rescue Services',
    category: 'diplomatic',
    description: 'The US State Department issues a formal condemnation, noting that targeting emergency responders violates international conventions.',
    source: 'State Dept Briefing'
  },
  {
    id: 'news-3',
    event_id: 'me-1',
    timestamp: '2026-05-03T08:00:00Z',
    headline: 'UN Security Council Convenes Emergency Session on Israel-Iran Direct Escalation',
    category: 'diplomatic',
    description: 'UN Secretary-General calls for maximum restraint, warning of a potential region-wide catastrophic explosion that could disrupt global oil shipping routes.',
    source: 'UN News'
  },
  {
    id: 'news-4',
    event_id: 'me-1',
    timestamp: '2026-05-04T10:00:00Z',
    headline: 'G7 Imposes Sweeping Sanctions on Iranian Drone and Missile Manufacturers',
    category: 'sanctions',
    description: 'The G7 nations collectively target IRGC aerospace commands and three logistics firms suspected of transferring ballistic parts.',
    source: 'Reuters'
  },
  {
    id: 'news-5',
    event_id: 'sd-1',
    timestamp: '2026-05-03T20:00:00Z',
    headline: 'African Union Issues Urgent Call for Humanitarian Corridors in Khartoum',
    category: 'humanitarian',
    description: 'Following market bombings, the African Union demands a 72-hour truce to evacuate trapped civilians and replenish depleting medical kits.',
    source: 'African Union Media'
  },
  {
    id: 'news-6',
    event_id: 'mm-1',
    timestamp: '2026-05-06T11:00:00Z',
    headline: 'ASEAN Envoys Hold Informal Crisis Dialogues on Myanmar Border Bombs',
    category: 'diplomatic',
    description: 'Envoys convey deep concerns to the Myanmar military junta over airstrikes landing near border zones, threatening regional stability.',
    source: 'CNA'
  }
];
