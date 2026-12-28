import { stageQuality } from './stage-quality';

const AUTOMATIC = { details: 128, relief: 500, pixelRatio: 1.5 };

describe('ce qu’une carte demande au moteur', () => {
  it('reste réglé par la vue quand rien n’est choisi', () => {
    expect(stageQuality(AUTOMATIC, null, false)).toEqual({
      ...AUTOMATIC,
      preset: 'auto',
      rendering: {
        minHiresViewDistance: 48,
        maxHiresViewDistance: 128,
        superSampling: 1,
      },
    });
    expect(
      stageQuality({ ...AUTOMATIC, details: 96 }, null, true).rendering,
    ).toMatchObject({
      hiresTriangleLimit: 1.8e6,
      hiresHeldTriangles: 3e6,
    });
  });

  it('suit le choix du visiteur, sans rien laisser à adapter', () => {
    const chosen = { details: 200, relief: 2000, sharpness: 1.5 };
    expect(stageQuality(AUTOMATIC, chosen, false)).toEqual({
      preset: 'quality',
      details: 200,
      relief: 2000,
      pixelRatio: 1,
      rendering: {
        minHiresViewDistance: 200,
        maxHiresViewDistance: 200,
        superSampling: 1.5,
      },
    });
  });

  it.each([false, true])(
    'ne retire aucun champ d’un choix à l’autre : la carte repartirait de zéro',
    (isPhone) => {
      const chosen = { details: 64, relief: 500, sharpness: 0.75 };
      const fields = [null, chosen].map((choice) =>
        Object.keys(stageQuality(AUTOMATIC, choice, isPhone).rendering),
      );
      expect(fields[0]).toEqual(fields[1]);
    },
  );
});
