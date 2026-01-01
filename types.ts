
export enum LocationType {
  FOREST = 'Forest',
  OCEAN = 'Ocean',
  CITY = 'City',
  ARCTIC = 'Arctic'
}

export interface ResourceState {
  energy: number;
  funds: number;
  seeds: number;
  recycledMaterials: number;
}

export interface WorldHealth {
  overall: number; // 0-100
  air: number;
  water: number;
  biodiversity: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  location: LocationType;
  options: EventOption[];
  imageUrl?: string;
}

export interface EventOption {
  label: string;
  description: string;
  energyCost: number;
  fundsCost: number;
  rewardPoints: number;
  impact: Partial<WorldHealth>;
  outcomeMessage: string;
}

export interface EducationalTip {
  title: string;
  content: string;
  source: string;
}

export interface GameState {
  day: number;
  resources: ResourceState;
  health: WorldHealth;
  location: LocationType;
  score: number;
  inventory: string[];
}
