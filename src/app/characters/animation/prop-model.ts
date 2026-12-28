/** A box of a prop, that stands on the ground of the prop: lengths in pixels of a skin. */
export interface PropBox {
  /** The middle of its bottom. */
  at: readonly [x: number, y: number, z: number];
  size: readonly [width: number, height: number, depth: number];
  /** Several colours: the shade of the prop goes from one to the next. */
  colors: readonly [number, ...number[]];
  /** It gives light: the shadows do not touch it. */
  isLit?: boolean;
}

/** What a character uses, all in boxes. Its front looks towards +z. */
export type PropModel = readonly PropBox[];
