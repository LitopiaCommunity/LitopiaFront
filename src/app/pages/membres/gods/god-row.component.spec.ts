import { PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { Motion } from '../../../motion/motion.service';
import { MemberCard } from '../member-cards';
import { GodRowComponent } from './god-row.component';
import { GodStageLoader } from './god-stage-loader';
import type { StageSettings } from './stage/god-stage';

const god = (name: string, mcUuid: string | null): MemberCard => ({
  name,
  path: `/membre/${name}`,
  mcUuid,
  role: 'litogod',
  group: null,
  seasons: [],
  acceptedAt: null,
  lastActivity: null,
  otherName: null,
});
const GODS = [god('Zeus', 'aa-1'), god('Hermes', 'b2'), god('Nobody', null)];

/** A computer, or a phone. */
let isComputer = true;

/** Stands for the 3D: it notes what the row asks. */
class FakeStage {
  static readonly all: FakeStage[] = [];
  static lost: string[] = [];
  readonly add = vi.fn((_rank: number, mcUuid: string) =>
    FakeStage.lost.includes(mcUuid)
      ? Promise.reject(new Error('No skin'))
      : Promise.resolve(),
  );
  readonly resize = vi.fn();
  readonly start = vi.fn();
  readonly stop = vi.fn();
  readonly hover = vi.fn();
  readonly play = vi.fn();
  readonly playInTurn = vi.fn();
  readonly watch = vi.fn();
  readonly dispose = vi.fn();

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly settings: StageSettings,
  ) {
    FakeStage.all.push(this);
  }
}

describe('GodRowComponent', () => {
  let fixture: ComponentFixture<GodRowComponent>;
  const hasHappened = signal(false);
  const load = vi.fn();
  let isSupported: boolean;
  let tellWindow: (isIntersecting: boolean) => void;

  beforeEach(() => {
    isComputer = true;
    isSupported = true;
    hasHappened.set(false);
    FakeStage.all.length = 0;
    FakeStage.lost = [];
    load.mockReset().mockResolvedValue({ GodStage: FakeStage });
    vi.stubGlobal('matchMedia', () => ({ matches: isComputer }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    TestBed.configureTestingModule({
      imports: [AppTestingModule, GodRowComponent],
      providers: [
        {
          provide: GodStageLoader,
          useValue: { load, isSupported: () => isSupported },
        },
        {
          provide: VisitorGesture,
          useValue: { watch: vi.fn(), hasHappened },
        },
      ],
    });
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function render(isMotionAllowed = true) {
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(
      isMotionAllowed,
    );
    fixture = TestBed.createComponent(GodRowComponent);
    fixture.componentRef.setInput('gods', GODS);
    fixture.detectChanges();
    // OnScreen has already answered; what comes next watches the window for the pause
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
        ) {
          tellWindow = (isIntersecting) => callback([{ isIntersecting }]);
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const page = () => fixture.nativeElement as HTMLElement;
  const button = () => page().querySelector<HTMLButtonElement>('.wake button');
  const label = () => button()?.textContent?.trim();
  const pedestal = (rank: number) => page().querySelectorAll('li')[rank];
  const hidden = () =>
    [...page().querySelectorAll('li')].map(
      (one) => !!one.querySelector('img.alive'),
    );

  async function awake(): Promise<FakeStage> {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(label()).toBe('Les figer');
    });
    return FakeStage.all[FakeStage.all.length - 1];
  }

  it('montre les images et les liens, sans rien télécharger', async () => {
    await render();
    expect(
      [...page().querySelectorAll('li a')].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(['/membre/Zeus', '/membre/Hermes', '/membre/Nobody']);
    expect(page().querySelectorAll('img')).toHaveLength(2);
    expect(load).not.toHaveBeenCalled();
  });

  it('réveille les dieux au premier geste, sur un ordinateur', async () => {
    await render();
    hasHappened.set(true);
    const stage = await awake();
    expect(stage.add.mock.calls.map(([rank, uuid]) => [rank, uuid])).toEqual([
      [0, 'aa-1'],
      [1, 'b2'],
    ]);
    expect(stage.settings.isSparing).toBe(false);
    expect(stage.playInTurn).not.toHaveBeenCalled();
    expect(hidden()).toEqual([true, true, false]);
  });

  it('attend le bouton sur un téléphone, puis les fait jouer à tour de rôle', async () => {
    isComputer = false;
    await render();
    hasHappened.set(true);
    await fixture.whenStable();
    expect(load).not.toHaveBeenCalled();
    expect(label()).toBe('Les réveiller');

    button()?.click();
    const stage = await awake();
    expect(stage.settings.isSparing).toBe(true);
    expect(stage.playInTurn).toHaveBeenCalled();
  });

  it.each([
    ['avec le mouvement réduit', false, true],
    ['sans WebGL', true, false],
  ])('garde les images %s', async (_, isMotionAllowed, canDraw) => {
    isSupported = canDraw;
    await render(isMotionAllowed);
    hasHappened.set(true);
    await fixture.whenStable();
    expect(button()).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('joue au survol et au focus du clavier, pas sous un doigt', async () => {
    await render();
    hasHappened.set(true);
    const stage = await awake();
    stage.hover.mockClear();
    const point = (type: string, pointerType: string) => {
      const event = new Event(type);
      Object.assign(event, { pointerType });
      pedestal(1).dispatchEvent(event);
    };
    point('pointerenter', 'touch');
    expect(stage.hover).not.toHaveBeenCalled();
    point('pointerenter', 'mouse');
    point('pointerleave', 'mouse');
    expect(stage.hover.mock.calls).toEqual([[1], [null]]);

    pedestal(0).querySelector('a')?.focus();
    expect(stage.play).toHaveBeenCalledWith(0);
  });

  it('dit de quelle histoire il s’agit, le temps qu’elle se joue', async () => {
    await render();
    hasHappened.set(true);
    const { settings } = await awake();
    settings.onPlay(1, 'Le messager');
    fixture.detectChanges();
    expect(pedestal(1).querySelector('.tale')?.textContent).toBe('Le messager');
    // Another one starts before the first one has finished
    settings.onPlay(0, 'La foudre');
    settings.onPlay(1, null);
    fixture.detectChanges();
    expect(page().querySelector('.tale')?.textContent).toBe('La foudre');
  });

  it('s’arrête hors de l’écran', async () => {
    await render();
    hasHappened.set(true);
    const stage = await awake();
    expect(stage.start).toHaveBeenCalledTimes(1);
    tellWindow(false);
    expect(stage.stop).toHaveBeenCalledTimes(1);
    tellWindow(true);
    expect(stage.start).toHaveBeenCalledTimes(2);
  });

  it('laisse son image à un dieu dont le skin manque', async () => {
    FakeStage.lost = ['aa-1'];
    await render();
    hasHappened.set(true);
    await awake();
    expect(hidden()).toEqual([false, true, false]);
  });

  it('revient aux images quand rien ne se charge, et peut réessayer', async () => {
    load.mockRejectedValueOnce(new Error('offline'));
    isComputer = false;
    await render();
    button()?.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(label()).toBe('Les réveiller');
    });
    expect(hidden()).toEqual([false, false, false]);
    button()?.click();
    await awake();
  });

  it.each([
    ['au bouton', () => button()?.click()],
    [
      'quand le navigateur reprend la 3D',
      () => FakeStage.all[0].settings.onLost(),
    ],
    ['en quittant la page', () => fixture.destroy()],
  ])('rend tout %s', async (_, stop) => {
    await render();
    hasHappened.set(true);
    const stage = await awake();
    expect(stage.canvas.isConnected).toBe(true);
    stop();
    expect(stage.dispose).toHaveBeenCalledTimes(1);
    expect(stage.canvas.isConnected).toBe(false);
  });

  it('ne touche à rien sur le serveur', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    fixture = TestBed.createComponent(GodRowComponent);
    fixture.componentRef.setInput('gods', GODS);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(page().querySelectorAll('img')).toHaveLength(2);
    expect(load).not.toHaveBeenCalled();
  });
});
