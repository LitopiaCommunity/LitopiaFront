/** How a picture is enlarged: `x` and `y` move its centre, in pixels, from the centre of the stage. */
export interface Zoom {
  scale: number;
  x: number;
  y: number;
}

/** In pixels, from the centre of the stage. */
export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export const WHOLE: Zoom = { scale: 1, x: 0, y: 0 };

/** Even a small picture can be looked at closely. */
const MAX_SCALE = 8;
/** What a double click does, at least. */
const CLOSER = 2.5;

/** The size of a picture that is shown whole, as large as its stage allows. */
export function fitted(picture: Size, stage: Size): Size {
  const scale = Math.min(
    stage.width / picture.width,
    stage.height / picture.height,
  );
  return { width: picture.width * scale, height: picture.height * scale };
}

/** No empty band between the picture and the edge of the stage, unless it is too small to reach it. */
export function bounded(zoom: Zoom, whole: Size, stage: Size): Zoom {
  const scale = Math.min(MAX_SCALE, zoom.scale);
  if (scale <= 1.01) {
    return WHOLE;
  }
  const farX = Math.max(0, (whole.width * scale - stage.width) / 2);
  const farY = Math.max(0, (whole.height * scale - stage.height) / 2);
  return {
    scale,
    x: Math.min(farX, Math.max(-farX, zoom.x)),
    y: Math.min(farY, Math.max(-farY, zoom.y)),
  };
}

/** What is under this point stays under it. */
export function zoomedAt(point: Point, zoom: Zoom, scale: number): Zoom {
  const target = Math.min(MAX_SCALE, Math.max(1, scale));
  const ratio = target / zoom.scale;
  return {
    scale: target,
    x: point.x - (point.x - zoom.x) * ratio,
    y: point.y - (point.y - zoom.y) * ratio,
  };
}

/** For a double click: close enough to fill the stage, when the picture is a long strip. */
export function closerScale(whole: Size, stage: Size): number {
  return Math.min(
    MAX_SCALE,
    Math.max(CLOSER, stage.width / whole.width, stage.height / whole.height),
  );
}

export function isInside({ x, y }: Point, zoom: Zoom, whole: Size): boolean {
  return (
    Math.abs(x - zoom.x) <= (whole.width * zoom.scale) / 2 &&
    Math.abs(y - zoom.y) <= (whole.height * zoom.scale) / 2
  );
}
