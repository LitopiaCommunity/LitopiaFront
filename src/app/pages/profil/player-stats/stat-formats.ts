const WHOLE = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const PRECISE = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const ROUGH = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const CM_PER_METER = 100;
const CM_PER_KM = 100_000;
const TICKS_PER_SECOND = 20;
export const TICKS_PER_HOUR = TICKS_PER_SECOND * 3600;

/** A big number and its unit, written smaller. */
export interface Measure {
  value: string;
  unit: string;
}

export function formatCount(value: number): string {
  return WHOLE.format(value);
}

export function measureCount(value: number): Measure {
  return { value: formatCount(value), unit: '' };
}

/** Two decimals of a kilometer: ten meters, enough to see a walking player move forward. */
export function measureDistance(distanceCm: number): Measure {
  return distanceCm < CM_PER_KM
    ? { value: WHOLE.format(distanceCm / CM_PER_METER), unit: 'm' }
    : { value: PRECISE.format(distanceCm / CM_PER_KM), unit: 'km' };
}

export function formatDistance(distanceCm: number): string {
  const { value, unit } = measureDistance(distanceCm);
  return `${value} ${unit}`;
}

export function formatRoughDistance(distanceCm: number): string {
  return distanceCm < CM_PER_KM
    ? formatDistance(distanceCm)
    : `${ROUGH.format(distanceCm / CM_PER_KM)} km`;
}

/** Hours and minutes, with the seconds for a player who is in the game. */
export function measurePlayTime(ticks: number, withSeconds: boolean): Measure[] {
  const totalSeconds = Math.floor(ticks / TICKS_PER_SECOND);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const measures = [
    { value: WHOLE.format(hours), unit: 'h' },
    { value: twoDigits(minutes), unit: 'min' },
  ];
  if (withSeconds) {
    measures.push({ value: twoDigits(totalSeconds % 60), unit: 's' });
  }
  return measures;
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
