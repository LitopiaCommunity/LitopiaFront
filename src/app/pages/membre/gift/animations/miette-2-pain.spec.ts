import { CanvasTexture, Group, type Object3D, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt as particleAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type { PropPlace } from '../../../../characters/animation/story';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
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

const { frames, seconds, timing, props = [] } = STORY.animation;
const clock = new StoryClock(seconds, timing);
/** He lands at 700, takes all the orbs, then the bar empties. */
const LANDS = 6.13;
const ABSORBED = 6.55;
const EMPTIES = 7.52;

const tracksOf = (armour: number) => {
  const models = Object.values(ARMOURS[armour]);
  return props.filter(({ model }) => models.includes(model));
};
const piecesAt = (armour: number, moment: number) =>
  tracksOf(armour).flatMap(({ placeAt }) => placeAt(moment) ?? []);

/** Whole, still, and with nothing left of the others. */
const WHOLE = [2.6, 4.3, 5.7];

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
    expect(piecesAt(0, 4.6)).toHaveLength(0);
    expect(piecesAt(1, 6)).toHaveLength(0);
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
      { track: helmet, on: chest, height: 8, limb: holders.head, until: 7.2 },
    ];
    for (const moment of [5.6, 5.98, LANDS, 6.7, 7.2, 8.2]) {
      body.take(poseAt(frames, moment));
      for (const { track, on, height, limb, end = 0, until = 9 } of attached) {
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
    const [closed, raised] = [7, 8].map((moment) => {
      const { y, roll = 0 } = helmet.placeAt(moment)!;
      return { y, tilt: roll - poseAt(frames, moment).head[0] };
    });
    expect(closed.tilt).toBeCloseTo(0);
    expect(raised.tilt).toBeLessThan(-0.5);
    expect(raised.y).toBeGreaterThan(closed.y + 2);
  });

  it('ont un reflet violet qui avance, sur un métal qui reste reconnaissable', () => {
    const [first, second] = [6.9, 7].map(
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
    const counts = [0.1, 1.5, 2.8, 4, 5, LANDS].map(
      (moment) => orbsAt(moment).length,
    );
    counts.slice(1).forEach((count, rank) => {
      expect(count).toBeGreaterThan(counts[rank]);
    });
    expect(counts.at(-1)).toBe(ORBITING);
  });

  it('tournent autour de lui, devant comme derrière', () => {
    const { x, y, z } = poseAt(frames, LANDS);
    const swarm = orbsAt(LANDS);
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
    expect(orbsAt(ABSORBED - 0.01)).toHaveLength(ORBITING);
    expect(orbsAt(ABSORBED + 0.12)).toHaveLength(0);
  });

  // He plays again with other random numbers each time
  it.each([1, 5, 42, 97, 1234])(
    'le cachent devant tant que 700 s’affiche, puis plus du tout (tirage %i)',
    (seed) => {
      // The stage starts them by the clock: they live in the seconds of the screen
      const bursts = (STORY.animation.bursts ?? []).map((burst) => ({
        ...burst,
        at: clock.screenAt(burst.at),
      }));
      const veil = cast(bursts, seededRandom(seed)).filter(
        ({ start, position: [, , z] }) =>
          z > 10 && start > clock.screenAt(LANDS - 0.8),
      );
      const wholeAt = (moment: number) =>
        veil.filter(
          (orb) => particleAt(orb, clock.screenAt(moment))?.size === orb.size,
        ).length;
      expect(wholeAt(LANDS - 0.41)).toBeLessThan(wholeAt(LANDS - 0.34));
      expect(wholeAt(LANDS - 0.34)).toBeLessThan(wholeAt(LANDS - 0.14));
      for (const moment of [LANDS, LANDS + 0.2, ABSORBED - 0.01]) {
        expect(wholeAt(moment)).toBeGreaterThanOrEqual(40);
      }
      const face = clock.beats.find(({ name }) => name === 'looks-up')!;
      expect(veil.some((orb) => particleAt(orb, face.holdsFrom))).toBe(false);
    },
  );

  it('finissent dans un éclat bref, qui laisse voir son armure', () => {
    const rays = props.filter(({ model }) => model === BURST_OF_LIGHT);
    const lightAt = (moment: number) =>
      rays.flatMap(({ placeAt }) => placeAt(moment)?.size ?? []);
    expect(lightAt(ABSORBED)).toHaveLength(0);
    expect(Math.max(...lightAt(ABSORBED + 0.09))).toBeGreaterThan(0.8);
    expect(lightAt(ABSORBED + 0.21)).toHaveLength(0);
  });
});

describe('Le niveau de Miette', () => {
  it('remplit sa barre jusqu’au niveau 700, puis la vide et la recommence', () => {
    const bar = props.find(({ model }) => model === BAR)!;
    const filled = (moment: number) => bar.placeAt(moment)?.shade ?? 0;
    expect(filled(0.05)).toBe(0);
    expect(filled(3)).toBeGreaterThan(filled(1.5));
    expect(filled(EMPTIES)).toBe(BAR_STEPS);
    // Nothing is left of it while he still shows off
    const { holdsFrom } = clock.beats.find(
      ({ name }) => name === 'bar-empties',
    )!;
    expect(filled(clock.at(holdsFrom).drawn)).toBe(0);
    expect(filled(8.3)).toBeGreaterThan(1);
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
    expect(hundredsAt(LANDS - 0.05)).toEqual([6]);
    expect(hundredsAt(LANDS + 0.05)).toEqual([7]);
    expect(hundredsAt(8.3)).toEqual([7]);
  });
});

describe('Le rythme de Miette', () => {
  itLeavesTimeToRead(STORY, { text: 'LVL 700', from: LANDS, until: EMPTIES });
  // Whole, and read twice
  itLeavesTimeToRead(STORY, {
    text: '>1000 >1000 >1000',
    from: 8.17,
    until: 8.45,
  });
  itHoldsItsKeyPoses(STORY, [
    'not-bad',
    'preens',
    'bends',
    'looks-up',
    'level-700',
    'stands',
    'bar-empties',
    'notices',
    'sags',
    'road-to-1000',
    'have-you-seen-it',
  ]);

  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;

  it('va de plus en plus vite, d’une armure à la suivante', () => {
    // From its first piece to its helmet
    const takes = [0, 1, 2].map((armour) => {
      const lands = tracksOf(armour).map(({ placeAt }) => {
        const isOn = (image: number) => {
          const size = placeAt(image / 120)?.size ?? 0;
          return size > 1;
        };
        let image = 0;
        while (!isOn(image)) {
          image++;
        }
        return clock.screenAt(image / 120);
      });
      return Math.max(...lands) - Math.min(...lands);
    });
    expect(takes[0]).toBeGreaterThan(2 * takes[1]);
    expect(takes[1]).toBeGreaterThan(takes[2]);
  });

  it('saute d’un coup, et laisse un silence sous les orbes', () => {
    const { start, end } = beatOf('leaps');
    expect(end - start).toBeLessThan(0.3);
    const heightAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).y;
    expect(heightAt(start + 3 / 60)).toBeGreaterThan(3);
    expect(heightAt(start + 8 / 60)).toBeGreaterThan(7);
    const silence = beatOf('silence');
    expect(silence.end - silence.start).toBeGreaterThanOrEqual(0.3);
    expect(silence.end - silence.start).toBeLessThanOrEqual(0.5);
  });

  it('reste au moins 2 s sur son genou au niveau 700, sans se figer', () => {
    const from = beatOf('looks-up').holdsFrom;
    const { start, holdsFrom, end } = beatOf('level-700');
    expect(end - from).toBeGreaterThanOrEqual(2);
    const headAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).head[1];
    expect(headAt((start + holdsFrom) / 2) - headAt(start)).toBeGreaterThan(
      0.3,
    );
  });

  it('garde le poing au sol pendant toute la tenue', () => {
    const body = new CharacterBody(
      new CanvasTexture(document.createElement('canvas')),
      'classic',
    );
    const { holdsFrom } = beatOf('looks-up');
    const { end } = beatOf('level-700');
    const fist = body.holders['right-hand'];
    for (let at = holdsFrom; at < end; at += 1 / 60) {
      body.take(poseAt(frames, clock.at(at).drawn));
      body.root.updateMatrixWorld(true);
      // The end of the arm, a pixel under what the hand holds
      const { y } = fist.localToWorld(new Vector3(0, -1, 0));
      expect(y).toBeGreaterThan(-0.2);
      expect(y).toBeLessThan(1.5);
    }
  });

  it('voit retomber les orbes manquées, loin de son visage, avant de se relever', () => {
    const orbs = props.filter(({ model }) => model === ORB);
    const orbsAt = (seconds: number) =>
      orbs.flatMap(
        ({ placeAt }) => placeAt(clock.at(seconds).drawn, seconds) ?? [],
      );
    const { start, end } = beatOf('level-700');
    const falling = orbsAt(start + 0.2);
    expect(falling.length).toBeGreaterThanOrEqual(4);
    for (const { x, y } of falling) {
      expect(Math.abs(x)).toBeGreaterThan(12);
      expect(y).toBeLessThan(38);
    }
    expect(orbsAt(end - 0.1)).toHaveLength(0);
  });

  it('montre le niveau suivant plus de 2 s, dont un regard au visiteur', () => {
    const { until, holdsFrom, start } = beatOf('have-you-seen-it');
    expect(clock.screenAt(8.45) - clock.screenAt(8.17)).toBeGreaterThan(2);
    const headAt = (moment: number) => poseAt(frames, moment).head[0];
    const middle = clock.at((start + holdsFrom) / 2).drawn;
    expect(headAt(middle)).toBeGreaterThan(headAt(until) + 0.25);
  });

  it('laisse le visiteur voir la barre vide avant lui', () => {
    const { start, end } = beatOf('bar-empties');
    expect(end - start).toBeGreaterThanOrEqual(0.4);
    expect(end - start).toBeLessThanOrEqual(0.75);
    const headAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).head[0];
    expect(headAt(end - 1 / 60)).toBeCloseTo(headAt(start), 1);
    expect(headAt(end + 0.2)).toBeLessThan(headAt(start) - 0.4);
  });

  it('regarde la première pièce noire quand elle arrive, pas avant', () => {
    const [first] = tracksOf(2);
    const isLookingAt = (moment: number) =>
      poseAt(frames, moment).head[1] < -0.4;
    expect(first.placeAt(4.6)).toBeNull();
    expect(isLookingAt(4.6)).toBe(false);
    expect(first.placeAt(4.78)?.size).toBe(1);
    expect(isLookingAt(4.78)).toBe(true);
  });

  it('se montre tout en noir avant de sauter : rien ne reste en l’air, les orbes s’écartent', () => {
    const { until } = beatOf('bends');
    expect(piecesAt(1, until)).toHaveLength(0);
    const { x, z } = poseAt(frames, until);
    const distances = props
      .filter(({ model }) => model === ORB)
      .flatMap(({ placeAt }) => placeAt(until) ?? [])
      .map((orb) => Math.hypot(orb.x - x, orb.z - z));
    expect(Math.min(...distances)).toBeGreaterThan(18);
  });

  it('est fier, barre pleine, avant qu’elle se vide', () => {
    expect(
      beatOf('bar-empties').start - clock.screenAt(7.35),
    ).toBeGreaterThanOrEqual(0.45);
  });

  it('lève la tête vers la barre, puis la baisse', () => {
    const headAt = (name: string) => poseAt(frames, beatOf(name).until).head[0];
    expect(headAt('notices')).toBeLessThan(-0.8);
    expect(headAt('sags')).toBeGreaterThan(0.2);
  });

  it('se rengorge quand la barre se vide, puis baisse les épaules', () => {
    const [before, meanwhile, after] = [7.3, EMPTIES + 0.05, 7.84].map(
      (moment) => poseAt(frames, moment).bend,
    );
    expect(meanwhile).toBeLessThan(before - 0.1);
    expect(after).toBeGreaterThan(before + 0.3);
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
