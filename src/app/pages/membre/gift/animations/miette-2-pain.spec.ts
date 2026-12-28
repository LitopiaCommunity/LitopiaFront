import { CanvasTexture, Group, type Object3D, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt as particleAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type { PropPlace } from '../../../../characters/animation/story';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { STORY } from './miette-2-pain';
import { ORBITING } from './miette-2-pain-orbs';
import {
  ARMOURS,
  BAR,
  BAR_STEPS,
  BURST_OF_LIGHT,
  EDGE,
  METALS,
  ORB,
  written,
} from './miette-2-pain-props';

const { frames, seconds, props = [] } = STORY.animation;

const tracksOf = (armour: number) => {
  const models = Object.values(ARMOURS[armour]);
  return props.filter(({ model }) => models.includes(model));
};
const piecesAt = (armour: number, moment: number) =>
  tracksOf(armour).flatMap(({ placeAt }) => placeAt(moment) ?? []);

/** Whole, still, and with nothing left of the others. */
const WHOLE = [1.2, 2.2, 3.3];

describe('Les trois armures de Miette', () => {
  it.each(WHOLE.map((moment, armour) => [armour, moment]))(
    'la numéro %i est complète à %f s',
    (armour, moment) => {
      const pieces = piecesAt(armour, moment);
      expect(pieces).toHaveLength(6);
      for (const { size } of pieces) {
        expect(size).toBeGreaterThanOrEqual(1);
        expect(size).toBeLessThan(1.1);
      }
    },
  );

  it('se chassent l’une l’autre, et laissent le costume à la fin', () => {
    expect(piecesAt(0, 0.05)).toHaveLength(0);
    expect(piecesAt(0, 2.4)).toHaveLength(0);
    expect(piecesAt(1, 3.2)).toHaveLength(0);
    expect(piecesAt(2, seconds - 0.1).every(({ size = 1 }) => size < 0.6)).toBe(
      true,
    );
  });

  it('suivent ses membres et sa tête dans tous leurs gestes', () => {
    const body = new CharacterBody(
      new CanvasTexture(document.createElement('canvas')),
      'classic',
    );
    const { chest, holders } = body;
    const hips = holders.waist;
    const legs = hips.children.filter((child) => child !== chest);
    const [rightLeg, leftLeg, , rightArm, leftArm, helmet] = tracksOf(2);
    // The same place, seen from the piece and from the body: ankles, hands, top of the head
    const attached = [
      { track: rightLeg, on: hips, height: -10, limb: legs[0], end: -10 },
      { track: leftLeg, on: hips, height: -10, limb: legs[1], end: -10 },
      { track: rightArm, on: chest, height: -9, limb: holders['right-hand'] },
      { track: leftArm, on: chest, height: -9, limb: holders['left-hand'] },
      { track: helmet, on: chest, height: 8, limb: holders.head, until: 3.6 },
    ];
    for (const moment of [2.88, 3.02, 3.19, 3.4, 3.6, 4]) {
      body.take(poseAt(frames, moment));
      for (const { track, on, height, limb, end = 0, until = 4 } of attached) {
        if (moment <= until) {
          const piece = seenAt(track.placeAt(moment)!, on, height);
          const skin = limb.localToWorld(new Vector3(0, end, 0));
          expect(piece.distanceTo(skin)).toBeLessThan(0.15);
        }
      }
    }
  });

  it('gardent le casque fermé à l’atterrissage, puis le relèvent sur son visage', () => {
    const helmet = tracksOf(2)[5];
    const [closed, raised] = [3.4, 4].map((moment) => {
      const { y, roll = 0 } = helmet.placeAt(moment)!;
      return { y, tilt: roll - poseAt(frames, moment).head[0] };
    });
    expect(closed.tilt).toBeCloseTo(0);
    expect(raised.tilt).toBeLessThan(-0.5);
    expect(raised.y).toBeGreaterThan(closed.y + 2);
  });

  it('ont un reflet violet qui avance, sur un métal qui reste reconnaissable', () => {
    const [first, second] = [3.3, 3.4].map(
      (moment) => piecesAt(2, moment)[0].shade,
    );
    expect(first).not.toBeCloseTo(second ?? 0);
    Object.values(METALS).forEach((metal, armour) => {
      for (const { colors, isLit } of ARMOURS[armour].torso.filter(
        ({ colors }) => colors.length > 1,
      )) {
        const bare = colors.filter((color) => metal.includes(color));
        expect(isLit ?? false).toBe(false);
        expect(bare.length).toBeGreaterThan(colors.length / 2);
        expect(bare.length).toBeLessThan(colors.length);
      }
    });
  });
});

describe('La netherite de Miette', () => {
  it('est presque noire, loin du fer et du diamant', () => {
    const lightest = (metal: keyof typeof METALS) =>
      Math.max(...METALS[metal].map(lightOf));
    expect(lightest('netherite')).toBeLessThan(45);
    expect(lightOf(METALS.iron[0])).toBeGreaterThan(120);
    expect(lightOf(METALS.diamond[0])).toBeGreaterThan(80);
  });

  it('le reste sous son voile violet, à part ses arêtes', () => {
    const colors = Object.values(ARMOURS[2])
      .flat()
      .filter(({ isLit, colors: [color] }) => !isLit && color !== EDGE)
      .flatMap((box) => box.colors);
    expect(Math.max(...colors.map(lightOf))).toBeLessThan(75);
    expect(lightOf(EDGE)).toBeLessThan(lightOf(METALS.iron[0]));
  });
});

describe('Les orbes de Miette', () => {
  const orbs = props.filter(({ model }) => model === ORB);
  const orbsAt = (moment: number) =>
    orbs.flatMap(({ placeAt }) => placeAt(moment) ?? []);

  it('sont de plus en plus nombreux, jusqu’au niveau 700', () => {
    const counts = [0.1, 0.8, 1.5, 2.1, 2.5, 3.19].map(
      (moment) => orbsAt(moment).length,
    );
    counts.slice(1).forEach((count, rank) => {
      expect(count).toBeGreaterThan(counts[rank]);
    });
    expect(counts.at(-1)).toBe(ORBITING);
  });

  it('tournent autour de lui, devant comme derrière', () => {
    const { x, y, z } = poseAt(frames, 3.19);
    const swarm = orbsAt(3.19);
    for (const orb of swarm) {
      const distance = Math.hypot(orb.x - x, orb.z - z);
      expect(distance).toBeGreaterThan(8);
      expect(distance).toBeLessThan(20);
      expect(orb.y - y).toBeGreaterThan(-2);
      expect(orb.y - y).toBeLessThan(27);
    }
    const inFront = swarm.filter((orb) => orb.z > z).length;
    expect(inFront).toBeGreaterThan(ORBITING / 3);
    expect(inFront).toBeLessThan((ORBITING * 2) / 3);
  });

  it('disparaissent tous d’un coup, avant qu’il se relève', () => {
    expect(orbsAt(3.3)).toHaveLength(ORBITING);
    expect(orbsAt(3.43)).toHaveLength(0);
  });

  // He plays again with other random numbers each time
  it.each([1, 5, 42, 97, 1234])(
    'le cachent devant tant que 700 s’affiche, puis plus du tout (tirage %i)',
    (seed) => {
      const veil = cast(
        STORY.animation.bursts ?? [],
        seededRandom(seed),
      ).filter(({ start, position: [, , z] }) => z > 10 && start > 2.4);
      const wholeAt = (moment: number) =>
        veil.filter((orb) => particleAt(orb, moment)?.size === orb.size).length;
      expect(wholeAt(2.6)).toBeLessThan(wholeAt(2.8));
      expect(wholeAt(2.8)).toBeLessThan(wholeAt(3.05));
      for (const moment of [3.19, 3.25, 3.3]) {
        expect(wholeAt(moment)).toBeGreaterThanOrEqual(40);
      }
      expect(veil.some((orb) => particleAt(orb, 3.46))).toBe(false);
    },
  );

  it('finissent dans un éclat bref, qui laisse voir son armure', () => {
    const rays = props.filter(({ model }) => model === BURST_OF_LIGHT);
    const lightAt = (moment: number) =>
      rays.flatMap(({ placeAt }) => placeAt(moment)?.size ?? []);
    expect(lightAt(3.3)).toHaveLength(0);
    expect(Math.max(...lightAt(3.4))).toBeGreaterThan(0.8);
    expect(lightAt(3.52)).toHaveLength(0);
  });
});

describe('Le niveau de Miette', () => {
  it('remplit sa barre jusqu’au niveau 700, puis la recommence', () => {
    const bar = props.find(({ model }) => model === BAR)!;
    const filled = (moment: number) => bar.placeAt(moment)?.shade ?? 0;
    expect(filled(0.05)).toBe(0);
    expect(filled(1.5)).toBeGreaterThan(filled(0.8));
    expect(filled(3.5)).toBe(BAR_STEPS);
    expect(filled(3.95)).toBeLessThan(1);
  });

  it('affiche 700 quand il atterrit, et rien d’autre', () => {
    const hundredsAt = (moment: number) =>
      [1, 2, 3, 4, 5, 6, 7].filter((hundred) =>
        props.some(
          ({ model, placeAt }) =>
            isWritten(model, `${hundred}`) && placeAt(moment) !== null,
        ),
      );
    expect(hundredsAt(0.2)).toEqual([1]);
    expect(hundredsAt(3.1)).toEqual([6]);
    expect(hundredsAt(3.3)).toEqual([7]);
    expect(hundredsAt(4.1)).toEqual([7]);
  });
});

/** The mean of its three channels, up to 255. */
function lightOf(color: number): number {
  return ((color >> 16) + ((color >> 8) & 255) + (color & 255)) / 3;
}

/** The same boxes at the same places: that text, whatever its colours. */
function isWritten(model: PropModel, text: string): boolean {
  const placesOf = (boxes: PropModel) =>
    JSON.stringify(boxes.map(({ at, size }) => [at, size]));
  return placesOf(model) === placesOf(written(text, 1.2, [0]));
}

/** Where a point of the piece is, at that height from its joint. */
function seenAt(place: PropPlace, holder: Object3D, height: number): Vector3 {
  const { x, y, z, turn = 0, roll = 0, spin = 0 } = place;
  const piece = new Group();
  piece.rotation.order = 'YXZ';
  piece.position.set(x, y, z);
  piece.rotation.set(roll, turn, spin);
  holder.add(piece);
  holder.updateWorldMatrix(true, true);
  const seen = piece.localToWorld(new Vector3(0, height, 0));
  holder.remove(piece);
  return seen;
}
