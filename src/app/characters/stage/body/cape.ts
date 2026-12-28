import { CanvasTexture, Group, Mesh, MeshLambertMaterial } from 'three';
import {
  BodyMotion,
  CAPE_AT_REST,
  CAPE_STRIPS,
  capeBends,
  moveCape,
} from '../../animation/cape-motion';
import { dress, skinBox } from './skin-box';
import { CAPE_REGION, faceAreas, FaceArea, SkinRegion } from './skin-regions';

/** Behind the chest and the jacket that covers it. */
const BEHIND = -2.35;
const SHOULDERS = 12;

/** The cape of a player, hung on his shoulders. */
export class Cape {
  readonly root = new Group();
  private readonly strips: Group[] = [];
  private state = CAPE_AT_REST;

  constructor(
    texture: CanvasTexture,
    private readonly phase: number,
  ) {
    const material = new MeshLambertMaterial({ map: texture });
    const [u, v, width, height, depth] = CAPE_REGION;
    const stripHeight = height / CAPE_STRIPS;
    let parent = this.root;
    this.root.position.set(0, SHOULDERS, BEHIND);
    for (let rank = 0; rank < CAPE_STRIPS; rank++) {
      const joint = new Group();
      joint.position.y = rank === 0 ? 0 : -stripHeight;
      const region: SkinRegion = [u, v, width, stripHeight, depth];
      const box = skinBox(region, [64, 32]);
      dress(box, stripAreas(rank * stripHeight, stripHeight), 64, 32);
      const strip = new Mesh(box, material);
      strip.position.set(0, -stripHeight / 2, -depth / 2);
      // The picture of a cape shows its outer side first: it is hung back to front
      strip.rotation.y = Math.PI;
      joint.add(strip);
      parent.add(joint);
      this.strips.push(joint);
      parent = joint;
    }
  }

  move(motion: BodyMotion, seconds: number, elapsed: number) {
    this.state = moveCape(this.state, motion, elapsed);
    const bends = capeBends(this.state, seconds, this.phase);
    this.strips.forEach((strip, rank) => {
      strip.rotation.x = bends[rank];
      strip.rotation.z = this.state.sway / CAPE_STRIPS;
    });
  }
}

/** The faces of a strip: its sides come from its own height in the picture of the whole cape. */
function stripAreas(from: number, height: number): FaceArea[] {
  return faceAreas(CAPE_REGION).map(([x, y, width, faceHeight], face) =>
    face === 2 || face === 3
      ? [x, y, width, faceHeight]
      : [x, y + from, width, height],
  );
}
