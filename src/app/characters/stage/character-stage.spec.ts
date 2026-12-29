import {
  Group,
  Mesh,
  type MeshLambertMaterial,
  type Object3D,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { greeting } from '../animation/greeting';
import { STATUE } from '../animation/pose';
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
/** The two groups that open the tour, and the pauses after them. */
const OPENING = 2 * (STORY.animation.seconds + 1.6);
/** From one second on, someone else is there. */
const WITH_GUEST: CharacterStory = {
  ...STORY,
  animation: {
    ...STORY.animation,
    guests: [
      {
        mcUuid: 'someone',
        colors: { skin: 0xffffff, hair: 0, clothes: 0 },
        poseAt: (seconds) => (seconds < 1 ? null : { ...STATUE, x: 20 }),
      },
    ],
  },
};
const GUEST_FILES = {
  outfit: '/guest.json',
  skin: '/guest.png',
  cape: '/guest-cape.png',
};

describe('CharacterStage', () => {
  /** What the browser would call at the next image. */
  let asked: Map<number, FrameRequestCallback>;
  let now: number;
  let stage: CharacterStage;
  let played: [rank: number, caption: string | null][];
  /** The skin of the guest: it arrives, or it does not exist. */
  let answerGuest: (isThere: boolean) => void;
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
        onerror?: () => void;
        naturalWidth = 64;
        naturalHeight = 64;
        set src(address: string) {
          if (address === FILES.cape) {
            this.naturalHeight = 32;
          }
          if (address === GUEST_FILES.skin) {
            answerGuest = (isThere) =>
              isThere ? this.onload?.() : this.onerror?.();
          } else {
            queueMicrotask(() => this.onload?.());
          }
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
    stage.playInGroupsThenInTurn();
    wait(OPENING + 8);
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
    stage.playInGroupsThenInTurn();
    wait(OPENING + 8);
    expect(new Set(starts())).toEqual(new Set([1]));
  });

  it('commence le tour par le premier de la rangée, et suit son ordre', async () => {
    await dressBoth();
    stage.playInGroupsThenInTurn();
    wait(OPENING + 14);
    expect(starts().slice(0, 3)).toEqual([0, 1, 0]);
  });

  it('ouvre le tour par un sur deux, puis les autres, sans que deux voisins jouent ensemble', async () => {
    const { seconds } = STORY.animation;
    const long = { ...STORY.animation, seconds: seconds + 4 };
    stage.resize(
      { width: 600, height: 300 },
      [100, 200, 300, 400].map((x) => place(x)),
    );
    // They are not dressed in the order of the row
    for (const rank of [2, 1, 0, 3]) {
      const animation = rank === 2 ? long : STORY.animation;
      await stage.add(rank, { ...STORY, animation }, FILES);
    }
    stage.start();
    stage.playInGroupsThenInTurn();
    /** Those who play stand in front of their pedestals. */
    const playing = () => {
      const [scene] = renderer.render.mock.lastCall as unknown as [Scene];
      return scene.children
        .filter((child) => child instanceof Group)
        .filter(({ position }) => position.z > 0)
        .map(
          ({ position }) =>
            Math.round((position.x * place(0).height) / 34.38 / 100) - 1,
        )
        .sort();
    };
    wait(0.5);
    expect(playing()).toEqual([]);
    wait(0.6);
    expect(playing()).toEqual([0, 2]);
    // The others wait for the last one of the group
    wait(seconds + 2.5);
    expect(playing()).toEqual([2]);
    wait(3.3);
    expect(playing()).toEqual([1, 3]);
    expect(starts()).toEqual([]);
    wait(seconds + 1.6);
    expect(playing()).toEqual([0]);
    expect(starts()).toEqual([0]);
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

  describe('avec un invité', () => {
    const REST = STORY.animation.seconds + 0.2;

    async function dress() {
      await stage.add(0, WITH_GUEST, FILES, [GUEST_FILES]);
      stage.start();
      wait(0.1);
    }

    /** On the stage after the hero, in the order of the story. */
    function guest(): Object3D {
      const [scene] = renderer.render.mock.lastCall as unknown as [Scene];
      const actor = scene.children.find(({ type }) => type === 'Group')!;
      return actor.children[1];
    }

    function texture(): Texture {
      const boxes: Mesh[] = [];
      guest().traverse((one) => one instanceof Mesh && boxes.push(one));
      return (boxes[0].material as MeshLambertMaterial).map!;
    }

    function isReleased(released: Texture): () => boolean {
      let isGone = false;
      released.addEventListener('dispose', () => (isGone = true));
      return () => isGone;
    }

    async function guestSkin(isThere: boolean) {
      answerGuest(isThere);
      await new Promise((done) => setTimeout(done));
    }

    it('ne le montre que pendant l’histoire, à son moment', async () => {
      await dress();
      expect(guest().visible).toBe(false);
      stage.perform(0);
      wait(0.8);
      expect(guest().visible).toBe(false);
      wait(0.4);
      expect(guest().visible).toBe(true);
      wait(REST);
      expect(guest().visible).toBe(false);
    });

    it('le retire aussi quand l’histoire est coupée', async () => {
      await dress();
      await stage.add(1, STORY, FILES);
      stage.perform(0);
      wait(1.2);
      expect(guest().visible).toBe(true);
      stage.perform(1);
      wait(0.4);
      expect(guest().visible).toBe(false);
    });

    it('n’attend pas son skin, et ne le change jamais sous les yeux du visiteur', async () => {
      await dress();
      const plain = texture();
      const isPlainReleased = isReleased(plain);
      stage.perform(0);
      wait(1.2);
      expect(starts()).toEqual([0]);
      await guestSkin(true);
      wait(0.1);
      expect(texture()).toBe(plain);
      wait(REST);
      expect(texture()).not.toBe(plain);
      expect(isPlainReleased()).toBe(true);
    });

    it('l’habille avant son entrée si son skin arrive à temps', async () => {
      await dress();
      const plain = texture();
      stage.perform(0);
      wait(0.5);
      await guestSkin(true);
      wait(0.7);
      expect(guest().visible).toBe(true);
      expect(texture()).not.toBe(plain);
    });

    it('le garde en couleurs unies quand son skin manque', async () => {
      await dress();
      const plain = texture();
      await guestSkin(false);
      stage.perform(0);
      wait(1.2);
      expect(guest().visible).toBe(true);
      expect(texture()).toBe(plain);
    });

    it('rend ses textures, et ne l’habille plus une fois fermée', async () => {
      await dress();
      const plain = texture();
      const isPlainReleased = isReleased(plain);
      stage.dispose();
      expect(isPlainReleased()).toBe(true);
      await guestSkin(true);
      expect(texture()).toBe(plain);
    });
  });

  describe('à toutes les cadences d’écran', () => {
    const RATES = [30, 60, 144, 240, 360];
    const FIRST = 1;

    /** Every joint of his body and of his cape, six times per second of his story. */
    async function film(rate: number, story: CharacterStory) {
      const own = createStage();
      const show = (images: number) => {
        for (let image = 0; image < images; image++) {
          now += 1000 / rate;
          const callbacks = [...asked.values()];
          asked.clear();
          callbacks.forEach((callback) => callback(now));
        }
      };
      await own.add(0, story, FILES);
      own.start();
      // The first image takes no time; he starts to play after one second, whatever the rate is
      show(FIRST * rate);
      own.perform(0);
      show(1);
      const states: number[][] = [];
      while (played.length === 1 && states.length < 60) {
        show(rate / 6);
        states.push(stateOf());
      }
      own.dispose();
      played = [];
      return states;
    }

    function stateOf(): number[] {
      const [scene] = renderer.render.mock.lastCall as unknown as [Scene];
      const numbers: number[] = [];
      scene.children
        .find(({ type }) => type === 'Group')!
        .traverse(({ position, rotation, scale }) =>
          numbers.push(
            ...position.toArray(),
            rotation.x,
            rotation.y,
            rotation.z,
            scale.x,
          ),
        );
      return numbers;
    }

    const farthest = (one: number[], other: number[]) =>
      Math.max(...one.map((value, rank) => Math.abs(value - other[rank])));

    beforeEach(() => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ model: 'classic', hasCape: true }),
        }),
      );
    });

    it.each([
      ['à la vitesse du dessin', undefined],
      [
        'avec des temps forts',
        { beats: [{ name: 'hello', until: 1.1, lasts: 2, hold: 0.5 }] },
      ],
    ])('joue la même histoire, %s', async (_, timing) => {
      const story = { ...STORY, animation: { ...STORY.animation, timing } };
      const expected = await film(240, story);
      expect(expected.length).toBeGreaterThan(4);
      for (const rate of RATES) {
        const states = await film(rate, story);
        expect(states).toHaveLength(expected.length);
        states.forEach((state, rank) => {
          expect(farthest(state, expected[rank])).toBeLessThan(0.06);
        });
      }
    });
  });

  it('étire l’histoire selon le tempo demandé, pas le repos', async () => {
    const slow = new CharacterStage(
      document.createElement('canvas'),
      {
        isSparing: false,
        isRow: false,
        tempo: 2,
        onPlay: (rank, caption) => played.push([rank, caption]),
        onLost,
      },
      renderer as unknown as WebGLRenderer,
    );
    slow.resize({ width: 600, height: 300 }, [place(100)]);
    await slow.add(0, STORY, FILES);
    slow.start();
    slow.choose(0);
    // The mouse does not wait longer
    wait(0.2);
    expect(played).toHaveLength(1);
    wait(STORY.animation.seconds * 2 - 0.4);
    expect(played).toHaveLength(1);
    wait(0.5);
    expect(played).toHaveLength(2);
    slow.dispose();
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
