import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Subscription } from 'rxjs';
import { FakeEventSource } from '../../testing/fake-event-source';
import { ALEX_UUID, playerStats } from '../../testing/game-data';
import { LivePlayerStatsDto, PlayerStatsDto } from '../apis/litopia-api';
import { FRESH_REQUEST } from '../pages/profil/fresh-request';
import { PlayerStatsService, PlayerStatsState } from './player-stats.service';

describe('PlayerStatsService', () => {
  let http: HttpTestingController;
  let state: PlayerStatsState;
  let subscription: Subscription;

  beforeEach(() => {
    vi.useFakeTimers();
    FakeEventSource.install();
  });

  afterEach(() => {
    subscription.unsubscribe();
    http.verify();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function watch(platform: 'browser' | 'server' = 'browser') {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    subscription = TestBed.inject(PlayerStatsService)
      .watch(ALEX_UUID)
      .subscribe((value) => (state = value));
  }

  const request = () =>
    http.expectOne((req) =>
      req.url.endsWith(`/api/minecraft-users/${ALEX_UUID}/stats`),
    );
  const live = (changes: Partial<LivePlayerStatsDto> = {}) =>
    FakeEventSource.last.send('stats', {
      minecraftUUID: ALEX_UUID,
      online: true,
      at: '2026-12-28T10:00:00Z',
      distanceCm: 12_345_900,
      blocksMined: 4_322,
      playTimeTicks: 720_040,
      ...changes,
    });
  const shown = (): PlayerStatsDto => {
    if (state.status !== 'known') {
      throw new Error(`No statistics: ${state.status}`);
    }
    return state.stats;
  };

  it('remplace les totaux du relevé par ceux du direct', () => {
    watch();
    request().flush(playerStats({ online: true }));
    expect(shown().summary.blocksMined).toBe(4_321);

    live();
    expect(shown().summary).toEqual({
      ...playerStats().summary,
      distanceCm: 12_345_900,
      blocksMined: 4_322,
      playTimeTicks: 720_040,
    });
    expect(shown().updatedAt).toBe('2026-12-28T10:00:00Z');
    expect(state).toHaveProperty('live', true);
  });

  it('ajoute au relevé les statistiques changées, sans perdre les précédentes', () => {
    watch();
    // The stream is often faster than the record: its first changes wait for it
    live({
      world: 'LitopiaS9',
      deaths: 8,
      stats: { 'minecraft:mined': { 'minecraft:stone': 4_001 } },
    });
    live({
      world: 'LitopiaS9',
      jumps: 9_001,
      stats: {
        'minecraft:mined': { 'minecraft:dirt': 1 },
        'minecraft:custom': { 'minecraft:walk_one_cm': 2_346_000 },
      },
    });
    request().flush(playerStats({ online: true }));

    expect(shown().stats).toEqual({
      'minecraft:mined': {
        'minecraft:stone': 4_001,
        'minecraft:oak_log': 321,
        'minecraft:dirt': 1,
      },
      'minecraft:custom': {
        ...playerStats().stats['minecraft:custom'],
        'minecraft:walk_one_cm': 2_346_000,
      },
    });
    expect(shown().summary).toMatchObject({ jumps: 9_001, mobKills: 250 });
  });

  it('ne fait jamais reculer une valeur', () => {
    watch();
    request().flush(playerStats({ online: true }));
    const world = 'LitopiaS9';
    const stats = { 'minecraft:mined': { 'minecraft:stone': 4_010 } };
    live({ world, deaths: 9, stats });
    const before = shown();

    // The API has just restarted from what it had saved
    const older = { 'minecraft:mined': { 'minecraft:stone': 4_005 } };
    live({ world, deaths: 8, blocksMined: 4_300, stats: older });
    expect(shown().summary).toEqual(before.summary);
    expect(shown().stats['minecraft:mined']).toBe(before.stats['minecraft:mined']);
  });

  it('relit le relevé quand le joueur change de monde, sans mélanger les deux', () => {
    watch();
    request().flush(playerStats({ online: true }));
    live({ world: 'LitopiaS9', deaths: 9 });
    const newWorld = {
      world: 'LitopiaS10',
      deaths: 1,
      stats: { 'minecraft:mined': { 'minecraft:stone': 3 } },
    };
    live(newWorld);
    expect(shown().world).toBe('LitopiaS9');
    expect(shown().stats).toEqual(playerStats().stats);

    vi.advanceTimersByTime(2_000);
    const summary = { ...playerStats().summary, deaths: 0, mobKills: 0 };
    request().flush(
      playerStats({ world: 'LitopiaS10', online: true, summary, stats: {} }),
    );
    expect(shown().summary).toMatchObject({ deaths: 1, mobKills: 0 });
    expect(shown().stats).toEqual(newWorld.stats);
  });

  it('relit le relevé complet quand le joueur arrive, puis quand il repart', () => {
    watch();
    request().flush(playerStats());
    live({ online: false });
    vi.advanceTimersByTime(2_000);
    http.expectNone(() => true);

    live({ online: true });
    expect(shown().online).toBe(true);
    vi.advanceTimersByTime(2_000);
    const again = request();
    expect(again.request.context.get(FRESH_REQUEST)).toBe(true);
    again.flush(playerStats({ online: true }));

    live({ online: false });
    vi.advanceTimersByTime(2_000);
    const summary = { ...playerStats().summary, deaths: 8 };
    request().flush(playerStats({ summary }));
    expect(shown().summary.deaths).toBe(8);
    expect(shown().online).toBe(false);
  });

  it('garde ce qui est affiché quand une relecture échoue', () => {
    watch();
    request().flush(playerStats());
    live();
    vi.advanceTimersByTime(2_000);
    request().flush(null, { status: 500, statusText: 'Error' });
    expect(shown().summary.deaths).toBe(7);
  });

  it('attend la première connexion d’un joueur sans relevé', () => {
    watch();
    request().flush(null, { status: 404, statusText: 'Not Found' });
    expect(state).toEqual({ status: 'none' });

    live();
    expect(state).toEqual({ status: 'none' });
    vi.advanceTimersByTime(2_000);
    request().flush(playerStats({ online: true }));
    expect(state.status).toBe('known');
  });

  it('dit que l’API est en erreur', () => {
    watch();
    request().flush(null, { status: 500, statusText: 'Error' });
    expect(state).toEqual({ status: 'error' });
  });

  it('relit après une erreur, même si le flux n’envoie que des pings', () => {
    watch();
    request().flush(null, { status: 502, statusText: 'Bad Gateway' });
    vi.advanceTimersByTime(30_000);
    request().flush(null, { status: 502, statusText: 'Bad Gateway' });
    expect(state).toEqual({ status: 'error' });

    FakeEventSource.last.sendRaw('ping', '');
    vi.advanceTimersByTime(30_000);
    request().flush(playerStats());
    expect(state.status).toBe('known');
    vi.advanceTimersByTime(30_000);
    http.expectNone(() => true);
  });

  it('relit jusqu’à la réponse quand le direct arrive avant l’API', () => {
    watch();
    request().flush(null, { status: 502, statusText: 'Bad Gateway' });
    live();
    vi.advanceTimersByTime(2_000);
    request().flush(null, { status: 502, statusText: 'Bad Gateway' });

    vi.advanceTimersByTime(20_000);
    live();
    vi.advanceTimersByTime(10_000);
    request().flush(playerStats({ online: true }));
    expect(shown().summary.blocksMined).toBe(4_322);
  });

  it('ne dit plus que le joueur est en jeu après une longue coupure', () => {
    watch();
    request().flush(playerStats({ online: true }));
    live();
    FakeEventSource.last.fail();
    expect(shown().online).toBe(true);

    vi.advanceTimersByTime(60_000);
    expect(shown().online).toBe(false);
    expect(shown().updatedAt).toBe('2026-12-28T10:00:00Z');
    expect(shown().summary.blocksMined).toBe(4_322);
  });

  it('suit la vie et l’armure du direct, et les oublie quand le joueur part', () => {
    const full = { health: 20, maxHealth: 20, armor: 0 };
    const hurt = { health: 7.5, maxHealth: 20, armor: 8 };
    watch();
    request().flush(playerStats({ online: true, vitals: full }));
    expect(shown().vitals).toEqual(full);

    live({ vitals: hurt });
    expect(shown().vitals).toEqual(hurt);

    live({ vitals: full });
    expect(shown().vitals).toEqual(full);

    live({ online: false, vitals: null });
    expect(shown().vitals).toBeNull();
    vi.advanceTimersByTime(2_000);
    request().flush(playerStats());
  });

  it('oublie la vie et l’armure après une longue coupure', () => {
    const vitals = { health: 20, maxHealth: 20, armor: 0 };
    watch();
    request().flush(playerStats({ online: true, vitals }));
    live({ vitals });
    FakeEventSource.last.fail();
    expect(shown().vitals).toEqual(vitals);

    vi.advanceTimersByTime(60_000);
    expect(shown().vitals).toBeNull();
  });

  it('n’affiche ni vie ni armure avec une API qui ne les envoie pas encore', () => {
    watch();
    const old = playerStats({ online: true }) as Partial<PlayerStatsDto>;
    delete old.vitals;
    request().flush(old);
    expect(shown().vitals).toBeNull();

    live();
    expect(shown().vitals).toBeNull();
  });

  it('côté serveur, n’attend pas une API lente', () => {
    watch('server');
    const slow = request();
    vi.advanceTimersByTime(400);
    expect(slow.cancelled).toBe(true);
    expect(state).toEqual({ status: 'loading' });
  });
});
