import { PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { Motion } from '../../../motion/motion.service';
import type { CharacterStory } from '../../../characters/animation/story';
import type { OutfitFiles } from '../../../characters/stage/character-outfit';
import { MemberCard } from '../member-cards';
import { GodRowComponent } from './god-row.component';
import { CharacterStageLoader } from '../../../characters/character-stage-loader';
import type { StageSettings } from '../../../characters/stage/character-stage';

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
  readonly add = vi.fn(
    (_rank: number, _story: CharacterStory, { skin }: OutfitFiles) =>
      FakeStage.lost.some((mcUuid) => skin.includes(mcUuid))
        ? Promise.reject(new Error('No skin'))
        : Promise.resolve(),
  );
  readonly resize = vi.fn();
  readonly start = vi.fn();
  readonly stop = vi.fn();
  readonly choose = vi.fn();
  readonly playInGroupsThenInTurn = vi.fn();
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
  /** The visitor changes a setting of his system. */
  const tellSystem = new Set<() => void>();

  beforeEach(() => {
    isComputer = true;
    isSupported = true;
    hasHappened.set(false);
    FakeStage.all.length = 0;
    FakeStage.lost = [];
    load.mockReset().mockResolvedValue({ CharacterStage: FakeStage });
    tellSystem.clear();
    vi.stubGlobal('matchMedia', () => ({
      matches: isComputer,
      addEventListener: (_: string, listener: () => void) =>
        tellSystem.add(listener),
      removeEventListener: (_: string, listener: () => void) =>
        tellSystem.delete(listener),
    }));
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
          provide: CharacterStageLoader,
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
    expect(
      stage.add.mock.calls.map(([rank, story, { skin }]) => [
        rank,
        story.animation.caption,
        skin.split('/').at(-2),
      ]),
    ).toEqual([
      [0, 'Un dieu de Litopia vous salue', 'aa1'],
      [1, 'Un dieu de Litopia vous salue', 'b2'],
    ]);
    expect(stage.settings.isSparing).toBe(false);
    expect(stage.playInGroupsThenInTurn).not.toHaveBeenCalled();
    expect(hidden()).toEqual([true, true, false]);
  });

  it('attend le bouton sur un téléphone, puis les fait jouer par groupes, et enfin à tour de rôle', async () => {
    isComputer = false;
    await render();
    hasHappened.set(true);
    await fixture.whenStable();
    expect(load).not.toHaveBeenCalled();
    expect(label()).toBe('Les réveiller');

    button()?.click();
    const stage = await awake();
    expect(stage.settings.isSparing).toBe(true);
    expect(stage.playInGroupsThenInTurn).toHaveBeenCalled();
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

  function point(rank: number, type: string, pointerType = 'mouse') {
    const event = new Event(type);
    Object.assign(event, { pointerType });
    pedestal(rank).dispatchEvent(event);
  }

  it('joue au survol et au focus du clavier, pas sous un doigt', async () => {
    await render();
    hasHappened.set(true);
    const { choose } = await awake();
    choose.mockClear();
    point(1, 'pointerenter', 'touch');
    expect(choose).not.toHaveBeenCalled();
    point(1, 'pointerenter');
    point(1, 'pointerleave');
    expect(choose.mock.calls).toEqual([[1], [null]]);

    choose.mockClear();
    const link = pedestal(0).querySelector('a');
    link?.focus();
    link?.blur();
    expect(choose.mock.calls).toEqual([[0], [null]]);
  });

  it('garde le dernier choisi quand la souris quitte un autre dieu', async () => {
    await render();
    hasHappened.set(true);
    const { choose } = await awake();
    point(1, 'pointerenter');
    pedestal(0).querySelector('a')?.focus();
    point(1, 'pointerleave');
    expect(choose).toHaveBeenLastCalledWith(0);
  });

  it('se souvient du dieu qui avait le focus avant le réveil', async () => {
    await render();
    pedestal(1).querySelector('a')?.focus();
    hasHappened.set(true);
    expect((await awake()).choose).toHaveBeenCalledWith(1);
  });

  it('n’attend pas les socles qui sont encore sous la fenêtre', async () => {
    await render();
    const below = {
      playState: 'paused',
      finish: vi.fn(),
      finished: new Promise<void>(() => undefined),
    };
    below.finish.mockImplementation(() => {
      below.finished = Promise.resolve();
    });
    Object.assign(pedestal(2), { getAnimations: () => [below] });
    hasHappened.set(true);
    await awake();
    expect(below.finish).toHaveBeenCalledTimes(1);
  });

  it('garde le focus sur le bouton pendant le réveil, sans rien relancer', async () => {
    isComputer = false;
    await render();
    button()?.focus();
    button()?.click();
    button()?.click();
    fixture.detectChanges();
    expect(button()?.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(button());
    await awake();
    expect(button()?.hasAttribute('aria-disabled')).toBe(false);
    expect(FakeStage.all).toHaveLength(1);
  });

  it('se fige quand le visiteur demande moins de mouvement à son système', async () => {
    await render();
    hasHappened.set(true);
    const stage = await awake();
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(false);
    tellSystem.forEach((tell) => tell());
    fixture.detectChanges();
    expect(stage.dispose).toHaveBeenCalledTimes(1);
    expect(hidden()).toEqual([false, false, false]);
    expect(button()).toBeNull();
  });

  it('laisse son socle à un dieu dont l’image manque', async () => {
    await render();
    pedestal(0).querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    hasHappened.set(true);
    const stage = await awake();
    expect(stage.add.mock.calls.map(([rank]) => rank)).toEqual([1]);
  });

  it('dit de quelle histoire il s’agit, le temps qu’elle se joue', async () => {
    await render();
    hasHappened.set(true);
    const { settings } = await awake();
    const told = () => page().querySelector('.tale')?.textContent?.trim();
    settings.onPlay(1, 'Le messager');
    fixture.detectChanges();
    expect(told()).toBe('Le messager');
    // Another one starts before the first one has finished
    settings.onPlay(0, 'La foudre');
    settings.onPlay(1, null);
    fixture.detectChanges();
    expect(told()).toBe('La foudre');
    settings.onPlay(0, null);
    fixture.detectChanges();
    expect(told()).toBeUndefined();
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
    FakeStage.lost = ['aa1'];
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
