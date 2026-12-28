import { inputBinding, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BLUEMAP_EMBED_FACTORY } from '@litopiacommunity/bluemap-angular';
import type { ResolvedLivePlayerState } from '@litopiacommunity/bluemap-core';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import {
  fakeEmbedFactory,
  FakeMapEmbed,
} from '../../../../testing/fake-map-embed';
import { stubRelief } from '../../../../testing/fake-relief';
import { eyeOfCamera } from '../../../map/engine/camera-path';
import { Motion } from '../../../motion/motion.service';
import { AtlasStageComponent, AtlasView } from './atlas-stage.component';
import { HiddenRoom } from './overview';
import { playerMarkerId, Pursuit } from './player-markers';

const NOBODY_HIDES: HiddenRoom = { left: 0, right: 0, bottom: 0 };

function playerAt(x: number, isForeign = false) {
  return {
    uuid: 'a-b',
    name: 'Dreidro',
    foreign: isForeign,
    position: { x, y: 64, z: 0 },
  } as ResolvedLivePlayerState;
}

describe('la scène de l’Atlas en direct', () => {
  const view = signal<AtlasView>(undefined!);
  const pursuit = signal<Pursuit | null>(null);
  const hidden = signal(NOBODY_HIDES);
  let isMotionAllowed: boolean;
  let isPageHidden: boolean;
  let ground: number | null;
  /** The browser says that the map has another size. */
  let onResize: () => void;
  let fixture: ComponentFixture<AtlasStageComponent>;
  let embed: FakeMapEmbed;

  beforeEach(async () => {
    isMotionAllowed = true;
    isPageHidden = false;
    ground = null;
    stubRelief(() => ground);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(follow: () => void) {
          onResize = follow;
        }
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => isPageHidden);
    view.set({
      folder: '/maps',
      mapId: 'overworld',
      camera: null,
      followsGround: true,
      hasNight: true,
      roof: null,
      hiresSources: [],
    });
    pursuit.set(null);
    hidden.set(NOBODY_HIDES);
    const fake = fakeEmbedFactory();
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [{ provide: BLUEMAP_EMBED_FACTORY, useValue: fake.factory }],
    });
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockImplementation(
      () => isMotionAllowed,
    );
    fixture = TestBed.createComponent(AtlasStageComponent, {
      bindings: [
        inputBinding('view', view),
        inputBinding('pins', () => []),
        inputBinding('routes', () => []),
        inputBinding('isLive', () => true),
        inputBinding('pursuit', pursuit),
        inputBinding('hidden', hidden),
      ],
    });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fake.embeds).toHaveLength(1);
    });
    [embed] = fake.embeds;
    await settle();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** Not `whenStable`: the scene keeps a timer for as long as no tile comes. */
  async function settle() {
    for (let turn = 0; turn < 3; turn++) {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
    }
  }

  /** The server says where he is, and the engine draws his marker there. */
  async function show(player: ResolvedLivePlayerState | null) {
    const id = playerMarkerId('a-b');
    if (player && !player.foreign) {
      const { x, y, z } = player.position;
      embed.markerPositions.set(id, { x, y: y + 2, z });
    } else {
      embed.markerPositions.delete(id);
    }
    embed.showPlayers(player ? [player] : []);
    await settle();
  }

  async function follow() {
    pursuit.set({ uuid: 'a-b' });
    await vi.waitFor(async () => {
      await settle();
      expect(embed.drive).toHaveBeenCalled();
    });
  }

  /** What the camera does on a frame of the last drive. */
  const frame = (elapsed: number) => embed.drive.mock.lastCall![0](elapsed);
  const press = () =>
    fixture.nativeElement.dispatchEvent(new Event('pointerdown'));
  const lastPatch = () =>
    JSON.stringify(embed.session.patchConfig.mock.lastCall);

  it('fait glisser les joueurs, sauf pour qui a demandé moins de mouvement', async () => {
    await show(playerAt(0));
    expect(lastPatch()).toContain('"moveDurationMs":1000');

    isMotionAllowed = false;
    await show(playerAt(5));
    expect(lastPatch()).toContain('joueur:a-b');
    expect(lastPatch()).not.toContain('moveDurationMs');
  });

  it('suit le repère du joueur en une seule fois, sans relancer la caméra à chaque position', async () => {
    await show(playerAt(0));
    await follow();
    const flights = embed.flyTo.mock.calls.length;
    frame(0);
    for (const x of [5, 10, 15]) {
      await show(playerAt(x));
      expect(frame(2_000 + x)!.position.x).toBeCloseTo(x);
    }
    expect(embed.drive).toHaveBeenCalledOnce();
    expect(embed.flyTo).toHaveBeenCalledTimes(flights);
  });

  it('va le voir sans le suivre en mouvement réduit', async () => {
    isMotionAllowed = false;
    await show(playerAt(0));
    embed.flyTo.mockClear();
    pursuit.set({ uuid: 'a-b' });
    await vi.waitFor(async () => {
      await settle();
      expect(embed.flyTo).toHaveBeenCalled();
    });
    await show(playerAt(5));
    expect(embed.drive).not.toHaveBeenCalled();
    expect(embed.flyTo).toHaveBeenCalledOnce();
  });

  it('rend la caméra au visiteur qui la prend', async () => {
    await show(playerAt(0));
    await follow();
    embed.stopDrive.mockClear();
    press();
    expect(embed.stopDrive).toHaveBeenCalledOnce();
    await show(playerAt(5));
    expect(embed.drive).toHaveBeenCalledOnce();

    // Nothing more to stop: a long flight is a drive too
    press();
    expect(embed.stopDrive).toHaveBeenCalledOnce();
  });

  it('ne le suit pas si le visiteur prend la caméra pendant l’approche', async () => {
    await show(playerAt(0));
    let arrive = () => undefined as void;
    embed.flyTo.mockImplementationOnce(
      () => new Promise<void>((resolve) => (arrive = resolve)),
    );
    embed.flyTo.mockClear();
    pursuit.set({ uuid: 'a-b' });
    await vi.waitFor(async () => {
      await settle();
      expect(embed.flyTo).toHaveBeenCalled();
    });
    press();
    arrive();
    await settle();
    expect(embed.drive).not.toHaveBeenCalled();
  });

  it('monte au-dessus du sol, puis rend au visiteur la même image, posée sur le sol', async () => {
    ground = 100;
    await show(playerAt(0));
    await follow();
    expect(lastPatch()).toContain('"terrainFollowing":false');
    frame(0);
    await settle();
    for (let elapsed = 0; elapsed < 5_000; elapsed += 20) {
      frame(elapsed);
    }
    const seen = frame(5_000)!;
    expect(eyeOfCamera(seen).y).toBeGreaterThan(130);

    vi.spyOn(embed, 'getLiveCamera').mockReturnValue(seen);
    embed.flyTo.mockClear();
    embed.session.patchConfig.mockClear();
    press();
    await settle();
    expect(embed.flyTo).toHaveBeenCalledExactlyOnceWith(expect.anything(), {
      durationMs: 0,
    });
    const landed = {
      ...seen,
      ...(embed.flyTo.mock.lastCall as unknown[])[0]!,
    };
    expect(eyeOfCamera(landed).y).toBeCloseTo(eyeOfCamera(seen).y);
    expect(eyeOfCamera(landed).z).toBeCloseTo(eyeOfCamera(seen).z);
    expect(landed.position.y).toBeGreaterThan(80);
    expect(lastPatch()).toContain('"terrainFollowing":true');
  });

  it('laisse la caméra en place quand le joueur part, et retourne à lui quand il revient', async () => {
    await show(playerAt(0));
    for (const away of [null, playerAt(3, true)]) {
      embed.drive.mockClear();
      await follow();
      await show(away);
      expect(frame(3_000)).toBeNull();
      embed.flyTo.mockClear();
      await show(away);
      expect(embed.flyTo).not.toHaveBeenCalled();

      await show(playerAt(40));
      await vi.waitFor(async () => {
        await settle();
        expect(embed.drive).toHaveBeenCalledTimes(2);
      });
      expect(embed.flyTo).toHaveBeenCalled();
      frame(0);
      expect(frame(3_000)!.position.x).toBeCloseTo(40);
    }
  });

  it('le retrouve sur une carte qui a dû redémarrer', async () => {
    await show(playerAt(0));
    await follow();
    // Its drive is gone without a word
    embed.showPlayers([]);
    await settle();
    await show(playerAt(10));
    await vi.waitFor(async () => {
      await settle();
      expect(embed.drive).toHaveBeenCalledTimes(2);
    });
  });

  it('ne revient pas à un joueur que le visiteur a quitté', async () => {
    await show(playerAt(0));
    await follow();
    await show(null);
    frame(3_000);
    press();
    await settle();
    embed.flyTo.mockClear();
    await show(playerAt(40));
    expect(embed.flyTo).not.toHaveBeenCalled();
    expect(embed.drive).toHaveBeenCalledOnce();
  });

  it('arrête de le suivre quand on demande un lieu ou une autre dimension', async () => {
    await show(playerAt(0));
    await follow();
    embed.stopDrive.mockClear();
    view.update((shown) => ({ ...shown, mapId: 'nether' }));
    await settle();
    expect(embed.stopDrive).toHaveBeenCalled();
    await show(playerAt(5));
    expect(embed.drive).toHaveBeenCalledOnce();
  });

  it('le garde au milieu quand un panneau s’ouvre, sans sauter', async () => {
    vi.spyOn(
      fixture.nativeElement as HTMLElement,
      'getBoundingClientRect',
    ).mockReturnValue(new DOMRect(0, 0, 1_000, 500));
    await show(playerAt(0));
    await follow();
    frame(0);
    const before = frame(2_000)!.position.x;
    hidden.set({ ...NOBODY_HIDES, left: 300 });
    await settle();
    expect(frame(2_016)!.position.x).toBeCloseTo(before, 1);
    expect(frame(4_000)!.position.x).toBeLessThan(before - 10);
    expect(embed.drive).toHaveBeenCalledOnce();
  });

  it('le garde au milieu quand la carte change de taille, même seule comme en plein écran', async () => {
    const box = vi
      .spyOn(fixture.nativeElement as HTMLElement, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 1_000, 500));
    hidden.set({ ...NOBODY_HIDES, left: 300 });
    await show(playerAt(0));
    await follow();
    frame(0);
    const before = frame(2_000)!.position.x;
    box.mockReturnValue(new DOMRect(0, 0, 1_000, 250));
    onResize();
    frame(2_016);
    expect(frame(4_000)!.position.x).toBeCloseTo(before * 2);
  });

  it('ne demande plus rien derrière un autre onglet, et reprend au retour', async () => {
    await show(playerAt(0));
    await follow();
    frame(0);
    isPageHidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();
    expect(lastPatch()).toContain('"refreshPlayersMs":0');

    isPageHidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    await show(playerAt(60));
    expect(frame(90_000)!.position.x).toBeCloseTo(60);
    expect(embed.drive).toHaveBeenCalledOnce();
  });
});
