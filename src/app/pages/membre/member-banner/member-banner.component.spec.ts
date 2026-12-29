import { PLATFORM_ID, signal } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { CharacterStageLoader } from '../../../characters/character-stage-loader';
import type {
  CharacterStage,
  StageSettings,
} from '../../../characters/stage/character-stage';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { Motion } from '../../../motion/motion.service';
import { MemberBannerComponent } from './member-banner.component';

const GINGERSONG = 'd6bab89c-9f41-4145-a576-f9061cbdb4f8';
const SHAEVELGO = '30c27f17-9574-4f0a-a877-a94e7988b3a3';
const SOMEONE = '00000000-0000-4000-8000-000000000001';

/** Stands for the 3D: it notes what the page asks. */
class FakeStage {
  static last: FakeStage | null = null;
  readonly add = vi.fn<CharacterStage['add']>(() => Promise.resolve());
  readonly resize = vi.fn();
  readonly start = vi.fn();
  readonly stop = vi.fn();
  readonly choose = vi.fn();
  readonly perform = vi.fn();
  readonly playInGroupsThenInTurn = vi.fn();
  readonly watch = vi.fn();
  readonly dispose = vi.fn();

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly settings: StageSettings,
  ) {
    FakeStage.last = this;
  }
}

describe('MemberBannerComponent', () => {
  let fixture: ComponentFixture<MemberBannerComponent>;
  const hasHappened = signal(false);
  const load = vi.fn();
  let isComputer: boolean;
  let isSupported: boolean;

  beforeEach(() => {
    isComputer = true;
    isSupported = true;
    hasHappened.set(false);
    FakeStage.last = null;
    load.mockReset().mockResolvedValue({ CharacterStage: FakeStage });
    vi.stubGlobal('matchMedia', () => ({
      matches: isComputer,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    TestBed.configureTestingModule({
      imports: [AppTestingModule, MemberBannerComponent],
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        {
          provide: CharacterStageLoader,
          useValue: { load, isSupported: () => isSupported },
        },
        { provide: VisitorGesture, useValue: { watch: vi.fn(), hasHappened } },
      ],
    });
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const page = () => fixture.nativeElement as HTMLElement;
  const find = (selector: string) => page().querySelector(selector);
  const text = (selector: string) =>
    find(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const player = () => find('button.player') as HTMLButtonElement;

  function create(mcUuid: string) {
    fixture = TestBed.createComponent(MemberBannerComponent);
    fixture.componentRef.setInput('name', 'GingerSong');
    fixture.componentRef.setInput('mcUuid', mcUuid);
    fixture.componentRef.setInput('pictures', []);
    fixture.detectChanges();
  }

  /** His page, once the part that makes him live has arrived. */
  async function openHisPage(isMotionAllowed = true, mcUuid = GINGERSONG) {
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(
      isMotionAllowed,
    );
    create(mcUuid);
    const [block] = await fixture.getDeferBlocks();
    await block.render(DeferBlockState.Complete);
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function awake(): Promise<FakeStage> {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(find('.freeze')).not.toBeNull();
    });
    fixture.detectChanges();
    return FakeStage.last!;
  }

  it('laisse leur image aux autres joueurs, sans rien de plus', async () => {
    create(SOMEONE);
    expect(find('img.skin')).not.toBeNull();
    expect(find('.gift')).toBeNull();
    expect(page().classList).not.toContain('gifted');
    expect(await fixture.getDeferBlocks()).toHaveLength(0);
  });

  it('dit pourquoi il a un cadeau avant que rien ne soit chargé', () => {
    create(GINGERSONG);
    expect(text('app-gift-plaque')).toContain('trente joueurs');
    expect(find('app-gift')).toBeNull();
    expect(find('img.skin')).not.toBeNull();
  });

  it('retire le cadeau avec l’image qui manque', () => {
    create(GINGERSONG);
    find('img.skin')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(find('.gift')).toBeNull();
  });

  it('prend vie au premier geste sur un ordinateur, avec sa seule histoire', async () => {
    await openHisPage();
    expect(load).not.toHaveBeenCalled();
    hasHappened.set(true);
    const stage = await awake();
    const { STORY } = await import('../gift/animations/gingersong');
    expect(stage.add.mock.calls.map(([rank, story]) => [rank, story])).toEqual([
      [0, STORY],
    ]);
    expect(find('img.skin')?.classList).toContain('alive');
    expect(stage.settings.isSparing).toBe(false);
  });

  it('donne à la scène les fichiers des invités, dans l’ordre de l’histoire', async () => {
    await openHisPage(true, SHAEVELGO);
    hasHappened.set(true);
    const stage = await awake();
    const [[, story, his, guestFiles]] = stage.add.mock.calls;
    const guests = story.animation.guests!;
    const plain = (mcUuid: string) => mcUuid.replaceAll('-', '');
    expect(plain(his.skin)).toContain(plain(SHAEVELGO));
    expect(guests).toHaveLength(2);
    expect(guestFiles).toHaveLength(2);
    guests.forEach(({ mcUuid }, rank) => {
      const { outfit, skin, cape } = guestFiles![rank];
      for (const file of [outfit, skin, cape]) {
        expect(plain(file)).toContain(plain(mcUuid));
      }
    });
  });

  it('joue au survol, au clavier et au clic', async () => {
    await openHisPage();
    hasHappened.set(true);
    const stage = await awake();
    stage.choose.mockClear();
    for (const type of ['pointerenter', 'pointerleave']) {
      const event = Object.assign(new Event(type), { pointerType: 'mouse' });
      player().dispatchEvent(event);
    }
    expect(stage.choose.mock.calls).toEqual([[0], [null]]);
    player().click();
    expect(stage.perform).toHaveBeenCalledWith(0);
    expect(player().textContent).toContain('Voir GingerSong s’animer');
  });

  it('attend le doigt sur un téléphone, puis joue une fois', async () => {
    isComputer = false;
    await openHisPage();
    hasHappened.set(true);
    await fixture.whenStable();
    expect(load).not.toHaveBeenCalled();
    expect(text('.wake')).toBe('▶ L’animer');
    player().click();
    const stage = await awake();
    expect(stage.settings.isSparing).toBe(true);
    expect(stage.perform.mock.calls).toEqual([[0]]);
    expect(stage.playInGroupsThenInTurn).not.toHaveBeenCalled();
  });

  it('montre de quoi il s’agit pendant qu’il joue', async () => {
    await openHisPage();
    hasHappened.set(true);
    const { settings } = await awake();
    settings.onPlay(0, 'Son histoire');
    fixture.detectChanges();
    expect(text('.tale')).toBe('Son histoire');
    expect(page().classList).toContain('playing');
    settings.onPlay(0, null);
    fixture.detectChanges();
    expect(find('.tale')).toBeNull();
    expect(page().classList).not.toContain('playing');
  });

  it('se fige au bouton, et rend son image', async () => {
    await openHisPage();
    hasHappened.set(true);
    const stage = await awake();
    (find('.freeze') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(stage.dispose).toHaveBeenCalledTimes(1);
    expect(find('img.skin')?.classList).not.toContain('alive');
    expect(text('.wake')).toBe('▶ L’animer');
  });

  it.each([
    ['avec le mouvement réduit', false, true],
    ['sans WebGL', true, false],
  ])('garde l’image et la mention %s', async (_, isMotionAllowed, canDraw) => {
    isSupported = canDraw;
    await openHisPage(isMotionAllowed);
    hasHappened.set(true);
    await fixture.whenStable();
    expect(find('button.player')).toBeNull();
    expect(text('app-gift-plaque')).toContain('trente joueurs');
    expect(load).not.toHaveBeenCalled();
  });

  it('ne charge rien sur le serveur', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    create(GINGERSONG);
    await fixture.whenStable();
    expect(find('img.skin')).not.toBeNull();
    expect(text('app-gift-plaque')).toContain('trente joueurs');
    expect(load).not.toHaveBeenCalled();
  });
});
