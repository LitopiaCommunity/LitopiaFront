import { CanvasTexture, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { STORY } from './donnla';
import { leftHandOf } from './donnla-hand';

describe('La main de Donnla', () => {
  const body = new CharacterBody(
    new CanvasTexture(document.createElement('canvas')),
    'classic',
  );

  it.each([0, 0.2, 1, 2.1, 3.7, 6.2, 7.2, 9.6, 10.9, 13.8, 15.2])(
    'est là où son corps la met, à %s s',
    (seconds) => {
      const pose = poseAt(STORY.animation.frames, seconds);
      body.take(pose);
      const hand = body.holders['left-hand'].getWorldPosition(new Vector3());
      leftHandOf(pose).forEach((value, axis) =>
        expect(value).toBeCloseTo(hand.getComponent(axis)),
      );
    },
  );
});
