import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import { STORY } from './shaevelgo';
import {
  blocksAt,
  CROSSINGS,
  MILLION,
  onRoad,
  passingAt,
  road,
  roadLeft,
  RUN_X,
  START,
  STOPPED,
} from './shaevelgo-journey';
import { pilgrims } from './shaevelgo-pilgrims';
import { portal } from './shaevelgo-portal';
import { COUNTER_CASE } from './shaevelgo-props';

describe('Le million de blocs de Shaevelgo', () => {
  itLeavesTimeToRead(STORY, { text: '999 999', from: STOPPED, until: MILLION });
  itLeavesTimeToRead(STORY, { text: '1 000 000', from: MILLION, until: 2.6 });
  itLeavesTimeToRead(STORY, {
    text: '1 Millions de Blocks',
    from: 2.94,
    until: 3.88,
  });
  itHoldsItsKeyPoses(STORY, [
    'one-is-missing',
    'reads-it',
    'who-is-it',
    'lifts-the-sign',
    'so-proud',
  ]);

  const { frames, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;

  it('va vite quand il bouge : la course, le freinage et les coups', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    // The hold in the first portal is part of the run
    expect(beatOf('desert').end - beatOf('meadow').start).toBeLessThan(1.75);
    expect(lasting('brakes')).toBeLessThan(0.3);
    expect(lasting('last-step')).toBeLessThan(0.35);
    expect(lasting('plants-it')).toBeLessThan(0.15);
    expect(lasting('behind-him')).toBeLessThan(0.2);
  });

  it.each([
    ['le dernier pas', 'last-step', 9],
    ['la fête', 'together', 8],
  ])('décolle d’un coup : %s', (_what, name, images) => {
    const { start } = beatOf(name);
    // What he climbs from one image to the next, at 60 Hz
    const climbs = Array.from({ length: images }, (_unused, image) => {
      const heightAt = (count: number) =>
        poseAt(frames, clock.at(start + count / 60).drawn).y;
      return heightAt(image + 1) - heightAt(image);
    });
    const fastest = Math.max(...climbs);
    expect(climbs.indexOf(fastest)).toBeLessThan(3);
    expect(fastest).toBeGreaterThan(1.5);
  });

  it('laisse un silence avant la chute, ni bref ni long, et s’y rengorge', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.5);
    const chestAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).bend;
    expect(chestAt(end)).toBeLessThan(chestAt(start) - 0.1);
  });

  it('les pèlerins se regardent avant de crier, puis font face', () => {
    const headsAt = (seconds: number) =>
      pilgrims({ thud: 3, up: 3.3, gone: 4.4 }).map(
        ({ poseAt }) => poseAt(seconds)!.head[1],
      );
    const [left, right] = headsAt(3.24);
    expect(left).toBeGreaterThan(0.5);
    expect(right).toBeLessThan(-0.5);
    headsAt(3.3).forEach((turn) => expect(turn).toBeCloseTo(0));
  });

  it('laisse dormir les pèlerins pendant les tenues', () => {
    const places = (seconds: number, onScreen: number) =>
      STORY.animation.props!.map(
        ({ placeAt }) => placeAt(seconds, onScreen)?.y ?? null,
      );
    const [first, later] = [4.3, 4.6].map((onScreen) => places(1.95, onScreen));
    expect(later.filter((y, rank) => y !== first[rank])).toHaveLength(2);
  });

  it('compte de plus en plus haut, et cale à un bloc du but', () => {
    expect(blocksAt(START)).toBe(0);
    let last = 0;
    for (let seconds = START; seconds < MILLION; seconds += 1 / 60) {
      expect(blocksAt(seconds)).toBeGreaterThanOrEqual(last);
      last = blocksAt(seconds);
    }
    expect(blocksAt(STOPPED)).toBe(999_999);
    expect(last).toBe(999_999);
    expect(blocksAt(MILLION)).toBe(1_000_000);
  });

  it('laisse le million à sa pleine taille, le temps de le lire', () => {
    const [{ placeAt }] = STORY.animation.props!.filter(
      ({ model }) => model === COUNTER_CASE,
    );
    const sizeAt = (seconds: number) => placeAt(seconds)?.size ?? 0;
    // Before the million, nothing gives it away
    expect(sizeAt(MILLION - 0.01)).toBeCloseTo(sizeAt(STOPPED));
    expect(sizeAt(MILLION + 0.12)).toBeGreaterThan(sizeAt(STOPPED));
    expect(sizeAt(MILLION + 0.35)).toBeCloseTo(sizeAt(MILLION + 0.12));
  });

  it('arrête la route là où il s’arrête', () => {
    expect(roadLeft(0)).toBeGreaterThan(120);
    expect(roadLeft(STOPPED)).toBeCloseTo(0);
    expect(roadLeft(STOPPED + 1)).toBeCloseTo(0);
    expect(onRoad(0)).toBe(1);
    expect(onRoad(-40)).toBe(0);
  });

  it('trouve deux pèlerins déjà sur place, qui n’étaient pas au départ', () => {
    const both = pilgrims({ thud: 3, up: 3.3, gone: 4.4 });
    expect(both.map(({ mcUuid }) => mcUuid)).toEqual([
      'ff6016e6-1ceb-4f99-b437-a55653b46c38',
      '0d3c0aa5-cdef-42fc-8f1a-64cdd692ac7c',
    ]);
    for (const { poseAt } of both) {
      expect(poseAt(START)).toBeNull();
      // Seated, then on their feet, facing the visitor
      expect(poseAt(STOPPED)?.rightLeg[0]).toBeCloseTo(-Math.PI / 2);
      expect(poseAt(4)?.rightLeg[0]).toBeCloseTo(0);
      expect(Math.cos(poseAt(4)!.turn)).toBeCloseTo(1);
      expect(poseAt(4.4)).toBeNull();
    }
  });

  it('ne lève qu’un bras entre les deux têtes', () => {
    const [chaton, dreidro] = pilgrims({ thud: 3, up: 3.3, gone: 4.4 });
    for (let seconds = 3.6; seconds < 4.2; seconds += 1 / 60) {
      const [left, right] = [chaton, dreidro].map(({ poseAt }) =>
        poseAt(seconds)!,
      );
      expect(left.leftArm[0]).toBeLessThan(-2.5);
      expect(right.rightArm[0]).toBeGreaterThan(-0.5);
      // The other ones wave wide open
      expect(left.rightArm[0]).toBeLessThan(-2.5);
      expect(right.leftArm[0]).toBeLessThan(-2.5);
    }
  });

  it('ne recule jamais, même retenu par le voile d’un portail', () => {
    for (let seconds = 0; seconds < STOPPED; seconds += 1 / 60) {
      expect(roadLeft(seconds + 1 / 60)).toBeLessThanOrEqual(roadLeft(seconds));
    }
  });

  it('passe chaque portail au moment où le sol change', () => {
    const slabs = road();
    const groundAt = (seconds: number) =>
      slabs
        .filter(({ placeAt }) => {
          const x = placeAt(seconds)?.x;
          return x !== undefined && Math.abs(x - RUN_X) <= 4;
        })
        .map(({ model }) => model[1].colors[0]);
    const lands = [0.3, 0.8, 1.2].map((seconds) => groundAt(seconds)[0]);
    expect(new Set(lands).size).toBe(3);
    CROSSINGS.forEach((at, rank) => {
      expect(passingAt(at, at)).toBeCloseTo(RUN_X);
      expect(groundAt(at - 0.01)).toContain(lands[rank]);
      expect(groundAt(at + 0.02)).toContain(lands[rank + 1]);
    });
  });

  it('ne montre jamais deux portails à la fois en grand', () => {
    const frames = CROSSINGS.map((at) => portal(at)[0]);
    for (let seconds = 0; seconds < STOPPED; seconds += 1 / 60) {
      const large = frames.filter(
        ({ placeAt }) => (placeAt(seconds)?.size ?? 0) > 0.7,
      );
      expect(large.length).toBeLessThan(2);
    }
  });

  it('range toute la scène avant la fin', () => {
    const { props, guests, seconds } = STORY.animation;
    const left = props!.filter(({ placeAt }) => {
      const place = placeAt(seconds - 0.05);
      return place !== null && place.size !== 0;
    });
    expect(left).toEqual([]);
    expect(guests!.map(({ poseAt }) => poseAt(seconds - 0.05))).toEqual([
      null,
      null,
    ]);
  });
});
