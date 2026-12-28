import { Group, Scene, type WebGLRenderer } from 'three';
import { greeting } from '../animation/greeting';
import { CharacterStory } from '../animation/story';
import { CharacterPlace, CharacterStage } from './character-stage';

const FILES = { outfit: '/outfit.json', skin: '/skin.png', cape: '/cape.png' };
const STORY: CharacterStory = {
  animation: greeting('Bonjour'),
  aura: 'glint',
};
/** What he uses is on his left, up to 22 pixels of a skin from his feet. */
const WIDE_STORY: CharacterStory = {
  ...STORY,
  animation: {
    ...STORY.animation,
    zoom: 1,
    props: [
      {
        model: [{ at: [0, 0, 0], size: [4, 4, 4], colors: [0xffffff] }],
        placeAt: () => ({ x: -20, y: 0, z: 0 }),
      },
    ],
  },
};
const IMAGE = 1 / 60;

describe('CharacterStage', () => {
  /** What the browser would call at the next image. */
  let asked: Map<number, FrameRequestCallback>;
  let now: number;
  let stage: CharacterStage;
  let played: [rank: number, caption: string | null][];
  const onLost = vi.fn();
  const renderer = {
    setClearColor: vi.fn(),
    setPixelRatio: vi.fn(),
    setSize: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
  };

  beforeEach(() => {
    asked = new Map();
    now = 0;
    played = [];
    let last = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      asked.set(++last, callback);
      return last;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => asked.delete(id));
    vi.stubGlobal(
      'Image',
      class {
        onload?: () => void;
        naturalWidth = 64;
        naturalHeight = 64;
        set src(_: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ model: 'classic', hasCape: false }),
      }),
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
      fillRect: vi.fn(),
      getImageData: () => ({ data: new Uint8ClampedArray(4 * 64 * 64) }),
      canvas: document.createElement('canvas'),
    } as unknown as CanvasRenderingContext2D);
    stage = createStage();
  });

  afterEach(() => {
    stage.dispose();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  function createStage(isRow = true) {
    const created = new CharacterStage(
      document.createElement('canvas'),
      {
        isSparing: false,
        isRow,
        onPlay: (rank, caption) => played.push([rank, caption]),
        onLost,
      },
      renderer as unknown as WebGLRenderer,
    );
    created.resize({ width: 600, height: 300 }, [place(100), place(300)]);
    return created;
  }

  function place(
    x: number,
    changes: Partial<CharacterPlace> = {},
  ): CharacterPlace {
    return { x, bottom: 250, height: 172, hasPicture: true, ...changes };
  }

  async function dressBoth() {
    await stage.add(0, STORY, FILES);
    await stage.add(1, STORY, FILES);
    stage.start();
  }

  /** The browser shows its images, during so many seconds. */
  function wait(seconds: number) {
    for (let image = 0; image < seconds / IMAGE; image++) {
      now += IMAGE * 1000;
      const callbacks = [...asked.values()];
      asked.clear();
      callbacks.forEach((callback) => callback(now));
    }
  }

  const starts = () =>
    played.filter(([, caption]) => caption).map(([rank]) => rank);

  it('n’a qu’une boucle, et aucune une fois arrêtée', async () => {
    await dressBoth();
    stage.start();
    wait(0.1);
    expect(asked.size).toBe(1);
    stage.stop();
    expect(asked.size).toBe(0);
    renderer.render.mockClear();
    wait(1);
    expect(renderer.render).not.toHaveBeenCalled();
  });

  it('ne lance rien quand la souris ne fait que traverser la rangée', async () => {
    await dressBoth();
    for (const rank of [0, 1, null]) {
      stage.choose(rank);
      wait(0.08);
    }
    wait(1);
    expect(starts()).toEqual([]);
  });

  it('ne joue qu’une histoire à la fois : la précédente s’arrête vite', async () => {
    await dressBoth();
    stage.choose(0);
    wait(0.6);
    stage.choose(1);
    wait(0.2);
    expect(starts()).toEqual([0, 1]);
    wait(0.3);
    expect(played.slice(2)).toEqual([[0, null]]);
  });

  it('attend que celui qui vient d’être coupé soit au repos pour le relancer', async () => {
    await dressBoth();
    stage.choose(0);
    wait(0.6);
    stage.choose(1);
    wait(0.14);
    stage.choose(0);
    wait(0.6);
    expect(starts()).toEqual([0, 1, 0]);
  });

  it('finit son geste quand la souris s’en va', async () => {
    await dressBoth();
    stage.choose(0);
    wait(0.5);
    stage.choose(null);
    wait(2);
    expect(played).toHaveLength(1);
    wait(2);
    expect(played[1]).toEqual([0, null]);
  });

  it('rejoue une fois sous la souris, puis laisse lire', async () => {
    await dressBoth();
    stage.choose(0);
    wait(30);
    expect(starts()).toEqual([0, 0]);
    stage.choose(null);
    stage.choose(0);
    wait(1);
    expect(starts()).toEqual([0, 0, 0]);
  });

  it('joue une seule fois quand on le lui demande, même en insistant', async () => {
    await dressBoth();
    stage.perform(1);
    wait(0.05);
    expect(starts()).toEqual([1]);
    stage.perform(1);
    wait(10);
    expect(starts()).toEqual([1]);
    stage.perform(1);
    wait(0.05);
    expect(starts()).toEqual([1, 1]);
  });

  it('ne fait jouer tour à tour que ceux qui sont à l’écran', async () => {
    await dressBoth();
    stage.resize({ width: 600, height: 3000 }, [
      place(100),
      place(300, { bottom: 2900 }),
    ]);
    stage.playInTurn();
    wait(8);
    expect(starts().length).toBeGreaterThan(1);
    expect(new Set(starts())).toEqual(new Set([0]));
  });

  it('passe le tour de ceux que cachent les barres du site', async () => {
    const bars = { scrollPaddingTop: '124px' } as CSSStyleDeclaration;
    vi.spyOn(window, 'getComputedStyle').mockReturnValue(bars);
    await dressBoth();
    stage.resize({ width: 600, height: 700 }, [
      place(100),
      place(300, { bottom: 500 }),
    ]);
    stage.playInTurn();
    wait(8);
    expect(new Set(starts())).toEqual(new Set([1]));
  });

  it('commence le tour par le premier de la rangée, et suit son ordre', async () => {
    await dressBoth();
    stage.playInTurn();
    wait(14);
    expect(starts().slice(0, 3)).toEqual([0, 1, 0]);
  });

  /** Where he stands, in pixels of a skin, before, during and after his story. */
  async function positionsAtTheEdge() {
    await stage.add(0, WIDE_STORY, FILES);
    stage.resize({ width: 600, height: 300 }, [place(50)]);
    stage.start();
    wait(0.5);
    const x = () => {
      const [scene] = renderer.render.mock.lastCall as [Scene];
      return scene.children.find((child) => child instanceof Group)!.position.x;
    };
    const before = x();
    stage.choose(0);
    wait(1.5);
    const during = x();
    stage.choose(null);
    wait(4);
    return { before, during, after: x() };
  }

  it('éloigne du bord celui qui joue, le temps de son histoire', async () => {
    const { before, during, after } = await positionsAtTheEdge();
    expect(before).toBeLessThan(11);
    expect(during).toBeGreaterThan(22);
    expect(after).toBeCloseTo(before, 1);
  });

  it('laisse à sa place celui qui est seul, même si son histoire déborde', async () => {
    stage.dispose();
    stage = createStage(false);
    const { before, during } = await positionsAtTheEdge();
    expect(during).toBe(before);
  });

  it('mesure les dieux sur une vraie image, pas sur un socle', async () => {
    const top = () => {
      renderer.render.mockClear();
      wait(0.02);
      return (renderer.render.mock.calls[0][1] as { bottom: number }).bottom;
    };
    await dressBoth();
    const usual = top();
    stage.resize({ width: 600, height: 300 }, [
      place(100, { height: 240, hasPicture: false }),
      place(300),
    ]);
    expect(top()).toBeCloseTo(usual);
  });

  it('rend le contexte et les textures, et n’ajoute plus personne', async () => {
    await dressBoth();
    const late = stage.add(2, STORY, FILES);
    stage.dispose();
    await late;
    expect(asked.size).toBe(0);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(renderer.forceContextLoss).toHaveBeenCalledTimes(1);
    stage.start();
    expect(asked.size).toBe(0);
  });

  it('prévient quand le navigateur reprend la 3D', async () => {
    const canvas = document.createElement('canvas');
    const lost = new CharacterStage(
      canvas,
      { isSparing: false, isRow: true, onPlay: vi.fn(), onLost },
      renderer as unknown as WebGLRenderer,
    );
    lost.start();
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect(onLost).toHaveBeenCalledTimes(1);
    expect(asked.size).toBe(0);
    lost.dispose();
  });
});
