/**
 * Memory walk: which memorials to visit, and in what order.
 * The same rule as the website. Computed on the phone, so the visitor's
 * position is never sent anywhere.
 */

import { distanceKm } from './format';

type Point = { latitude: number; longitude: number };

export type Leg<T> = { stop: T; km: number };
export type Walk<T> = { legs: Leg<T>[]; km: number; minutes: number };

export const MAX_STOPS = 6;
const CANDIDATES = 12;
/** A walk stays local: it stops before a memorial that is a journey away. */
const MAX_LEG_KM = 25;
const WALK_KMH = 4.5;

export function planWalk<T extends { coordinates: Point }>(origin: Point, memorials: T[]): Walk<T> {
  const from = (here: Point) => (a: T, b: T) =>
    distanceKm(here, a.coordinates) - distanceKm(here, b.coordinates);
  let left = [...memorials].sort(from(origin)).slice(0, CANDIDATES);
  const legs: Leg<T>[] = [];
  let here = origin;
  let total = 0;

  while (left.length > 0 && legs.length < MAX_STOPS) {
    const [next, ...others] = left.sort(from(here));
    const km = distanceKm(here, next.coordinates);
    if (legs.length > 0 && km > MAX_LEG_KM) break;
    legs.push({ stop: next, km });
    total += km;
    here = next.coordinates;
    left = others;
  }
  return { legs, km: total, minutes: Math.max(1, Math.round((total / WALK_KMH) * 60)) };
}
