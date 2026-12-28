import { Motion } from '../../../motion/motion.service';
import { PinLook, PinMotion } from './pin-motion';

describe('le mouvement des repères de l’Atlas', () => {
  let isAllowed: boolean;
  let pins: PinMotion;
  let element: HTMLElement;
  let icon: HTMLElement;
  let animate: ReturnType<typeof vi.fn>;
  let cancel: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    isAllowed = true;
    pins = new PinMotion({
      isAllowed: () => isAllowed,
      easing: () => 'ease',
    } as unknown as Motion);
    element = document.createElement('div');
    icon = element.appendChild(document.createElement('i'));
    cancel = vi.fn();
    animate = vi.fn(() => ({ playState: 'finished', cancel }));
    icon.animate = animate as unknown as typeof icon.animate;
  });

  /** The icon is drawn around this point. */
  function draw(x: number, y: number, side: number) {
    icon.getBoundingClientRect = () =>
      new DOMRect(x - side / 2, y - side / 2, side, side);
  }

  function become(look: Partial<PinLook>) {
    animate.mockClear();
    pins.prepare([
      {
        element,
        x: 100,
        y: 100,
        side: 20,
        isShown: true,
        home: null,
        isInSight: true,
        ...look,
      },
    ])();
    return animate.mock.calls[0]?.[0] as Keyframe[] | undefined;
  }

  it('fait apparaître un repère sur place', () => {
    expect(become({})).toMatchObject([
      { transform: 'translate(0px, 0px) scale(0.3)', opacity: 0 },
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
    ]);
    // Then the camera moves it: nothing to add
    expect(become({ x: 180 })).toBeUndefined();
  });

  it('le range sous le nombre de son groupe, puis l’en fait sortir', () => {
    become({});
    draw(100, 100, 20);
    const home = { x: 140, y: 90 };
    expect(become({ isShown: false, home })).toMatchObject([
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
      {
        transform: 'translate(40px, -10px) scale(0.3)',
        opacity: 0,
        visibility: 'visible',
      },
    ]);
    expect(become({ isShown: false, home })).toBeUndefined();
    expect(become({ home })?.[0]).toMatchObject({
      transform: 'translate(40px, -10px) scale(0.3)',
      opacity: 0,
    });
  });

  it('grossit depuis la taille qu’il a à l’écran', () => {
    become({});
    draw(100, 100, 20);
    expect(become({ side: 40, y: 74 })).toMatchObject([
      { transform: 'translate(0px, 26px) scale(0.5)', opacity: 1 },
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
    ]);
  });

  it('ne traverse pas l’écran vers un nombre déjà loin', () => {
    expect(become({ home: { x: 900, y: 100 } })?.[0]).toMatchObject({
      transform: 'translate(0px, 0px) scale(0.3)',
    });
  });

  it('ne bouge ni hors de l’écran, ni pour qui a demandé moins de mouvement', () => {
    expect(become({ isInSight: false })).toBeUndefined();
    isAllowed = false;
    expect(become({ side: 40 })).toBeUndefined();
  });

  it('refait apparaître les repères d’une carte qui se montre', () => {
    become({});
    pins.forget();
    expect(become({})).toHaveLength(2);
  });
});
