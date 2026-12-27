import { HttpTestingController } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { SEASONS } from '../../../testing/archive/views';
import { EventCard } from '../../apis/archive-api';
import { refsOf, refTable } from '../refs';
import { activityOf } from './activity-chart/activity';
import { ActivityChartComponent } from './activity-chart/activity-chart.component';
import { AnecdoteCardComponent } from './anecdote-card/anecdote-card.component';
import {
  anecdotesOf,
  firstAnecdote,
  shuffled,
} from './anecdote-card/anecdotes';
import { NextChapterComponent } from './next-chapter/next-chapter.component';
import { PictureFanComponent } from './picture-fan/picture-fan.component';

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
    expect(text(element.querySelector('[role=status]'))).toContain('Juillet');

    element.querySelector<HTMLButtonElement>('.legend button')!.click();
    fixture.detectChanges();
    expect(month()).toBeNull();
    july.click();
    july.click();
    expect(month()).toBeNull();
  });
});

describe('« Le saviez-vous ? »', () => {
  const anecdotes = anecdotesOf(SEASONS.rich.events);

  it('ne prend que les petites histoires, assez nombreuses', () => {
    expect(anecdotes.length).toBeGreaterThan(8);
    expect(anecdotes.every(({ level }) => level === 3)).toBe(true);
    expect(anecdotesOf(anecdotes.slice(0, 7))).toEqual([]);
  });

  it('commence toujours par la même, une citation illustrée si possible', () => {
    const first = anecdotes[firstAnecdote(anecdotes)];
    expect(first.title).toMatch(/^«/);
    expect(first.thumb).not.toBeNull();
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
    const seen = new Set([link()]);
    for (let i = 1; i < few.length; i++) {
      element.querySelector('button')!.click();
      fixture.detectChanges();
      seen.add(link());
    }
    expect(seen.size).toBe(few.length);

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
    const { element } = render(NextChapterComponent, { ...inputs, next: null });
    expect(element.querySelector('.last a')!.getAttribute('href')).toBe(
      '/chroniques/recit',
    );
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });
});
