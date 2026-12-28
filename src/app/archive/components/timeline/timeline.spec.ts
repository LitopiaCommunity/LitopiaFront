import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { SEASONS } from '../../../../testing/archive/views';
import { EventCard } from '../../../apis/archive-api';
import { typeset } from '../../french-text';
import { lanternPaths } from './lantern/lantern-drawing';
import { TimelineComponent } from './timeline.component';
import { timelineGroups } from './timeline-groups';

const { events } = SEASONS.rich;

const event = (id: string, change: Partial<EventCard>): EventCard => ({
  ...events[0],
  id,
  dateLabel: null,
  datePrecision: 'day',
  ...change,
});

describe('timelineGroups', () => {
  const story = [
    event('a', { date: '2020-06-28' }),
    event('b', { date: '2020-06-30' }),
    event('c', { date: '2020-01-01', datePrecision: 'year' }),
    event('d', { date: '2021-01-02' }),
    event('e', { date: null, datePrecision: 'season' }),
  ];

  it('range par mois, sans couper pour une date vague', () => {
    const groups = timelineGroups(story, 'month');
    expect(groups.map(({ label }) => label)).toEqual([
      'Juin 2020',
      'Janvier 2021',
      'Pendant la saison',
    ]);
    expect(groups[0].items.length).toBe(3);
  });

  it('range par année, et change de côté d’un événement à l’autre', () => {
    const groups = timelineGroups(story, 'year');
    expect(groups.map(({ id }) => id)).toEqual(['2020', '2021', 'undated']);
    expect(
      groups.flatMap(({ items }) => items.map(({ side }) => side)),
    ).toEqual(['left', 'right', 'left', 'right', 'left']);
  });

  it('nomme l’année quand on ne sait rien de plus', () => {
    expect(timelineGroups([story[2]], 'month')[0].label).toBe('2020');
  });
});

describe('la lanterne', () => {
  it('a une couleur par tracé, et une flamme qui s’éteint', () => {
    const paths = lanternPaths();
    expect(paths.every(({ d }) => d.startsWith('M'))).toBe(true);
    expect(paths.filter(({ isFlame }) => isFlame).length).toBe(4);
  });
});

describe('la ligne du temps', () => {
  let see: (isPassed: (element: Element) => boolean) => void;
  const disconnect = vi.fn();

  /** The browser of the tests has neither animations nor observers. */
  function fakeBrowser(reduced = false) {
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        private readonly targets: Element[] = [];
        constructor(
          callback: IntersectionObserverCallback,
          { rootMargin }: IntersectionObserverInit = {},
        ) {
          // The other observers are those of the reveals
          if (rootMargin?.includes('-34%')) {
            see = (isPassed) =>
              callback(
                this.targets.map(
                  (target) =>
                    ({
                      target,
                      isIntersecting: isPassed(target),
                    }) as unknown as IntersectionObserverEntry,
                ),
                this as unknown as IntersectionObserver,
              );
          }
        }
        observe(target: Element) {
          this.targets.push(target);
        }
        unobserve = vi.fn();
        disconnect = disconnect;
      },
    );
    Object.assign(Element.prototype, {
      animate: () => ({ pause: vi.fn(), play: vi.fn(), cancel: vi.fn() }),
    });
  }

  function render(shown = events.slice(0, 4)) {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    const fixture = TestBed.createComponent(TimelineComponent);
    fixture.componentRef.setInput('events', shown);
    const reached: (string | undefined)[] = [];
    fixture.componentInstance.reached.subscribe((last) =>
      reached.push(last?.id),
    );
    fixture.detectChanges();
    fixture.detectChanges();
    return { fixture, reached, element: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'animate');
    disconnect.mockClear();
  });

  it('est toute éclairée sans observateur ni animation', () => {
    const { element } = render();
    expect(element.classList).not.toContain('asleep');
    expect(element.querySelectorAll('li').length).toBe(4);
    expect(element.querySelector('li a')!.getAttribute('href')).toBe(
      `/evenements/${events[0].slug}`,
    );
  });

  it('reste éclairée pour qui a demandé moins de mouvement', () => {
    fakeBrowser(true);
    expect(render().element.classList).not.toContain('asleep');
  });

  it('s’éclaire à mesure que l’on descend, et s’éteint quand on remonte', () => {
    fakeBrowser();
    const { fixture, element, reached } = render();
    const items = [...element.querySelectorAll('li')];
    expect(element.classList).toContain('asleep');

    see((target) => target === element || items.indexOf(target as never) < 3);
    expect(element.classList).toContain('lit');
    expect(element.querySelectorAll('li.lit').length).toBe(3);

    // An element whose class Angular writes again keeps its light
    fixture.detectChanges();
    expect(element.querySelectorAll('li.lit').length).toBe(3);

    see((target) => target === element);
    expect(element.querySelectorAll('li.lit').length).toBe(0);
    expect(reached).toEqual([events[2].id, undefined]);

    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
  });

  it('mène au premier événement que l’on ne connaissait pas', () => {
    const scrollIntoView = vi.fn();
    Object.assign(Element.prototype, { scrollIntoView });
    const { fixture, element } = render();
    document.body.append(element);
    fixture.componentInstance.goToFirstNew(
      new Set([events[0].id, events[2].id]),
    );
    expect(document.activeElement).toBe(element.querySelectorAll('li a')[1]);
    expect(scrollIntoView).toHaveBeenCalled();
    element.remove();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it('ne raconte que les événements importants', () => {
    const small = events.find(({ level, summary }) => level === 3 && summary)!;
    const great = events.find(({ level, summary }) => level === 1 && summary)!;
    const { element } = render([great, small]);
    expect(
      [...element.querySelectorAll('.text p')].map((p) => p.textContent),
    ).toEqual([typeset(great.summary!)]);
  });
});
