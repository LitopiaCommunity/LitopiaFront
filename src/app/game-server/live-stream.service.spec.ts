import { ApplicationRef, NgZone, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Subscription } from 'rxjs';
import { FakeEventSource } from '../../testing/fake-event-source';
import { RuntimeConfigService } from '../runtime-config.service';
import { LiveState, LiveStreamService } from './live-stream.service';

interface Count {
  count: number;
}

describe('LiveStreamService', () => {
  let states: LiveState<Count>[];
  let subscription: Subscription | undefined;
  let hidden: boolean;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    FakeEventSource.install();
    states = [];
  });

  afterEach(() => {
    subscription?.unsubscribe();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function configure(platform: 'browser' | 'server') {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    vi.spyOn(
      TestBed.inject(RuntimeConfigService),
      'apiBasePath',
      'get',
    ).mockReturnValue('https://api.example.test');
  }

  function subscribe() {
    subscription = TestBed.inject(LiveStreamService)
      .watch<Count>('/api/count/stream', 'count')
      .subscribe((state) => states.push(state));
  }

  function watch(platform: 'browser' | 'server' = 'browser') {
    configure(platform);
    subscribe();
  }

  function setHidden(value: boolean) {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  }

  const lastState = () => states[states.length - 1];

  it('ouvre le flux à l’adresse de l’API et donne chaque valeur', () => {
    watch();
    expect(FakeEventSource.last.url).toBe(
      'https://api.example.test/api/count/stream',
    );
    expect(lastState()).toEqual({ status: 'connecting', outdated: false });

    FakeEventSource.last.send('count', { count: 3 });
    expect(lastState()).toEqual({
      status: 'live',
      value: { count: 3 },
      outdated: false,
    });
  });

  it('n’ouvre rien pendant le rendu serveur', () => {
    watch('server');
    expect(FakeEventSource.opened.length).toBe(0);
    expect(states).toEqual([{ status: 'connecting', outdated: false }]);
  });

  it('ferme le flux quand plus personne n’écoute', () => {
    watch();
    subscription?.unsubscribe();
    expect(FakeEventSource.stillOpen.length).toBe(0);

    setHidden(false);
    vi.advanceTimersByTime(300_000);
    expect(FakeEventSource.opened.length).toBe(1);
  });

  it('ferme le flux quand l’onglet est caché, et le rouvre ensuite', () => {
    watch();
    FakeEventSource.last.send('count', { count: 3 });

    setHidden(true);
    expect(FakeEventSource.stillOpen.length).toBe(0);
    expect(lastState()).toMatchObject({
      status: 'connecting',
      value: { count: 3 },
    });
    vi.advanceTimersByTime(300_000);
    expect(FakeEventSource.opened.length).toBe(1);

    setHidden(false);
    expect(FakeEventSource.stillOpen.length).toBe(1);
  });

  it('attend que l’onglet soit visible pour ouvrir le flux', () => {
    hidden = true;
    watch();
    expect(FakeEventSource.opened.length).toBe(0);

    setHidden(false);
    expect(FakeEventSource.opened.length).toBe(1);
  });

  it('se reconnecte après une coupure, de plus en plus lentement', () => {
    watch();
    FakeEventSource.last.send('count', { count: 3 });
    FakeEventSource.last.fail();
    expect(lastState()).toEqual({
      status: 'interrupted',
      value: { count: 3 },
      outdated: false,
    });
    expect(FakeEventSource.stillOpen.length).toBe(0);

    vi.advanceTimersByTime(1_999);
    expect(FakeEventSource.opened.length).toBe(1);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.opened.length).toBe(2);

    FakeEventSource.last.fail();
    vi.advanceTimersByTime(3_999);
    expect(FakeEventSource.opened.length).toBe(2);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.opened.length).toBe(3);

    // A connection that works starts the count again
    FakeEventSource.last.send('count', { count: 4 });
    FakeEventSource.last.fail();
    vi.advanceTimersByTime(2_000);
    expect(FakeEventSource.opened.length).toBe(4);
  });

  it('n’attend jamais plus d’une minute entre deux essais', () => {
    watch();
    for (let i = 0; i < 12; i++) {
      FakeEventSource.last.fail();
      vi.advanceTimersByTime(60_000);
      expect(FakeEventSource.stillOpen.length).toBe(1);
    }
  });

  it('rouvre un flux devenu muet, mais pas tant que les pings arrivent', () => {
    watch();
    for (let i = 0; i < 10; i++) {
      vi.advanceTimersByTime(20_000);
      FakeEventSource.last.sendRaw('ping', '');
    }
    expect(FakeEventSource.opened.length).toBe(1);

    vi.advanceTimersByTime(65_000);
    expect(lastState().status).toBe('interrupted');
    vi.advanceTimersByTime(2_000);
    expect(FakeEventSource.opened.length).toBe(2);
  });

  it('rouvre le flux après un message illisible', () => {
    watch();
    FakeEventSource.last.send('count', { count: 3 });
    FakeEventSource.last.sendRaw('count', '{"count":');
    expect(lastState()).toMatchObject({
      status: 'interrupted',
      value: { count: 3 },
    });
    vi.advanceTimersByTime(3_000);
    expect(FakeEventSource.opened.length).toBe(2);
    expect(FakeEventSource.stillOpen.length).toBe(1);
  });

  it('dit que la valeur est périmée après une minute de coupure, essais compris', () => {
    watch();
    FakeEventSource.last.send('count', { count: 3 });
    vi.advanceTimersByTime(50_000);
    FakeEventSource.last.fail();
    vi.advanceTimersByTime(30_000);
    FakeEventSource.last.fail();
    vi.advanceTimersByTime(29_999);
    expect(lastState().outdated).toBe(false);
    vi.advanceTimersByTime(1);
    expect(lastState()).toEqual({
      status: 'interrupted',
      value: { count: 3 },
      outdated: true,
    });

    vi.advanceTimersByTime(60_000);
    FakeEventSource.last.send('count', { count: 4 });
    expect(lastState()).toEqual({
      status: 'live',
      value: { count: 4 },
      outdated: false,
    });
  });

  it('n’empêche pas l’application d’être stable, même en attente d’un nouvel essai', async () => {
    vi.useRealTimers(); // Angular only sees the real ones
    configure('browser');
    TestBed.inject(NgZone).run(() => {
      subscribe();
      FakeEventSource.last.fail();
    });

    await TestBed.inject(ApplicationRef).whenStable();
    expect(TestBed.inject(NgZone).hasPendingMacrotasks).toBe(false);
    expect(lastState().status).toBe('interrupted');
  });
});
