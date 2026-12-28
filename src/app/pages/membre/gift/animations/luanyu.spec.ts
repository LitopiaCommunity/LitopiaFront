import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { FOLDS, ROOF_ON, SHUT, STORY, STOREYS_OUT } from './luanyu';
import { ROOF, STOREY } from './luanyu-props';

const { frames, props = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const drawnPoseAt = (onScreen: number) =>
  poseAt(frames, clock.at(onScreen).drawn);
const storeys = props.filter(({ model }) => model === STOREY);
const roof = props.find(({ model }) => model === ROOF)!;

describe('Le grate-ciel de Luanyu', () => {
  itHoldsItsKeyPoses(STORY, [
    'lifts-the-book',
    'just-as-planned',
    'one-more-floor',
    'lights-up',
    'someone-is-watching',
    'voila',
    'it-holds',
    'nothing-there',
    'nothing-happened',
  ]);

  it('garde ses coups vifs : le livre claqué, l’immeuble replié', () => {
    for (const [name, longest] of [
      ['slams-it', 0.2],
      ['folds-away', 0.35],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('pousse de plus en plus vite, un étage après l’autre', () => {
    const waits = STOREYS_OUT.slice(1).map(
      (at, rank) => clock.screenAt(at) - clock.screenAt(STOREYS_OUT[rank]),
    );
    waits.slice(1).forEach((wait, rank) => {
      expect(wait).toBeLessThan(waits[rank]);
    });
    // The first one leaves him the time to wonder, the last ones do not
    expect(waits[0]).toBeGreaterThan(0.8);
    expect(waits[waits.length - 1]).toBeLessThan(0.25);
  });

  it('ne le fait sursauter qu’une fois l’étage sorti', () => {
    for (const at of STOREYS_OUT) {
      expect(poseAt(frames, at).y).toBeCloseTo(0);
      expect(poseAt(frames, at + 0.08).y).toBeGreaterThan(2);
    }
  });

  it('le laisse se demander d’où sort l’étage, sans se figer', () => {
    const { start, end } = beatOf('where-from');
    expect(end - start).toBeGreaterThanOrEqual(0.7);
    // His head goes from one side to the other
    expect(drawnPoseAt(start).head[2]).toBeGreaterThan(0.1);
    expect(drawnPoseAt(end - 0.05).head[2]).toBeLessThan(-0.1);
  });

  it('sort le premier étage pendant qu’il regarde le visiteur', () => {
    const { turn, head } = poseAt(frames, STOREYS_OUT[0]);
    expect(Math.abs(turn + head[1])).toBeLessThan(0.2);
  });

  it('allume les étages du bas vers le haut, et il les suit des yeux', () => {
    const shadesAt = (moment: number) =>
      storeys.map(({ placeAt }) => placeAt(moment)!.shade!);
    expect(Math.max(...shadesAt(ROOF_ON))).toBe(0);
    const halfway = shadesAt(ROOF_ON + 0.42);
    expect(halfway[0]).toBe(1);
    expect(halfway[halfway.length - 1]).toBe(0);
    const { holdsFrom } = beatOf('lights-up');
    expect(drawnPoseAt(holdsFrom).head[0]).toBeLessThan(
      poseAt(frames, ROOF_ON + 0.2).head[0] - 0.7,
    );
    expect(roof.placeAt(clock.at(holdsFrom).drawn)!.shade).toBe(1);
  });

  it('laisse un silence avant de se replier, ni bref ni long', () => {
    const { holdsFrom } = beatOf('it-holds');
    const silence = clock.screenAt(FOLDS) - holdsFrom;
    expect(silence).toBeGreaterThanOrEqual(0.3);
    expect(silence).toBeLessThanOrEqual(0.5);
  });

  it('reste penché sur le vide, puis tombe d’un coup', () => {
    const { start } = beatOf('leans-on-nothing');
    const { end } = beatOf('nothing-there');
    // Nothing is left above the shop
    expect(roof.placeAt(clock.at(start).drawn)!.size).toBeCloseTo(0);
    for (let at = start; at < end; at += 1 / 60) {
      expect(drawnPoseAt(at).lean).toBeLessThan(-0.3);
      expect(drawnPoseAt(at).x).toBeCloseTo(-9);
    }
    expect(drawnPoseAt(end + 0.17).x).toBeGreaterThan(-5);
  });

  it('ne glisse jamais sur ses pieds : il fait un pas, ou il saute', () => {
    let slid = 0;
    for (let at = 0; at < clock.screenAt(SHUT); at += 1 / 60) {
      const [before, after] = [at, at + 1 / 60].map(drawnPoseAt);
      if (before.y < 0.05 && after.y < 0.05) {
        slid += Math.abs(after.x - before.x);
      }
    }
    expect(slid).toBeLessThan(1);
  });
});
