import { StageChoice, stageQuality } from './stage-quality';

const AUTOMATIC = { details: 128, relief: 500, pixelRatio: 1.5 };

const NOTHING_CHOSEN: StageChoice = {
  quality: null,
  profile: 'auto',
  isPhone: false,
};

/** Dots drawn for each dot of the page, on a screen that has `device` of them. */
function dotsOn(device: number, choice: StageChoice) {
  const { pixelRatio, rendering } = stageQuality(AUTOMATIC, choice);
  return Math.min(device, pixelRatio) * rendering.superSampling!;
}

describe('ce qu’une carte demande au moteur', () => {
  it('reste réglé par la vue quand rien n’est choisi', () => {
    expect(stageQuality(AUTOMATIC, NOTHING_CHOSEN)).toEqual({
      ...AUTOMATIC,
      preset: 'auto',
      rendering: {
        minHiresViewDistance: 48,
        maxHiresViewDistance: 128,
        superSampling: 1,
      },
    });
    expect(
      stageQuality(
        { ...AUTOMATIC, details: 96 },
        { ...NOTHING_CHOSEN, isPhone: true },
      ).rendering,
    ).toMatchObject({
      hiresTriangleLimit: 1.8e6,
      hiresHeldTriangles: 3e6,
    });
  });

  it('suit le choix du visiteur, sans rien laisser à adapter', () => {
    const quality = { details: 200, relief: 2000, sharpness: 2 };
    expect(
      stageQuality(AUTOMATIC, { quality, profile: null, isPhone: false }),
    ).toEqual({
      preset: 'quality',
      details: 200,
      relief: 2000,
      pixelRatio: 1,
      rendering: {
        minHiresViewDistance: 200,
        maxHiresViewDistance: 200,
        superSampling: 2,
      },
    });
  });

  it.each([false, true])(
    'ne retire aucun champ d’un choix à l’autre : la carte repartirait de zéro',
    (isPhone) => {
      const chosen = { details: 64, relief: 500, sharpness: 0.75 };
      const fields = [null, chosen].map((quality) =>
        Object.keys(
          stageQuality(AUTOMATIC, { quality, profile: null, isPhone })
            .rendering,
        ),
      );
      expect(fields[0]).toEqual(fields[1]);
    },
  );

  it.each([1, 1.25, 1.5, 2])(
    'garde la netteté de l’automatique quand autre chose change, sur un écran à %s',
    (device) => {
      const chosen = (sharpness: number): StageChoice => ({
        quality: { details: 128, relief: 2000, sharpness },
        profile: null,
        isPhone: false,
      });
      expect(dotsOn(device, chosen(1))).toBe(dotsOn(device, NOTHING_CHOSEN));

      const dots = [0.75, 1, 1.5, 2].map((notch) =>
        dotsOn(device, chosen(notch)),
      );
      expect(dots).toEqual([...new Set(dots)].sort((a, b) => a - b));
      expect(dots.at(-1)).toBe(2);
    },
  );

  it.each([500, 1000])(
    'ne demande jamais plus en Économe qu’en automatique, pour une vue à %s blocs de relief',
    (relief) => {
      const view = { ...AUTOMATIC, relief };
      const light = stageQuality(view, {
        quality: { details: 64, relief: 1000, sharpness: 0.75 },
        profile: 'light',
        isPhone: false,
      });
      expect(light.relief).toBe(relief);
      expect(light.details).toBeLessThan(view.details);
    },
  );
});
