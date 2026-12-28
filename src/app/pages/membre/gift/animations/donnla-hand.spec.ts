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

  it.each([0, 0.12, 0.34, 0.78, 1.38, 1.87, 2.06, 2.18, 3.98, 4.41, 4.6])(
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
