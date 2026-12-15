import { IntervalBase } from './workout-types';

export interface SwimInterval extends IntervalBase {
  unit: 'distance';
  distance: number;
  duration?: string;
} 