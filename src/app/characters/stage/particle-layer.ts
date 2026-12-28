import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Points,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
} from 'three';
import { ParticleDrawing } from '../animation/particle-drawings';
import { Particle, placeAt } from '../animation/particles';
import { createContext } from './body/skin-canvas';
import { pixelTexture } from './pixel-texture';

/** All the characters together: what comes after is not drawn. */
const MOST = 512;
const DRAWING = 8;
/** Different drawings on the stage: more would not be drawn. */
const MOST_DRAWINGS = 32;
/** Their drawing cannot be smaller than its own pixels: below this, they are gone. */
const SMALLEST_PART = 0.2;
/** The light of the pixels of a drawing, from the shadow to the light. */
const LIGHTS = [0, 0.5, 0.68, 0.86, 1];

const VERTEX = `
  attribute vec3 tint;
  attribute vec2 look;
  uniform float pixelSize;
  uniform vec2 canvas;
  varying vec3 vTint;
  varying float vShape;
  void main() {
    vTint = tint;
    vShape = look.y;
    vec4 place = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 middle = canvas * 0.5;
    gl_Position = vec4((floor((place.xy + 1.0) * middle) / middle) - 1.0, place.zw);
    // Whole pixels only, for sharp drawings: 8, 16, 24…
    gl_PointSize = max(1.0, floor(look.x * pixelSize / 8.0 + 0.4)) * 8.0;
  }
`;
/** No half-transparent pixel: they are as sharp as the skins. */
const FRAGMENT = `
  uniform sampler2D sheet;
  uniform float shapes;
  varying vec3 vTint;
  varying float vShape;
  void main() {
    vec4 drawn = texture2D(sheet, vec2((vShape + gl_PointCoord.x) / shapes, gl_PointCoord.y));
    if (drawn.a < 0.5) discard;
    gl_FragColor = vec4(vTint * drawn.r, 1.0);
  }
`;

/** Every particle of the row, in one object. They are written again at each image. */
export class ParticleLayer {
  readonly points: Points<BufferGeometry, ShaderMaterial>;
  private readonly positions = attribute(3);
  private readonly tints = attribute(3);
  /** Their size, then the cell of their drawing. */
  private readonly looks = attribute(2);
  private readonly pen = createContext(DRAWING * MOST_DRAWINGS, DRAWING);
  private readonly sheet = pixelTexture(this.pen.canvas);
  /** Where each one is on the sheet, from the first time that it is used. */
  private readonly cells = new Map<ParticleDrawing, number>();
  private readonly color = new Color();
  private count = 0;

  constructor() {
    this.sheet.colorSpace = '';
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('tint', this.tints);
    geometry.setAttribute('look', this.looks);
    const material = new ShaderMaterial({
      uniforms: {
        sheet: { value: this.sheet },
        shapes: { value: MOST_DRAWINGS },
        pixelSize: { value: 1 },
        canvas: { value: new Vector2(1, 1) },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
    });
    this.points = new Points(geometry, material);
    this.points.frustumCulled = false;
  }

  /** In pixels of the canvas; `pixelSize`: the size of a pixel of a skin. */
  resize(width: number, height: number, pixelSize: number) {
    const { uniforms } = this.points.material;
    uniforms['pixelSize'].value = pixelSize;
    (uniforms['canvas'].value as Vector2).set(width, height);
  }

  clear() {
    this.count = 0;
  }

  /** Those that fly at that second, around a character; `part`: what is left of their size. */
  add(
    particles: readonly Particle[],
    seconds: number,
    around: { x: number; y: number; z: number },
    part = 1,
  ) {
    if (part < SMALLEST_PART) {
      return;
    }
    for (const particle of particles) {
      const place = placeAt(particle, seconds);
      const cell = place ? this.cellOf(particle.drawing) : MOST_DRAWINGS;
      if (place && cell < MOST_DRAWINGS && this.count < MOST) {
        const { count } = this;
        // As written in the drawing, not as three.js computes its lights
        this.color.setHex(particle.color).getRGB(rgb, SRGBColorSpace);
        this.positions.setXYZ(
          count,
          around.x + place.x,
          around.y + place.y,
          around.z + place.z,
        );
        this.tints.setXYZ(count, rgb.r, rgb.g, rgb.b);
        this.looks.setXY(count, place.size * part, cell);
        this.count++;
      }
    }
  }

  /** To be called once they are all added. */
  update() {
    this.points.geometry.setDrawRange(0, this.count);
    for (const changed of [this.positions, this.tints, this.looks]) {
      changed.needsUpdate = true;
    }
  }

  dispose() {
    this.points.geometry.dispose();
    this.points.material.dispose();
    this.sheet.dispose();
  }

  private cellOf(drawing: ParticleDrawing): number {
    let cell = this.cells.get(drawing);
    if (cell === undefined) {
      cell = this.cells.size;
      this.cells.set(drawing, cell);
      this.draw(drawing, cell);
    }
    return cell;
  }

  private draw(drawing: ParticleDrawing, cell: number) {
    drawing.forEach((line, y) => {
      [...line].forEach((pixel, x) => {
        if (pixel !== '.') {
          const light = Math.round(LIGHTS[Number(pixel)] * 255);
          this.pen.fillStyle = `rgb(${light} ${light} ${light})`;
          this.pen.fillRect(cell * DRAWING + x, y, 1, 1);
        }
      });
    });
    this.sheet.needsUpdate = true;
  }
}

const rgb = { r: 0, g: 0, b: 0 };

function attribute(size: number): BufferAttribute {
  const created = new BufferAttribute(new Float32Array(MOST * size), size);
  return created.setUsage(DynamicDrawUsage);
}
