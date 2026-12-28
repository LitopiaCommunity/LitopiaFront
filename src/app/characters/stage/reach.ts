import { Box3, Mesh, Object3D } from 'three';

/** How far something goes on each side of the feet, in pixels of a skin. */
export interface Reach {
  left: number;
  right: number;
}

/** Between two looks at an animation: nothing moves much in the meantime. */
const STEP = 1 / 20;

/** What an animation takes on each side, from its start to its end. `show` puts one moment of it in `root`. */
export function reachOf(
  root: Object3D,
  seconds: number,
  show: (moment: number) => void,
): Reach {
  const reach = { left: 0, right: 0 };
  const box = new Box3();
  for (let moment = 0; moment < seconds; moment += STEP) {
    show(moment);
    root.updateMatrixWorld(true);
    root.traverseVisible((object) => {
      if (object instanceof Mesh) {
        const { geometry, matrixWorld } = object;
        if (!geometry.boundingBox) {
          geometry.computeBoundingBox();
        }
        box.copy(geometry.boundingBox).applyMatrix4(matrixWorld);
        reach.left = Math.max(reach.left, root.position.x - box.min.x);
        reach.right = Math.max(reach.right, box.max.x - root.position.x);
      }
    });
  }
  return {
    left: reach.left / root.scale.x,
    right: reach.right / root.scale.x,
  };
}

/** How much to move what stands at `x` for it to fit between 0 and `width`: zero when it already does. */
export function slideInto(width: number, x: number, reach: Reach): number {
  const cutOnTheLeft = Math.max(0, reach.left - x);
  const cutOnTheRight = Math.max(0, x + reach.right - width);
  return cutOnTheLeft - cutOnTheRight;
}
