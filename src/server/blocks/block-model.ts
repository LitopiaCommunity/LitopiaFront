/** A position in the block, in sixteenths: x to the right, y up, z to the left of the drawing. */
export type Point = [x: number, y: number, z: number];

/** A part of a texture, in pixels. */
export type Area = [x: number, y: number, width: number, height: number];

export interface Paint {
  /** Its path in the game: "block/stone". */
  texture: string;
  /** By default, the part that is at the same place as the face. */
  area?: Area;
  /** The color of a dye, for a texture drawn in white. */
  dye?: string;
  upsideDown?: boolean;
  /** On a flat image: where the texture goes, when it does not fill it. */
  at?: Area;
  /** Gives a dark background to the holes, as between the leaves. */
  isDense?: boolean;
}

/** The three faces that are seen, each with one or several layers. */
export interface Faces {
  top: Paint[];
  left: Paint[];
  right: Paint[];
}

export interface Box {
  from: Point;
  to: Point;
  faces: Faces;
  /** Leans the box towards the left of the drawing, in degrees. */
  tilt?: number;
}

/** What is drawn for a block: boxes, from the farthest to the closest, or a flat image. */
export type BlockModel = { boxes: Box[] } | { flat: Paint[] };

/** The textures that can be used. */
export interface TextureNames {
  has(texture: string): boolean;
  /** Part of the texture is empty: a plant, a rail, a ladder… */
  hasHoles(texture: string): boolean;
}
