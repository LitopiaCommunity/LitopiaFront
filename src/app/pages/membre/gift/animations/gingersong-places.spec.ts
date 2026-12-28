import { CanvasTexture, Vector3 } from 'three';
import { complete, type Pose } from '../../../../characters/animation/pose';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { fromChest, fromHead, rightHandOf } from './gingersong-places';

const POSES: Pose[] = [
  complete({}),
  complete({
    turn: 0.9,
    lean: -0.2,
    bend: 0.3,
    x: 3,
    y: 2,
    z: -1,
    rightArm: [-1.6, -0.9],
    rightLeg: [-0.8, -0.4],
    leftLeg: [-0.5, 0.2],
    head: [0.2, 0.6, -0.15],
  }),
];

describe('Les repères de GingerSong', () => {
  it.each(POSES)('suivent son corps, comme la scène le dessine', (pose) => {
    const texture = new CanvasTexture(document.createElement('canvas'));
    const body = new CharacterBody(texture, 'classic');
    body.take(pose);
    body.root.updateMatrixWorld(true);
    const { holders } = body;
    const drawn = (holder: keyof typeof holders) =>
      holders[holder].getWorldPosition(new Vector3()).toArray();

    const pairs = [
      [rightHandOf(pose), drawn('right-hand')],
      [fromHead(pose, [0, 8, 0]), drawn('head')],
      [fromChest(pose, [0, 0, 0]), drawn('chest')],
    ] as const;
    for (const [computed, expected] of pairs) {
      computed.forEach((value, axis) => {
        expect(value).toBeCloseTo(expected[axis]);
      });
    }
  });
});
