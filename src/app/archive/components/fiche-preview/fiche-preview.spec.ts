import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { SEASONS } from '../../../../testing/archive/views';
import { FicheRef } from '../../../apis/archive-api';
import { eventRef, refTable } from '../../refs';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { Tie } from '../relation-star/relations';
import { FichePreviewService } from './fiche-preview.service';

const REFS = refTable(SEASONS.rich.refs);
const PLACE = REFS.get('s4-spawn')!;
const PLAYER = REFS.get('mumix')!;

function renderLink(fiche: Partial<FicheRef>, preview = true) {
  const fixture: ComponentFixture<FicheLinkComponent> =
    TestBed.createComponent(FicheLinkComponent);
  fixture.componentRef.setInput('fiche', fiche);
  fixture.componentRef.setInput('preview', preview);
  fixture.detectChanges();
  const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
  return { fixture, link };
}

/** jsdom has no PointerEvent. */
function point(link: HTMLElement, type: string, pointerType = 'mouse') {
  link.dispatchEvent(Object.assign(new MouseEvent(type), { pointerType }));
}

const card = () => document.querySelector('app-fiche-preview');
const text = () => card()?.textContent?.replace(/\s+/g, ' ');

beforeEach(() => {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ imports: [AppTestingModule] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('l’aperçu d’une fiche', () => {
  it('dit ce qui lie deux joueurs', () => {
    const link = document.createElement('a');
    const tie: Tie = {
      type: 'ami',
      seasonIds: ['s4'],
      seasonNames: ['Saison 4'],
      note: 'Voisins depuis le premier jour.',
      confidence: 'sûr',
      toldBy: null,
    };
    TestBed.inject(FichePreviewService).openSoon(link, {
      fiche: PLAYER,
      ties: [tie],
    });
    vi.advanceTimersByTime(400);
    expect(text()).toContain('AmiSaison 4');
    expect(text()).toContain('Voisins depuis le premier jour.');
    TestBed.inject(FichePreviewService).close();
  });

  it('s’ouvre quand la souris reste sur le lien, et se ferme quand elle part', () => {
    const { link } = renderLink(PLACE);
    point(link, 'pointerenter');
    vi.advanceTimersByTime(200);
    expect(card()).toBeNull();

    vi.advanceTimersByTime(200);
    expect(text()).toContain('Spawn de la Saison 4');
    expect(text()).toContain('Spawn · Saison 4');
    expect(text()).toContain(PLACE.summary!.slice(0, 40));
    expect(card()!.querySelector('img')!.src).toContain(PLACE.thumb);
    expect(link.getAttribute('aria-describedby')).toBe(card()!.id);

    point(link, 'pointerleave');
    vi.advanceTimersByTime(200);
    expect(card()).toBeNull();
    expect(link.hasAttribute('aria-describedby')).toBe(false);
  });

  it('laisse au lien le type de la fiche, pour les lecteurs d’écran', () => {
    const { link } = renderLink(PLACE);
    expect(link.getAttribute('aria-description')).toBe('Lieu');
    expect(link.title).toBe('');
  });

  it('ne s’ouvre pas pour une souris qui ne fait que passer', () => {
    const { link } = renderLink(PLACE);
    point(link, 'pointerenter');
    vi.advanceTimersByTime(100);
    point(link, 'pointerleave');
    vi.advanceTimersByTime(1000);
    expect(card()).toBeNull();
  });

  it('reste ouvert quand la souris va dessus', () => {
    const { link } = renderLink(PLACE);
    point(link, 'pointerenter');
    vi.advanceTimersByTime(400);
    point(link, 'pointerleave');
    card()!.parentElement!.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(1000);
    expect(card()).not.toBeNull();
  });

  it('ne s’ouvre jamais au doigt', () => {
    const { link } = renderLink(PLACE);
    point(link, 'pointerenter', 'touch');
    vi.advanceTimersByTime(1000);
    expect(card()).toBeNull();
  });

  it('s’ouvre au clavier et se ferme à Échap', () => {
    const { link } = renderLink(PLAYER);
    vi.spyOn(link, 'matches').mockReturnValue(true);
    link.dispatchEvent(new Event('focus'));
    vi.advanceTimersByTime(400);
    expect(text()).toContain(PLAYER.name);
    expect(card()!.querySelector('app-player-head')).not.toBeNull();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(card()).toBeNull();
  });

  it('disparaît avec son lien', () => {
    const { fixture, link } = renderLink(PLACE);
    point(link, 'pointerenter');
    vi.advanceTimersByTime(400);
    fixture.destroy();
    expect(card()).toBeNull();
  });

  it('n’existe pas sans la fiche entière, ni quand la carte montre déjà tout', () => {
    const { type, slug, name } = PLACE;
    for (const { link } of [
      renderLink({ type, slug, name }),
      renderLink(PLACE, false),
    ]) {
      point(link, 'pointerenter');
      vi.advanceTimersByTime(1000);
      expect(card()).toBeNull();
      expect(link.title).toBe('Lieu');
    }
  });

  it('dit la fin d’un événement qui a duré', () => {
    const event = SEASONS.rich.events.find(({ endDate }) => endDate)!;
    expect(eventRef(event).dateLabel).toMatch(/ au /);
  });
});
