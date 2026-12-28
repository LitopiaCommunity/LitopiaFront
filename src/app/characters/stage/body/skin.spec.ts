import { guessModel, isOldSkin, prepareSkin } from './skin-canvas';
import { CAPE_REGION, faceAreas, skinRegions } from './skin-regions';

describe('Le skin', () => {
  afterEach(() => vi.restoreAllMocks());

  /** The canvas of the tests draws nothing: it notes what it is asked. */
  function fakeContext(opacity: number) {
    const context = {
      drawImage: vi.fn(),
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      scale: vi.fn(),
      translate: vi.fn(),
      getImageData: (
        _x: number,
        _y: number,
        width: number,
        height: number,
      ) => ({
        data: new Uint8ClampedArray(width * height * 4).fill(opacity),
      }),
      canvas: { getContext: () => context },
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    return context;
  }
  const picture = (height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = height;
    return canvas;
  };

  it('donne à un ancien skin son bras et sa jambe gauches, en miroir', () => {
    const context = fakeContext(255);
    expect(isOldSkin(picture(32))).toBe(true);
    prepareSkin(picture(32));
    // The whole picture, then the six faces of an arm and of a leg
    expect(context.drawImage).toHaveBeenCalledTimes(13);
    // The outer side of the right arm becomes the outer side of the left one
    expect(context.drawImage.mock.calls[1].slice(1, 5)).toEqual([
      48, 20, 4, 12,
    ]);
    expect(context.translate.mock.calls[0]).toEqual([36, 52]);
    // An opaque hat would hide the head
    expect(context.clearRect).toHaveBeenCalledWith(32, 0, 32, 16);
  });

  it('laisse un skin d’aujourd’hui tel quel', () => {
    const context = fakeContext(255);
    prepareSkin(picture(64));
    expect(context.drawImage).toHaveBeenCalledTimes(1);
    expect(context.clearRect).not.toHaveBeenCalled();
  });

  it('devine les bras fins aux colonnes vides', () => {
    fakeContext(0);
    expect(guessModel(prepareSkin(picture(64)))).toBe('slim');
    vi.restoreAllMocks();
    fakeContext(255);
    expect(guessModel(prepareSkin(picture(64)))).toBe('classic');
  });

  it('n’a que trois pixels de large pour un bras fin', () => {
    expect(skinRegions('slim').rightArm.skin).toEqual([40, 16, 3, 12, 4]);
    expect(skinRegions('classic').rightArm.skin).toEqual([40, 16, 4, 12, 4]);
  });

  it('montre le dessin extérieur de la cape dans les colonnes 1 à 10', () => {
    const [, , , , front, back] = faceAreas(CAPE_REGION);
    expect(front).toEqual([1, 1, 10, 16]);
    expect(back).toEqual([12, 1, 10, 16]);
  });
});
