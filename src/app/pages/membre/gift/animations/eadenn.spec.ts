import { CanvasTexture, Euler, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type {
  DrawnPose,
  LimbAngles,
} from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './eadenn';
import {
  CATWALK_TURN,
  END,
  LEG,
  START,
  STEPS,
  strutting,
} from './eadenn-catwalk';
import {
  HEART_GLASSES,
  POSING_FOX,
  SITTING_FOX,
  WINKING_FOX,
} from './eadenn-props';

const { frames, props = [], bursts = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const lasting = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
const poseOnScreen = (onScreen: number) =>
  poseAt(frames, clock.at(onScreen).drawn);
const foxAt = (model: unknown, drawn: number, onScreen = drawn) =>
  props.find((prop) => prop.model === model)!.placeAt(drawn, onScreen)!;

/** The foot that does not carry her: how far along the catwalk, and how high. */
function freeFoot(step: number, part: number) {
  const pose: DrawnPose = strutting(step, part);
  const isRight = step % 2 === 0;
  const [free] = (isRight ? pose.rightLeg : pose.leftLeg)!;
  const [carrying] = (isRight ? pose.leftLeg : pose.rightLeg)!;
  const hips = LEG * Math.max(Math.cos(free), Math.cos(carrying));
  const foot = new Vector3(
    isRight ? -2 : 2,
    hips - LEG * Math.cos(free),
    -LEG * Math.sin(free),
  )
    .applyEuler(new Euler(0, pose.turn, pose.lean, 'ZYX'))
    .add(new Vector3(pose.x, pose.y, pose.z));
  return {
    along: foot.x * Math.sin(CATWALK_TURN) + foot.z * Math.cos(CATWALK_TURN),
    height: foot.y,
  };
}

describe('Le top model de l’atelier d’Eadenn', () => {
  itHoldsItsKeyPoses(STORY, [
    'glasses-on',
    'end-of-catwalk',
    'nobody',
    'gives-up',
    'sees-it',
    'charmed',
    'wears-them',
    'together',
    'wink',
  ]);

  it('va du bout du tapis jusqu’au devant de la scène', () => {
    const first = strutting(0, 0);
    const last = strutting(STEPS - 1, 1);
    expect([first.x, first.z]).toEqual([START.x, START.z]);
    expect(last.x).toBeCloseTo(END.x);
    expect(last.z).toBeCloseTo(END.z);
  });

  it('défile sans glisser : le pied qui la porte ne bouge pas', () => {
    // Along the catwalk, from where it starts
    const footAt = (step: number, part: number) => {
      const pose = strutting(step, part);
      const [forward]: LimbAngles =
        step % 2 === 0 ? pose.leftLeg! : pose.rightLeg!;
      const gone = (pose.x! - START.x) / Math.sin(CATWALK_TURN);
      return gone - LEG * Math.sin(forward);
    };
    for (let step = 0; step < STEPS; step++) {
      for (let part = 0; part <= 1; part += 0.05) {
        expect(footAt(step, part)).toBeCloseTo(footAt(step, 0));
      }
    }
  });

  it('pose son pied libre sans le faire patiner en arrière', () => {
    for (let step = 0; step < STEPS; step++) {
      let slid = 0;
      let before = freeFoot(step, 0);
      for (let part = 0.02; part <= 1; part += 0.02) {
        const foot = freeFoot(step, part);
        if (foot.height < 0.3) {
          slid += Math.max(0, before.along - foot.along);
        }
        before = foot;
      }
      expect(slid).toBeLessThan(0.5);
    }
  });

  it('prend le temps de marcher : un pas dure entre 0,4 et 0,6 seconde', () => {
    const step = lasting('catwalk') / STEPS;
    expect(step).toBeGreaterThan(0.4);
    expect(step).toBeLessThan(0.6);
  });

  it('cherche vraiment : près de trois secondes à regarder partout', () => {
    expect(beatOf('nobody').end - beatOf('looks-left').start).toBeGreaterThan(
      2.8,
    );
    const turnAt = (name: string) =>
      poseOnScreen(beatOf(name).holdsFrom).turn - 2 * Math.PI;
    expect(turnAt('looks-left')).toBeLessThan(-0.5);
    expect(turnAt('looks-right')).toBeGreaterThan(0.5);
    expect(turnAt('nobody')).toBeCloseTo(0);
  });

  it('parcourt le public du regard, la main immobile au-dessus des yeux', () => {
    for (const name of ['scans-left', 'scans-right']) {
      const { start, holdsFrom } = beatOf(name);
      const poses = Array.from({ length: 21 }, (_, rank) =>
        poseOnScreen(start + ((holdsFrom - start) * rank) / 20),
      );
      const heads = poses.map(({ head }) => head[1]);
      expect(Math.max(...heads) - Math.min(...heads)).toBeGreaterThan(0.6);
      const visor = name === 'scans-left' ? 'rightArm' : 'leftArm';
      expect(poses.at(-1)![visor]).toEqual(poses[0][visor]);
    }
  });

  it('renonce en détournant la tête, et ne voit pas le renard arriver', () => {
    for (const name of ['gives-up', 'fox-comes']) {
      const [, aside] = poseOnScreen(beatOf(name).holdsFrom).head;
      expect(aside).toBeLessThan(-0.4);
    }
    expect(poseOnScreen(beatOf('sees-it').holdsFrom).head[1]).toBeGreaterThan(
      0.8,
    );
  });

  it('laisse un silence sans renard ni poussière avant qu’il arrive', () => {
    const { until } = beatOf('gives-up');
    expect(foxAt(SITTING_FOX, until).size).toBe(0);
    expect(bursts.filter(({ at }) => Math.abs(at - until) < 1e-6)).toEqual([]);
  });

  it('garde ses gestes vifs : le bond, la surprise, le lancer, la pose', () => {
    for (const [name, longest] of [
      ['leaps', 0.4],
      ['startled', 0.3],
      ['throws', 0.12],
      ['flies', 0.14],
      ['together', 0.22],
      ['wink', 0.32],
    ] as const) {
      expect(lasting(name)).toBeLessThanOrEqual(longest);
    }
  });

  it('lance les lunettes de sa main, à toute vitesse jusqu’au renard', () => {
    const { until, holdsFrom, end } = beatOf('throws');
    const [, held, thrown] = props.filter(
      ({ model }) => model === HEART_GLASSES,
    );
    const body = new CharacterBody(new CanvasTexture(), 'slim');
    body.take(poseAt(frames, until));
    body.root.updateMatrixWorld(true);
    const { x, y, z } = held.placeAt(until - 1e-6)!;
    const inHerHand = body.holders['left-hand'].localToWorld(
      new Vector3(x, y, z),
    );
    const flyingAt = (onScreen: number) => {
      const place = thrown.placeAt(clock.at(onScreen).drawn)!;
      return new Vector3(place.x, place.y, place.z);
    };
    expect(flyingAt(holdsFrom).distanceTo(inHerHand)).toBeLessThan(1);
    const landed = beatOf('flies').holdsFrom;
    for (let at = end; at + 1 / 60 < landed; at += 1 / 60) {
      expect(flyingAt(at + 1 / 60).distanceTo(flyingAt(at))).toBeGreaterThan(
        2.3,
      );
    }
  });

  it('ne s’arrête jamais en l’air pendant le bond', () => {
    const { start, holdsFrom } = beatOf('leaps');
    for (let at = start; at < holdsFrom - 1 / 60; at += 1 / 60) {
      expect(poseOnScreen(at).x).toBeGreaterThan(poseOnScreen(at + 1 / 60).x);
    }
  });

  it('montre le renard assis, puis en pose, puis qui cligne : un seul à la fois', () => {
    const foxes = [SITTING_FOX, POSING_FOX, WINKING_FOX];
    const shownAt = (name: string) =>
      foxes.filter((fox) => foxAt(fox, beatOf(name).until).size! > 0.9);
    expect(shownAt('wears-them')).toEqual([SITTING_FOX]);
    expect(shownAt('together')).toEqual([POSING_FOX]);
    expect(shownAt('wink')).toEqual([WINKING_FOX]);
  });

  it('laisse respirer le renard pendant les tenues', () => {
    const { until, holdsFrom, end } = beatOf('wears-them');
    expect(foxAt(SITTING_FOX, until, holdsFrom).spin).not.toBeCloseTo(
      foxAt(SITTING_FOX, until, end).spin!,
      3,
    );
  });
});
