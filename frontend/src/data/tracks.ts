export interface TrackEntry {
  name: string
  location?: string
  /** League type codes this track appears under. */
  platforms: string[]
}

const F1 = ['F1_25', 'F1_26'] as const

/** Known circuits for event track selection, keyed by league type via `platforms`. */
export const TRACKS: TrackEntry[] = [
  // iRacing
  { name: 'Circuit de Spa-Francorchamps', location: 'Belgium', platforms: ['IRACING', 'ACC', 'AC', 'LMU', 'GT7', ...F1] },
  { name: 'Nürburgring Nordschleife', location: 'Germany', platforms: ['IRACING', 'AC', 'GT7'] },
  { name: 'Nürburgring Grand-Prix-Strecke', location: 'Germany', platforms: ['IRACING'] },
  { name: 'Nürburgring', location: 'Germany', platforms: ['ACC'] },
  { name: 'Silverstone Circuit', location: 'United Kingdom', platforms: ['IRACING', ...F1] },
  { name: 'Silverstone', location: 'United Kingdom', platforms: ['ACC', 'AC'] },
  { name: 'Circuit of the Americas', location: 'USA', platforms: ['IRACING', ...F1] },
  { name: 'Road America', location: 'USA', platforms: ['IRACING'] },
  { name: 'Sebring International Raceway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Sebring', location: 'USA', platforms: ['LMU'] },
  { name: 'Daytona International Speedway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Watkins Glen International', location: 'USA', platforms: ['IRACING'] },
  { name: 'Watkins Glen', location: 'USA', platforms: ['ACC'] },
  { name: 'Lime Rock Park', location: 'USA', platforms: ['IRACING'] },
  { name: 'Mid-Ohio Sports Car Course', location: 'USA', platforms: ['IRACING'] },
  { name: 'Virginia International Raceway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Charlotte Motor Speedway Road Course', location: 'USA', platforms: ['IRACING'] },
  { name: 'Barber Motorsports Park', location: 'USA', platforms: ['IRACING'] },
  { name: 'Road Atlanta', location: 'USA', platforms: ['IRACING'] },
  { name: 'Laguna Seca', location: 'USA', platforms: ['IRACING', 'ACC', 'AC', 'GT7'] },
  { name: 'Sonoma Raceway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Long Beach Street Circuit', location: 'USA', platforms: ['IRACING'] },
  { name: 'Indianapolis Motor Speedway Road Course', location: 'USA', platforms: ['IRACING'] },
  { name: 'Indianapolis', location: 'USA', platforms: ['ACC'] },
  { name: 'Mount Panorama Circuit', location: 'Australia', platforms: ['IRACING'] },
  { name: 'Mount Panorama Bathurst', location: 'Australia', platforms: ['ACC'] },
  { name: 'Phillip Island', location: 'Australia', platforms: ['IRACING'] },
  { name: 'Suzuka International Racing Course', location: 'Japan', platforms: ['IRACING', ...F1] },
  { name: 'Suzuka', location: 'Japan', platforms: ['ACC', 'GT7'] },
  { name: 'Okayama International Circuit', location: 'Japan', platforms: ['IRACING'] },
  { name: 'Tsukuba Circuit', location: 'Japan', platforms: ['IRACING'] },
  { name: 'Autodromo Nazionale Monza', location: 'Italy', platforms: ['IRACING'] },
  { name: 'Monza', location: 'Italy', platforms: ['ACC', 'AC', 'LMU', 'GT7', ...F1] },
  { name: 'Imola', location: 'Italy', platforms: ['IRACING', 'ACC', 'AC', 'LMU', ...F1] },
  { name: 'Mugello Circuit', location: 'Italy', platforms: ['IRACING'] },
  { name: 'Mugello', location: 'Italy', platforms: ['AC'] },
  { name: 'Red Bull Ring', location: 'Austria', platforms: ['IRACING', 'ACC', 'GT7', ...F1] },
  { name: 'Hungaroring', location: 'Hungary', platforms: ['IRACING', 'ACC', ...F1] },
  { name: 'Zandvoort', location: 'Netherlands', platforms: ['IRACING', 'ACC'] },
  { name: 'Circuit Zandvoort', location: 'Netherlands', platforms: [...F1] },
  { name: 'Circuit de Barcelona-Catalunya', location: 'Spain', platforms: ['IRACING', ...F1] },
  { name: 'Barcelona', location: 'Spain', platforms: ['ACC'] },
  { name: 'MotorLand Aragón', location: 'Spain', platforms: ['IRACING'] },
  { name: 'Brands Hatch', location: 'United Kingdom', platforms: ['IRACING', 'ACC', 'AC', 'GT7'] },
  { name: 'Donington Park', location: 'United Kingdom', platforms: ['IRACING', 'ACC'] },
  { name: 'Oulton Park', location: 'United Kingdom', platforms: ['IRACING', 'ACC'] },
  { name: 'Snetterton', location: 'United Kingdom', platforms: ['IRACING', 'ACC'] },
  { name: 'Thruxton', location: 'United Kingdom', platforms: ['IRACING'] },
  { name: 'Cadwell Park', location: 'United Kingdom', platforms: ['IRACING'] },
  { name: 'Le Mans Circuit de la Sarthe', location: 'France', platforms: ['IRACING'] },
  { name: 'Circuit de la Sarthe', location: 'France', platforms: ['LMU'] },
  { name: 'Hockenheimring', location: 'Germany', platforms: ['IRACING'] },
  { name: 'Interlagos', location: 'Brazil', platforms: ['IRACING', 'LMU', 'GT7', ...F1] },
  { name: 'Canadian Tire Motorsport Park', location: 'Canada', platforms: ['IRACING'] },
  { name: 'Autódromo José Carlos Pace', location: 'Brazil', platforms: ['IRACING'] },
  { name: 'Twin Ring Motegi', location: 'Japan', platforms: ['IRACING'] },
  { name: 'Oran Park Raceway', location: 'Australia', platforms: ['IRACING'] },
  { name: 'Charlotte Roval', location: 'USA', platforms: ['IRACING'] },
  { name: 'Talladega Superspeedway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Atlanta Motor Speedway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Homestead-Miami Speedway', location: 'USA', platforms: ['IRACING'] },
  { name: 'Phoenix Raceway', location: 'USA', platforms: ['IRACING'] },

  // ACC-only extras
  { name: 'Spa-Francorchamps', location: 'Belgium', platforms: ['ACC', 'AC', 'LMU', 'GT7', ...F1] },
  { name: 'Misano', location: 'Italy', platforms: ['ACC'] },
  { name: 'Paul Ricard', location: 'France', platforms: ['ACC'] },
  { name: 'Kyalami', location: 'South Africa', platforms: ['ACC'] },
  { name: 'Zolder', location: 'Belgium', platforms: ['ACC'] },
  { name: 'COTA', location: 'USA', platforms: ['ACC', 'LMU'] },
  { name: 'Valencia', location: 'Spain', platforms: ['ACC'] },

  // AC-only
  { name: 'Vallelunga', location: 'Italy', platforms: ['AC'] },
  { name: 'Blackwood', platforms: ['AC'] },
  { name: 'Drift', platforms: ['AC'] },
  { name: 'Magione', location: 'Italy', platforms: ['AC'] },

  // LMU
  { name: 'Qatar', location: 'Qatar', platforms: ['LMU'] },
  { name: 'Fuji', location: 'Japan', platforms: ['LMU'] },
  { name: 'Bahrain', location: 'Bahrain', platforms: ['LMU'] },

  // GT7
  { name: 'Autopolis', location: 'Japan', platforms: ['GT7'] },
  { name: 'Fuji International Speedway', location: 'Japan', platforms: ['GT7'] },
  { name: 'Tokyo Expressway', location: 'Japan', platforms: ['GT7'] },
  { name: 'Dragon Trail', location: 'UAE', platforms: ['GT7'] },
  { name: 'Sardegna', location: 'Italy', platforms: ['GT7'] },
  { name: 'Circuit de Sainte-Croix', platforms: ['GT7'] },
  { name: 'Willow Springs', location: 'USA', platforms: ['GT7'] },
  { name: 'Deep Forest Raceway', platforms: ['GT7'] },
  { name: 'Trial Mountain', platforms: ['GT7'] },
  { name: 'Alsace', location: 'France', platforms: ['GT7'] },

  // F1 calendar extras
  { name: 'Bahrain International Circuit', location: 'Bahrain', platforms: [...F1] },
  { name: 'Jeddah Corniche Circuit', location: 'Saudi Arabia', platforms: [...F1] },
  { name: 'Albert Park Circuit', location: 'Australia', platforms: [...F1] },
  { name: 'Shanghai International Circuit', location: 'China', platforms: [...F1] },
  { name: 'Miami International Autodrome', location: 'USA', platforms: [...F1] },
  { name: 'Monaco', location: 'Monaco', platforms: [...F1] },
  { name: 'Circuit Gilles Villeneuve', location: 'Canada', platforms: [...F1] },
  { name: 'Baku City Circuit', location: 'Azerbaijan', platforms: [...F1] },
  { name: 'Marina Bay Street Circuit', location: 'Singapore', platforms: [...F1] },
  { name: 'Autódromo Hermanos Rodríguez', location: 'Mexico', platforms: [...F1] },
  { name: 'Las Vegas Strip Circuit', location: 'USA', platforms: [...F1] },
  { name: 'Lusail International Circuit', location: 'Qatar', platforms: [...F1] },
  { name: 'Yas Marina Circuit', location: 'UAE', platforms: [...F1] },

  // Karting / track day / custom — real venues, no MULTI placeholders
  { name: 'PF International', location: 'United Kingdom', platforms: ['KARTING', 'TRACKDAY', 'CUSTOM'] },
  { name: 'Whilton Mill', location: 'United Kingdom', platforms: ['KARTING', 'CUSTOM'] },
  { name: 'Rye House Kart Raceway', location: 'United Kingdom', platforms: ['KARTING', 'CUSTOM'] },
  { name: 'Genk Karting', location: 'Belgium', platforms: ['KARTING', 'CUSTOM'] },
  { name: 'South Garda Karting', location: 'Italy', platforms: ['KARTING', 'CUSTOM'] },
  { name: 'Kartódromo Internacional do Algarve', location: 'Portugal', platforms: ['KARTING', 'CUSTOM'] },
  { name: 'Circuit de Croix-en-Ternois', location: 'France', platforms: ['TRACKDAY', 'CUSTOM'] },
  { name: 'Nürburgring Nordschleife (Track Day)', location: 'Germany', platforms: ['TRACKDAY', 'CUSTOM'] },
  { name: 'Spa-Francorchamps (Track Day)', location: 'Belgium', platforms: ['TRACKDAY', 'CUSTOM'] },
  { name: 'Silverstone National', location: 'United Kingdom', platforms: ['TRACKDAY', 'CUSTOM'] },
  { name: 'Brands Hatch Indy', location: 'United Kingdom', platforms: ['TRACKDAY', 'KARTING', 'CUSTOM'] },
  { name: 'Donington Park National', location: 'United Kingdom', platforms: ['TRACKDAY', 'CUSTOM'] },
]

/** Resolve platform aliases (e.g. AC_EVO → AC catalog). */
function normalizePlatform(platform?: string): string | undefined {
  if (!platform) return undefined
  if (platform === 'AC_EVO') return 'AC'
  if (platform === 'SIMULATOR') return 'IRACING'
  return platform
}

export function getTracksForPlatform(platform?: string): TrackEntry[] {
  const p = normalizePlatform(platform)
  if (!p) {
    return [...TRACKS].sort((a, b) => a.name.localeCompare(b.name))
  }
  if (p === 'CUSTOM') {
    // Custom leagues can pick from the full catalog
    return [...TRACKS].sort((a, b) => a.name.localeCompare(b.name))
  }
  return TRACKS.filter((t) => t.platforms.includes(p)).sort((a, b) => a.name.localeCompare(b.name))
}

export function searchTracksForPlatform(platform: string | undefined, query: string): TrackEntry[] {
  const q = query.trim().toLowerCase()
  const list = getTracksForPlatform(platform)
  if (!q) return list
  return list.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      (t.location?.toLowerCase().includes(q) ?? false),
  )
}
