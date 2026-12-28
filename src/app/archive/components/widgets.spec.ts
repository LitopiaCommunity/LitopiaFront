import { HttpTestingController } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { SEASONS } from '../../../testing/archive/views';
import { EventCard, Media, SeasonId } from '../../apis/archive-api';
import { refsOf, refTable } from '../refs';
import { activityBySeason, activityOf } from './activity-chart/activity';
import { ActivityChartComponent } from './activity-chart/activity-chart.component';
import { AnecdoteCardComponent } from './anecdote-card/anecdote-card.component';
import {
  anecdoteLabel,
  anecdoteOfTheDay,
  anecdotesOf,
  shuffled,
  todayInFrance,
} from './anecdote-card/anecdotes';
import { fillsWindow } from './opening-banner/fills-window';
import { OpeningBannerComponent } from './opening-banner/opening-banner.component';
import { MomentListComponent } from './moment-list/moment-list.component';
import { NextChapterComponent } from './next-chapter/next-chapter.component';
import { PictureFanComponent } from './picture-fan/picture-fan.component';
import { COLUMNS, groundOf, outlineOf, ROWS, soilOf } from './terrain/terrain';
import { TerrainComponent } from './terrain/terrain.component';

function render<T>(component: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

const text = (element: Element | null) =>
  element?.textContent?.replace(/\s+/g, ' ').trim();

beforeEach(() => {
  TestBed.configureTestingModule({ imports: [AppTestingModule] });
});

describe('l’activité d’une saison', () => {
  const event = (date: string | null, changes: Partial<EventCard> = {}) =>
    ({ date, datePrecision: 'day', level: 3, ...changes }) as EventCard;
  const many = (date: string, count: number) =>
    Array.from({ length: count }, () => event(date));

  it('compte chaque mois, les silences compris', () => {
    const months = activityOf([
      ...many('2020-11-02', 9),
      event('2020-12-25', { level: 1 }),
      ...many('2021-02-01', 4),
      event('2021-03-01', { datePrecision: 'month' }),
    ]);
    expect(
      months.map(({ id, events, majorCount, year }) => [
        id,
        events.length,
        majorCount,
        year,
      ]),
    ).toEqual([
      ['2020-11', 9, 0, '2020'],
      ['2020-12', 1, 1, null],
      ['2021-01', 0, 0, '2021'],
      ['2021-02', 4, 0, null],
      ['2021-03', 1, 0, null],
    ]);
  });

  it('écarte les dates trop vagues, et ne dessine rien de trop maigre', () => {
    const vague = many('2020-01-01', 30).map((one) => ({
      ...one,
      datePrecision: 'year' as const,
    }));
    expect(activityOf([...vague, event(null)])).toEqual([]);
    // Three months
    expect(
      activityOf([
        ...many('2020-01-01', 9),
        ...many('2020-02-01', 9),
        ...many('2020-03-01', 9),
      ]),
    ).toEqual([]);
  });

  it('compte par saison ce qui a duré, les silences compris', () => {
    const seasons = ['s4', 's5', 's6', 's7'].map((id) => ({
      ...SEASONS.rich.refs[0],
      id,
      name: `Saison ${id[1]}`,
    }));
    const of = (season: SeasonId, count: number) =>
      many('2020-11-02', count).map((one) => ({ ...one, season }));
    const events = [...of('s4', 6), ...of('s5', 3), ...of('s7', 2)];

    expect(
      activityBySeason(events, seasons).map(
        ({ initial, events: { length } }) => [initial, length],
      ),
    ).toEqual([
      ['S4', 6],
      ['S5', 3],
      ['S6', 0],
      ['S7', 2],
    ]);
    // Two seasons
    expect(activityBySeason(of('s4', 20), seasons)).toEqual([]);
  });

  it('choisit un mois d’un clic, et le quitte d’un autre', () => {
    const { fixture, element } = render(ActivityChartComponent, {
      months: activityOf(SEASONS.rich.events),
    });
    const { month } = fixture.componentInstance;
    const july =
      element.querySelectorAll<HTMLButtonElement>('.column button')[1];
    expect(july.getAttribute('aria-label')).toBe(
      'Juillet 2020 : 41 événements, dont 1 essentiel',
    );

    july.click();
    fixture.detectChanges();
    expect(month()).toBe('2020-07');
    expect(july.getAttribute('aria-pressed')).toBe('true');
    document.body.append(element);
    expect(text(element.querySelector('[role=status]'))).toContain('Juillet');

    element.querySelector<HTMLButtonElement>('.legend button')!.click();
    fixture.detectChanges();
    expect(month()).toBeNull();
    // Its button is gone: the keyboard stays on the chart
    expect(document.activeElement).toBe(july);
    element.remove();
    july.click();
    july.click();
    expect(month()).toBeNull();
    expect(text(element.querySelector('.legend'))).toContain(
      '◆ Moment essentiel · Choisir un mois',
    );
  });
});

describe('« Le saviez-vous ? »', () => {
  const anecdotes = anecdotesOf(SEASONS.rich.events, []);

  it('ne prend que les petites histoires, assez nombreuses', () => {
    expect(anecdotes.length).toBeGreaterThan(8);
    expect(anecdotes.every(({ level }) => level === 3)).toBe(true);
    expect(anecdotesOf(anecdotes.slice(0, 4), [])).toEqual([]);
  });

  it('laisse de côté ce que racontent les grands moments', () => {
    const [told, ...others] = anecdotes;
    expect(anecdotesOf(SEASONS.rich.events, [told])).toEqual(others);
  });

  it('préfère les histoires illustrées, quand il y en a assez', () => {
    const illustrated = (count: number) =>
      SEASONS.rich.events
        .filter((event) => anecdotes.includes(event))
        .slice(0, 8)
        .map((event, index) => ({
          ...event,
          thumb: index < count ? 'image.webp' : null,
        }));
    expect(anecdotesOf(illustrated(5), []).length).toBe(5);
    expect(anecdotesOf(illustrated(4), []).length).toBe(8);
  });

  it('montre une gravure quand l’histoire n’a pas d’image', () => {
    const picture = (thumb: string | null) =>
      render(AnecdoteCardComponent, {
        anecdotes: [{ ...anecdotes[0], thumb }],
      }).element.querySelector('.picture')!;
    // The styles draw it in an empty frame: src/pixel/art/engraving.png
    expect(picture(null).children.length).toBe(0);
    expect(picture('image.webp').querySelector('app-archive-image')).not.toBe(
      null,
    );
  });

  const story = (date: string | null, thumb: string | null = null) =>
    ({ date, datePrecision: 'day', thumb }) as EventCard;

  it('commence par ce qui est arrivé à cette période de l’année', () => {
    const [march, newYear, lost] = [
      story('2021-03-10'),
      story('2020-12-31'),
      story(null),
    ];
    const first = (today: string) =>
      anecdoteOfTheDay([lost, march, newYear], today);
    expect(first('2026-03-10')).toBe(march);
    expect(anecdoteLabel(march, '2026-03-10')).toBe('Ce jour-là');
    // From a year to the next one
    expect(first('2026-01-02')).toBe(newYear);
    expect(anecdoteLabel(newYear, '2026-01-02')).toBe('Cette semaine-là');
    expect(anecdoteLabel(march, '2026-01-02')).toBe('Le saviez-vous ?');
    expect(anecdoteLabel(lost, '2026-01-02')).toBe('Le saviez-vous ?');
  });

  it('change chaque jour le reste de l’année, sans reprendre l’image du haut', () => {
    const stories = [
      story('2020-01-01', 'a'),
      story('2020-01-02', 'b'),
      story('2020-01-03', 'c'),
    ];
    const first = (day: string) =>
      anecdoteOfTheDay([...stories, story('2020-01-04')], day, 'b');
    const days = ['2026-07-01', '2026-07-02', '2026-07-03'].map(first);
    expect(new Set(days).size).toBe(2);
    expect(days).not.toContain(stories[1]);
    // Better this one than none
    expect(anecdoteOfTheDay([stories[1]], '2026-07-01', 'b')).toBe(stories[1]);
  });

  it('prend la date de la France, où que soit le serveur', () => {
    expect(todayInFrance(new Date('2026-07-01T22:30:00Z'))).toBe('2026-07-02');
  });

  it('mélange sans rien perdre', () => {
    expect(shuffled([1, 2, 3, 4], () => 0)).toEqual([2, 3, 4, 1]);
    expect(shuffled([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });

  it('les raconte toutes avant d’en répéter une', () => {
    const few = anecdotes.slice(0, 9);
    const { fixture, element } = render(AnecdoteCardComponent, {
      anecdotes: few,
    });
    const link = () => element.querySelector('a')!.getAttribute('href');
    const page = () => text(element.querySelector('.left p'));
    expect(page()).toBe('Page 1 sur 9');
    const seen = new Set([link()]);
    for (let i = 1; i < few.length; i++) {
      element.querySelector('button')!.click();
      fixture.detectChanges();
      seen.add(link());
    }
    expect(seen.size).toBe(few.length);
    expect(page()).toBe('Page 9 sur 9');

    const last = link();
    element.querySelector('button')!.click();
    fixture.detectChanges();
    expect(link()).not.toBe(last);
  });
});

describe('PictureFanComponent', () => {
  it('montre les premières images, qui mènent aux originaux', () => {
    const { media } = SEASONS.rich;
    const { element } = render(PictureFanComponent, { media, count: 5 });
    const links = [...element.querySelectorAll('a')];
    expect(links.length).toBe(5);
    expect(links[0].href).toContain(media[0].src);
  });
});

describe('NextChapterComponent', () => {
  const refs = refTable(SEASONS.rich.refs);
  const players = refsOf(SEASONS.rich.players, refs);
  const inputs = {
    previous: refs.get('litorona'),
    next: refs.get('bettermc'),
    players,
  };
  const answer = (count: number) =>
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.endsWith('/pages/players.json'))
      .flush({
        players: players.map(({ id }, index) => ({
          id,
          seasons: index < count ? ['s4', 'bettermc'] : ['s4'],
        })),
        refs: [],
      });

  it('mène aux deux saisons voisines', () => {
    const { element } = render(NextChapterComponent, inputs);
    expect(
      [...element.querySelectorAll('a')].map((a) => a.getAttribute('href')),
    ).toEqual(['/saisons/litorona', '/saisons/bettermc']);
  });

  it.each([
    [34, /^34 des 95 joueurs reprennent l’aventure, dont .+\.$/],
    [2, /^\S+ et \S+ reprennent l’aventure\.$/],
    [1, /^\S+ reprend l’aventure\.$/],
    [95, /^Les 95 joueurs reprennent tous l’aventure\.$/],
    [0, /^$/],
  ])('dit que %i joueurs continuent', (count, sentence) => {
    const { fixture, element } = render(NextChapterComponent, inputs);
    answer(count);
    fixture.detectChanges();
    expect(text(element.querySelector('.returning p'))).toMatch(sentence);
    expect(element.querySelectorAll('app-player-head').length).toBe(
      Math.min(9, count),
    );
  });

  it('après la dernière saison, mène au récit, sans rien demander', () => {
    const { fixture, element } = render(NextChapterComponent, {
      ...inputs,
      next: null,
      isLast: true,
      isOpen: true,
    });
    expect(text(element.querySelector('.last p'))).toContain(
      'toujours ouverte',
    );
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    expect(text(element.querySelector('.last p'))).toMatch(
      /^Cette saison est la dernière\. /,
    );
    expect(element.querySelector('.last a')!.getAttribute('href')).toBe(
      '/chroniques/recit',
    );
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('ne dit pas « la dernière » d’une saison dont la suite est inconnue', () => {
    const { element } = render(NextChapterComponent, { ...inputs, next: null });
    expect(element.querySelector('.next')).toBeNull();
  });
});

describe('le relief sous l’image', () => {
  it('monte où la saison a été la plus vivante', () => {
    const ground = groundOf([4, 41, 2, 0, 0, 10], 's4');
    expect(ground.length).toBe(COLUMNS);
    expect(Math.max(...ground)).toBe(ROWS);
    expect(Math.min(...ground)).toBe(1);
    // The second month, in the second sixth
    const top = ground.indexOf(ROWS);
    expect(top).toBeGreaterThanOrEqual(COLUMNS / 6);
    expect(top).toBeLessThan(COLUMNS / 3);
  });

  it('est toujours le même pour une fiche, et change de l’une à l’autre', () => {
    expect(groundOf([], 'noel')).toEqual(groundOf([], 'noel'));
    expect(groundOf([], 'noel')).not.toEqual(groundOf([], 's1'));
  });

  it('se dessine d’un trait', () => {
    expect(outlineOf([1, 1, 3])).toBe('M0 9V8h2V6h1V9z');
    // The grass goes down the side of the step
    expect(soilOf([1, 1, 3, 3])).toEqual([0, 0, 0, 2]);
  });

  it('mène d’une colline à son mois', () => {
    const { fixture, element } = render(TerrainComponent, {
      seed: 's4',
      months: activityOf(SEASONS.rich.events),
    });
    const chosen = vi.fn();
    fixture.componentInstance.chosen.subscribe(chosen);
    const hills = element.querySelectorAll('button');
    expect(hills.length).toBe(14);
    expect(text(hills[1])).toBe('Juillet 2020 : 41 événements');
    hills[1].click();
    expect(chosen).toHaveBeenCalledWith('2020-07');
  });
});

describe('MomentListComponent', () => {
  const moment = (id: string, level: number, thumb: string | null) =>
    ({ id, slug: id, title: id, season: 's4', level, thumb }) as EventCard;
  const picture = (thumb: string, w: number | null) =>
    ({ kind: 'image', thumb, src: `medias/${thumb}`, w }) as Media;

  const classes = (inputs: Record<string, unknown>) => {
    const { element } = render(MomentListComponent, inputs);
    return [...element.querySelectorAll('li')].map((li) =>
      ['feature', 'half', 'second'].filter((name) =>
        li.classList.contains(name),
      ),
    );
  };

  it('montre en grand deux moments essentiels au plus, dont l’image est grande', () => {
    const events = ['a', 'b', 'c', 'd', 'e'].map((id) =>
      moment(id, id === 'a' ? 2 : 1, id),
    );
    const pictures = [
      picture('a', 1920),
      picture('b', 578),
      picture('c', null),
      picture('d', 1920),
      picture('e', 1920),
    ];
    expect(classes({ events, pictures, threaded: true })).toEqual([
      [],
      [],
      ['feature'],
      ['feature'],
      [],
    ]);
    // Only along the thread, that has the whole width
    expect(classes({ events, pictures }).flat()).toEqual([]);
  });

  it('met deux par deux ceux qui se ressemblent et ne sont pas essentiels', () => {
    const events = [
      moment('a', 2, 'a'),
      moment('b', 3, 'b'),
      moment('c', 1, 'c'),
      moment('d', 2, 'd'),
      moment('e', 1, null),
      moment('f', 2, null),
      moment('g', 2, null),
    ];
    expect(classes({ events })).toEqual([
      ['half'],
      ['half', 'second'],
      [],
      [],
      ['half'],
      ['half', 'second'],
      [],
    ]);
  });
});

describe('l’ouverture d’une fiche', () => {
  const [media] = SEASONS.rich.media;
  const picture = (changes: Partial<Media>): Media => ({
    ...media,
    w: null,
    h: null,
    sensitive: false,
    tags: ['screenshot'],
    ...changes,
  });
  const banner = (inputs: Record<string, unknown>) =>
    render(OpeningBannerComponent, { name: 'La fête', ...inputs }).element;

  it('ne met en pleine largeur que les grandes captures', () => {
    expect(fillsWindow(picture({}))).toBe(true);
    expect(fillsWindow(picture({ w: 1920, h: 1080 }))).toBe(true);
    expect(fillsWindow(picture({ w: 854, h: 480 }))).toBe(false);
    expect(fillsWindow(picture({ w: 1440, h: 2960 }))).toBe(false);
    expect(fillsWindow(picture({ tags: ['logo'] }))).toBe(false);
  });

  it('accroche les autres dans un cadre', () => {
    const large = picture({});
    expect(
      banner({ picture: large, media: [large] }).querySelector(
        'app-banner-image',
      ),
    ).not.toBeNull();

    const logo = picture({ tags: ['logo'], caption: null });
    const element = banner({ picture: logo, media: [logo] });
    expect(element.querySelector('app-banner-image')).toBeNull();
    expect(element.querySelector('.frame')!.getAttribute('href')).toContain(
      logo.src,
    );
    expect(element.querySelector('.mat img')!.getAttribute('alt')).toBe(
      'La fête',
    );
  });

  it('sans image, ou quand elle ne se lit pas, montre le ciel', () => {
    expect(banner({}).querySelector('.moon')).not.toBeNull();

    const { fixture, element } = render(OpeningBannerComponent, {
      name: 'La fête',
      picture: picture({ tags: ['logo'] }),
    });
    element.querySelector('.mat img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('.frame')).toBeNull();
    expect(element.classList).toContain('sky');
  });
});
