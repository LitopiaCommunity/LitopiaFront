import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { SearchEntry } from '../../apis/archive-api';
import { AppTestingModule } from '../../../testing/app-testing.module';
import searchIndex from '../../../testing/archive/v1/search.json';
import { SearchDialogComponent } from './search-dialog.component';

const ENTRIES = searchIndex as SearchEntry[];

describe('SearchDialogComponent', () => {
  let fixture: ComponentFixture<SearchDialogComponent>;
  let element: HTMLElement;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;
  const dialogRef = { close: vi.fn() };

  beforeEach(() => {
    dialogRef.close.mockClear();
    // jsdom does not scroll
    Element.prototype.scrollIntoView = vi.fn();
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [{ provide: MatDialogRef, useValue: dialogRef }],
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
  });

  function open() {
    fixture = TestBed.createComponent(SearchDialogComponent);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  async function answer(entries: SearchEntry[] = ENTRIES) {
    http.expectOne(({ url }) => url.endsWith('/v1/search.json')).flush(entries);
    // The one of a failed attempt is cancelled
    const [players] = http
      .match(({ url }) => url.endsWith('/v1/pages/players.json'))
      .filter(({ cancelled }) => !cancelled);
    players.flush({
      players: [{ id: 'dreidro', mcUuids: ['uuid-1'], group: 'likorp' }],
      refs: [],
    });
    await settle();
  }

  async function settle() {
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  }

  const input = () => element.querySelector('input')!;
  const texts = (selector: string) =>
    [...element.querySelectorAll(selector)].map((found) =>
      found.textContent?.trim(),
    );

  function type(query: string) {
    input().value = query;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function press(key: string, init: KeyboardEventInit = {}) {
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key, cancelable: true, ...init }),
    );
    fixture.detectChanges();
  }

  /** The option that the field points to, for a screen reader. */
  function activeOption(): HTMLElement | null {
    const id = input().getAttribute('aria-activedescendant');
    const selected = element.querySelectorAll('[aria-selected="true"]');
    expect(selected).toHaveLength(id ? 1 : 0);
    expect(selected[0]?.id ?? null).toBe(id);
    return (selected[0] as HTMLElement) ?? null;
  }

  it('groupe les résultats par type et annonce leur nombre', async () => {
    open();
    expect(texts('[role=status]')).toEqual(['Chargement de l’archive…']);
    await answer();
    type('dreidro');

    expect(texts('.heading app-badge')).toEqual([
      'Joueurs',
      'Lieux',
      'Lieux en créatif',
    ]);
    expect(texts('[role=status]')).toEqual(['3 résultats']);
    expect(texts('.detail')[0]).toBe('LICorp (Litopian ImproV Corporation)');
    expect(element.querySelector('app-player-head img')).not.toBeNull();
  });

  it('se parcourt au clavier, en boucle, sans quitter le champ', async () => {
    open();
    await answer();
    type('dreidro');
    expect(activeOption()?.getAttribute('href')).toBe('/membre/dreidro');

    press('ArrowDown');
    expect(activeOption()?.getAttribute('href')).toContain('/lieux/s4-base');
    press('ArrowUp');
    press('ArrowUp');
    expect(activeOption()?.getAttribute('href')).toContain('/lieux/crea-');

    press('Enter');
    expect(navigate).toHaveBeenCalledOnce();
    expect(dialogRef.close).toHaveBeenCalledOnce();
  });

  it('trouve aussi les pages du site, avant les fiches', async () => {
    open();
    await answer();
    type('galerie');
    expect(texts('.heading app-badge')[0]).toBe('Pages du site');
    expect(activeOption()?.getAttribute('href')).toBe('/chroniques/galerie');
    press('Enter');
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('ouvre dès que l’index arrive ce qu’Entrée a demandé trop tôt', async () => {
    open();
    type('dreidro');
    press('Enter');
    expect(navigate).not.toHaveBeenCalled();

    await answer();
    expect(navigate).toHaveBeenCalledOnce();
    expect(dialogRef.close).toHaveBeenCalledOnce();
  });

  it('oublie cette demande quand la recherche a changé', async () => {
    open();
    type('dreidro');
    press('Enter');
    type('dreidr');
    await answer();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('écrit « Voir plus d’événements »', async () => {
    const parties = Array.from({ length: 6 }, (_, index) => ({
      ...ENTRIES.find(({ type }) => type === 'event')!,
      id: `fete-${index}`,
      slug: `fete-${index}`,
      name: `Fête ${index}`,
    }));
    open();
    await answer(parties);
    type('fête');
    expect(texts('.option').at(-1)).toBe('Voir plus d’événements');
  });

  it('laisse finir une lettre composée', async () => {
    open();
    await answer();
    type('dreidro');
    press('Enter', { isComposing: true });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('montre cinq résultats par type, puis la suite', async () => {
    const lighthouses = Array.from({ length: 30 }, (_, index) => ({
      ...ENTRIES.find(({ id }) => id === 's2-chez-torium')!,
      id: `phare-${index}`,
      slug: `phare-${index}`,
      name: `Phare ${index}`,
    }));
    open();
    await answer(lighthouses);
    type('phare');
    expect(element.querySelectorAll('a.option')).toHaveLength(5);

    for (let i = 0; i < 5; i++) {
      press('ArrowDown');
    }
    expect(activeOption()?.textContent?.trim()).toBe('Voir plus de lieux');
    press('Enter');
    expect(element.querySelectorAll('a.option')).toHaveLength(25);
    // The first one that has just appeared
    expect(activeOption()?.id).toBe('search-option-5');
    expect(activeOption()?.tagName).toBe('A');
    expect(dialogRef.close).not.toHaveBeenCalled();
  });

  it('reste ouverte pour un clic qui demande un nouvel onglet', async () => {
    open();
    await answer();
    type('dreidro');
    const link = element.querySelector<HTMLAnchorElement>('a.option')!;
    // Otherwise jsdom would try to follow the link
    element.addEventListener('click', (event) => event.preventDefault());
    link.dispatchEvent(
      new MouseEvent('click', {
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(dialogRef.close).not.toHaveBeenCalled();
  });

  it('sans recherche, montre les dernières fiches vues et le dé', async () => {
    TestBed.inject<Storage>('LOCALSTORAGE' as never).setItem(
      'recent-fiches',
      JSON.stringify(['/membre/dreidro', '/lieux/disparu', '/saisons/s4']),
    );
    open();
    await answer();

    expect(texts('.name')).toEqual(['Dreidro', 'Saison 4']);
    expect(texts('.option').at(-1)).toBe('Une fiche au hasard');

    press('ArrowUp');
    press('Enter');
    await settle();
    expect(dialogRef.close).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('à la première visite, ne montre que le dé', async () => {
    open();
    await answer();
    expect(texts('.option')).toEqual(['Une fiche au hasard']);
    expect(texts('.heading')).toEqual([]);
    expect(activeOption()?.textContent).toContain('hasard');
  });

  it('dit quand rien ne correspond', async () => {
    open();
    await answer();
    type('zzzz');
    expect(texts('[role=status]')).toEqual(['Aucun résultat']);
    expect(element.querySelector('.message')?.textContent).toContain('zzzz');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(activeOption()).toBeNull();
    press('ArrowDown');
    press('Enter');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('propose de réessayer quand l’archive ne répond pas', async () => {
    open();
    http
      .expectOne(({ url }) => url.endsWith('/v1/search.json'))
      .flush('', { status: 503, statusText: 'Panne' });
    await settle();
    type('dreidro');
    expect(element.querySelector('.message')?.textContent).toContain(
      'ne répond pas',
    );

    element.querySelector<HTMLButtonElement>('.retry')!.click();
    await answer();
    expect(element.querySelector('.message')).toBeNull();
    expect(texts('.name')[0]).toBe('Dreidro');
  });
});
