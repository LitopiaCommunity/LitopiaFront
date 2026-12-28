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

  it('côté serveur, n’attend pas une API lente', () => {
    watch('server');
    const slow = request();
    vi.advanceTimersByTime(400);
    expect(slow.cancelled).toBe(true);
    expect(state).toEqual({ status: 'loading' });
  });
});
