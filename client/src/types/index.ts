// Slim back-reference to a destination's parent country. Deliberately
// excludes `destinations` so a Destination never holds a circular
// reference back to its own country's destination list -- that circularity
// would break JSON.stringify (used for localStorage persistence and the
// journey save payload).
export interface CountrySummary {
  id: string;
  slug: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  latitude?: number;
  longitude?: number;
  order: number;
  country?: CountrySummary;
}

export interface Country {
  id: string;
  slug: string;
  name: string;
  code: string;
  tagline: string;
  description: string;
  heroImage: string;
  visualTheme: string;
  latitude: number;
  longitude: number;
  destinations: Destination[];
}

export type ArrivalStage =
  | 'SPACE'          // 1. User sees 3D Earth in space, nothing selected
  | 'APPROACH'       // 2. Continuous rotate -> center -> zoom toward selected country
  | 'ORBIT'
  | 'ATMOSPHERE'
  | 'DESCENT'
  | 'ARRIVED';       // 3. Zoom finished; country page takes over.

export type ViewMode = 
  | 'WORLD'           // Homepage 3D Earth view
  | 'ARRIVAL'         // Continuous 3D flight arrival sequence
  | 'COUNTRY'         // Arrived in country (Tokyo spatial hero + explore)
  | 'LANDMARK'        // Zoomed into specific landmark
  | 'JOURNEY';        // Interactive route builder

export interface JourneyDestination {
  id: string;
  destination: Destination;
  order: number;
}

export interface Journey {
  id: string;
  title: string;
  createdAt: string;
  journeyDestinations: JourneyDestination[];
}
