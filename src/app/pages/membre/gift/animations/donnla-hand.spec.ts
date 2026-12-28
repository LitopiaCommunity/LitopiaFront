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

  it.each([0, 0.12, 0.34, 1.08, 1.48, 1.62, 3.42, 3.85, 4])(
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
