import { clamp } from './pose';

/**
 * A part of a story that is timed on its own: the run, the fall, the pose that must be read. It starts where the one
 * before ends. A cut is not seen when it is on a pose, at the moment of a keyframe.
 */
export interface Beat {
  /** Unique in its story: the bench shows it, and the tests name it. */
  name: string;
  /** Where it ends, in the seconds of the drawing: those of the keyframes, props, guests and bursts. */
  until: number;
  /** How long it takes on the screen, in seconds. By default, as long as it was drawn. */
  lasts?: number;
  /** Then everything stays as it is, that many seconds: the time to read, or to wait for the fall. */
  hold?: number;
}

/** How the drawing of a story is spread over time, without touching any of its keyframes. */
export interface StoryTiming {
  /** In order. What comes after the last one goes at the speed of the drawing. */
  beats?: readonly Beat[];
  /** Stretches all of it, holds included: 2 lasts twice as long. */
  tempo?: number;
}

/** A beat on the screen, in seconds from the start of the story. */
export interface TimedBeat {
  /** Null: after the last beat of the timing, or without any. */
  name: string | null;
  start: number;
  /** The drawing has reached the end of the beat: from there, it holds. */
  holdsFrom: number;
  end: number;
  /** In the seconds of the drawing. */
  from: number;
  until: number;
}

export interface StoryMoment {
  /** The second of the drawing that is on the screen. */
  drawn: number;
  beat: TimedBeat;
  /** From 0, the drawing moves, to 1, it has been held for a while: he should breathe. */
  stillness: number;
}

/** He starts to breathe, and stops before he moves again. */
const BREATH_FADE = 0.25;

/** From the seconds of the screen to those of the drawing, and back. */
export class StoryClock {
  readonly beats: readonly TimedBeat[];
  /** How long the story takes on the screen. */
  readonly seconds: number;

  constructor(
    drawnSeconds: number,
    { beats = [], tempo = 1 }: StoryTiming = {},
  ) {
    const timed: TimedBeat[] = [];
    let from = 0;
    let start = 0;
    const add = (
      beat: Pick<Beat, 'until' | 'lasts' | 'hold'>,
      name: string | null,
    ) => {
      const { until, lasts = until - from, hold = 0 } = beat;
      const holdsFrom = start + lasts * tempo;
      const end = holdsFrom + hold * tempo;
      timed.push({ name, start, holdsFrom, end, from, until });
      from = until;
      start = end;
    };
    for (const beat of beats) {
      add(beat, beat.name);
    }
    if (from < drawnSeconds || timed.length === 0) {
      add({ until: drawnSeconds }, null);
    }
    this.beats = timed;
    this.seconds = start;
  }

  /** What is on the screen at that second. */
  at(seconds: number): StoryMoment {
    const beat =
      this.beats.find(({ end }) => seconds < end) ??
      this.beats[this.beats.length - 1];
    const { start, holdsFrom, end, from, until } = beat;
    if (seconds >= holdsFrom) {
      const stillness = Math.min(seconds - holdsFrom, end - seconds);
      return {
        // Past the end, the drawing goes on: he is on his way back to rest
        drawn: until + Math.max(0, seconds - end),
        beat,
        stillness: clamp(stillness / BREATH_FADE, 0, 1),
      };
    }
    const part = (seconds - start) / (holdsFrom - start);
    return { drawn: from + part * (until - from), beat, stillness: 0 };
  }

  /** When that second of the drawing comes on the screen: before the hold, if there is one there. */
  screenAt(drawn: number): number {
    const beat = this.beats.find(({ until }) => drawn <= until);
    if (!beat) {
      const { until } = this.beats[this.beats.length - 1];
      return this.seconds + drawn - until;
    }
    const { start, holdsFrom, from, until } = beat;
    return until === from
      ? start
      : start + ((drawn - from) / (until - from)) * (holdsFrom - start);
  }
}
