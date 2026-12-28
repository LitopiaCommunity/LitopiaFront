import { progress } from '../keyframes';
import { clamp } from '../pose';

/** The time that a prop takes to appear, then to go away. */
const APPEARING = 0.2;
const LEAVING = 0.22;

/** The size of a prop that is there between two moments: it pops up, then shrinks away. */
export function sizeBetween(seconds: number, from: number, to: number): number {
  const shown =
    progress(seconds, from, from + APPEARING, 'snap') -
    progress(seconds, to - LEAVING, to);
  return Math.max(0, shown);
}

/** From 0 up to 1, then back to 0, as what is thrown into the air. */
export function arc(seconds: number, from: number, to: number): number {
  const part = clamp((seconds - from) / (to - from), 0, 1);
  return 4 * part * (1 - part);
}

/** 1 at that moment, 0 a little before and a little after: a flash, a shock. */
export function pulse(seconds: number, at: number, width = 0.2): number {
  return Math.max(0, 1 - Math.abs(seconds - at) / width);
}
