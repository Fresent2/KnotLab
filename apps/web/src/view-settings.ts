export interface ViewSettings {
  grid: boolean;
  directions: boolean;
  arcs: boolean;
  mode: 'tube' | 'line';
  radius: number;
  color: string;
  samples: number;
}

export const DEFAULT_VIEW: ViewSettings = {
  grid: true, directions: true, arcs: false, mode: 'tube', radius: 0.15, color: '#9f85fa', samples: 25,
};
