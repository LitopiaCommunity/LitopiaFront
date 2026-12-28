import { CanvasTexture, Object3D, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { STORY } from './donnla';
import { during } from './donnla-beats';
import { leftHandOf } from './donnla-hand';
import { HEAD } from './donnla-props';

describe('La main de Donnla', () => {
  const body = new CharacterBody(
    new CanvasTexture(document.createElement('canvas')),
    'classic',
  );

  it.each([0, 0.2, 1, 2.1, 3.7, 6.2, 7.2, 9.6, 10.9, 14.2, 15.6])(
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

  /** How far the head of the raptor goes into his, in pixels: less than half of one is a touch. */
  const overlapAt = (seconds: number) => {
    body.take(poseAt(STORY.animation.frames, seconds));
    const { placeAt } = STORY.animation.props!.find(
      ({ model, on }) => model === HEAD && !on,
    )!;
    const { x = 0, y = 0, z = 0, ...angles } = placeAt(seconds)!;
    const head = new Object3D();
    head.rotation.order = 'YXZ';
    head.position.set(x, y, z);
    head.rotation.set(angles.roll ?? 0, angles.turn ?? 0, angles.spin ?? 0);
    head.scale.setScalar(angles.size ?? 1);
    head.updateMatrixWorld();
    const parts = [0, 0.25, 0.5, 0.75, 1];
    const depths = HEAD.slice(0, 2).flatMap(({ at, size }) =>
      parts.flatMap((right) =>
        parts.flatMap((up) =>
          parts.map((front) => {
            const point = body.holders.head.worldToLocal(
              head.localToWorld(
                new Vector3(
                  at[0] + (right - 0.5) * size[0],
                  at[1] + up * size[1],
                  at[2] + (front - 0.5) * size[2],
                ),
              ),
            );
            // The top of his head is the origin of what he wears
            return Math.min(
              4 - Math.abs(point.x),
              4 - Math.abs(point.z),
              4 - Math.abs(point.y + 4),
            );
          }),
        ),
      ),
    );
    return Math.max(0, ...depths);
  };

  it('laisse la place à la tête du raptor, d’une épaule à l’autre', () => {
    const until = during('gives-up');
    for (let at = during('reads-with-him', 0.3); at < until; at += 1 / 60) {
      expect(overlapAt(at)).toBeLessThan(0.5);
    }
  });
});
