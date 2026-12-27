import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { PLAYERS, SEASONS } from '../../../testing/archive/views';
import { VisitedPages } from '../../utils/visited-pages.service';
import { refsOf, refTable } from '../refs';
import { ArchiveImageComponent } from './archive-image/archive-image.component';
import { BannerImageComponent } from './banner-image/banner-image.component';
import { CitedInComponent } from './cited-in/cited-in.component';
import { CoverImageComponent } from './cover-image/cover-image.component';
import { EventListComponent } from './event-list/event-list.component';
import { FicheLayoutComponent } from './fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from './fiche-section/fiche-section.component';
import { GalleryComponent } from './gallery/gallery.component';
import { InfoboxComponent } from './infobox/infobox.component';
import { PlayerHeadComponent } from './player-head/player-head.component';
import { PlayerListComponent } from './player-list/player-list.component';
import { PreviousNextComponent } from './previous-next/previous-next.component';

function render<T>(
  component: Type<T>,
  inputs: Record<string, unknown> = {},
): { fixture: ComponentFixture<T>; element: HTMLElement } {
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement };
}

const texts = (element: HTMLElement, selector: string) =>
  [...element.querySelectorAll(selector)].map((found) =>
    found.textContent?.trim(),
  );

beforeEach(() => {
  TestBed.configureTestingModule({ imports: [AppTestingModule] });
});

describe('EventListComponent', () => {
  it('garde dans la page les événements au-delà du niveau choisi', () => {
    const { events, levelCounts } = SEASONS.rich;
    const { fixture, element } = render(EventListComponent, {
      events,
      level: 'essentiel',
    });
    const others = events.length - levelCounts['1'];

    expect(element.querySelectorAll('.timeline li').length).toBe(
      levelCounts['1'],
    );
    expect(element.querySelectorAll('details li').length).toBe(others);
    expect(texts(element, 'summary')).toEqual([
      `Et aussi ${others} événements`,
    ]);

    fixture.componentRef.setInput('level', 'tout');
    fixture.detectChanges();
    expect(element.querySelector('details')).toBeNull();
  });

  it('en version courte, tient en une ligne par événement', () => {
    const { events } = SEASONS.rich;
    const { element } = render(EventListComponent, { events, compact: true });
    expect(element.querySelectorAll('.timeline li').length).toBe(events.length);
    expect(element.querySelectorAll('.text p').length).toBe(0);
    expect(element.querySelector('app-archive-image')).toBeNull();
  });

  it('nomme les saisons quand il y en a plusieurs', () => {
    const { events, refs } = PLAYERS.rich;
    const { element } = render(EventListComponent, {
      events,
      seasons: refTable(refs),
    });
    expect(element.querySelector('.date')?.textContent).toContain('Saison 4');
  });
});

describe('InfoboxComponent', () => {
  it('ne montre pas un fait inconnu', () => {
    const { element } = render(InfoboxComponent, {
      facts: [
        { label: 'Type', text: 'Base' },
        { label: 'Graine', text: null },
        { label: 'Bâti par', fiches: [] },
        {
          label: 'Avec',
          fiches: refsOf(['s4', 's6'], refTable(PLAYERS.rich.refs)),
        },
      ],
    });
    expect(texts(element, 'dt')).toEqual(['Type', 'Avec']);
    expect(texts(element, 'dd')).toEqual(['Base', 'Saison 4, Saison 6']);
    expect(element.querySelector('.toggle')).toBeNull();
  });

  it('se replie quand elle change de fiche', () => {
    const facts = ['A', 'B', 'C', 'D', 'E'].map((label) => ({
      label,
      text: label,
    }));
    const { fixture, element } = render(InfoboxComponent, { facts });
    element.querySelector<HTMLButtonElement>('.toggle')!.click();
    fixture.detectChanges();
    expect(element.querySelector('.folded')).toBeNull();

    fixture.componentRef.setInput('facts', [...facts]);
    fixture.detectChanges();
    expect(element.querySelector('.folded')).not.toBeNull();
  });

  it('mène de chaque chiffre à la section qu’il compte', () => {
    const { element } = render(InfoboxComponent, {
      facts: [],
      figures: [{ count: 1652, label: 'lieux', anchor: 'lieux' }],
    });
    const figure = element.querySelector('.figures a')!;
    expect(figure.textContent).toMatch(/1\s652 lieux/);
    expect(figure.getAttribute('href')).toMatch(/#lieux$/);
  });
});

describe('CitedInComponent', () => {
  it('range par type, et replie après douze fiches', () => {
    const events = PLAYERS.rich.events
      .slice(0, 14)
      .map(({ id, slug, title }) => ({
        type: 'event',
        id,
        slug,
        name: title,
      }));
    const [season] = refsOf(['s4'], refTable(PLAYERS.rich.refs));
    const { element } = render(CitedInComponent, {
      fiches: [...events, season],
    });

    expect(texts(element, 'h3')).toEqual(['Saisons', 'Événements']);
    expect(texts(element, 'summary')).toEqual(['Et 2 autres']);
    expect(element.querySelectorAll('a').length).toBe(15);
  });
});

describe('PlayerListComponent', () => {
  const players = refsOf(SEASONS.rich.players, refTable(SEASONS.rich.refs));
  const shown = (element: HTMLElement) =>
    texts(element, 'li:not(.folded) app-fiche-link');

  it('replie les joueurs au-delà des premiers, sans les retirer de la page', () => {
    const { fixture, element } = render(PlayerListComponent, { players });
    expect(element.querySelectorAll('li').length).toBe(players.length);
    expect(shown(element).length).toBe(24);

    document.body.append(element);
    element.querySelector('button')!.click();
    fixture.autoDetectChanges();
    expect(shown(element).length).toBe(players.length);
    expect(element.querySelector('button')).toBeNull();
    // At the keyboard, the visitor goes on with the players that have just appeared
    expect(document.activeElement).toBe(element.querySelectorAll('li a')[24]);
    element.remove();
  });

  it('filtre par pseudo, sans accent ni majuscule', () => {
    const { fixture, element } = render(PlayerListComponent, { players });
    const search = (text: string) => {
      const input = element.querySelector('input')!;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    search('DRÉID');
    expect(shown(element)).toEqual(['Dreidro']);
    expect(texts(element, '[role=status]')).toEqual([
      `1 joueur sur ${players.length}`,
    ]);

    search('personne');
    expect(shown(element)).toEqual([]);
    expect(texts(element, '[role=status]')).toEqual(['Aucun joueur de ce nom']);

    search('  ');
    expect(texts(element, '[role=status]')).toEqual(['']);
    expect(shown(element).length).toBe(24);
  });

  it('n’a pas de filtre pour quelques joueurs', () => {
    const { element } = render(PlayerListComponent, {
      players: players.slice(0, 3),
    });
    expect(element.querySelector('input')).toBeNull();
    expect(element.querySelector('button')).toBeNull();
  });
});

describe('PreviousNextComponent', () => {
  it('n’a qu’un côté pour la première fiche', () => {
    const [season] = refsOf(['bettermc'], refTable(SEASONS.rich.refs));
    const { element } = render(PreviousNextComponent, {
      previous: null,
      next: season,
      nextLabel: 'Saison suivante',
    });
    expect(texts(element, '.label')).toEqual(['Saison suivante']);
    expect(element.querySelector('a')!.getAttribute('href')).toBe(
      '/saisons/bettermc',
    );
  });
});

describe('les images', () => {
  it('laissent la place à un bandeau quand elles manquent', () => {
    const inputs = { path: 'vignettes/a.webp', season: 's4', fallback: 'Base' };
    const { fixture, element } = render(ArchiveImageComponent, inputs);
    const image = element.querySelector('img')!;
    expect(image.src).toContain('/api/archive/vignettes/a.webp');
    expect(image.style.aspectRatio).toBe('4 / 3');

    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
    expect(texts(element, '.banner')).toEqual(['Base']);

    fixture.componentRef.setInput('path', 'vignettes/b.webp');
    fixture.detectChanges();
    expect(element.querySelector('img')).not.toBeNull();
  });

  it('remplacent une tête absente par l’initiale du pseudo', () => {
    const { element } = render(PlayerHeadComponent, {
      name: '_Alexiis_',
      mcUuid: null,
    });
    expect(texts(element, '.initial')).toEqual(['A']);
  });

  it('ouvrent la visionneuse depuis l’image principale', async () => {
    const { media } = SEASONS.rich;
    const { element } = render(CoverImageComponent, { media, name: 'S4' });
    const link = element.querySelector('a')!;
    expect(link.getAttribute('href')).toContain(media[0].src);

    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue(null!);
    link.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalledOnce());
    expect(open.mock.calls[0][1]!.data).toMatchObject({ index: 0 });
  });

  it('nomment la fiche quand il n’y a pas d’image principale', () => {
    const { element } = render(CoverImageComponent, { media: [], name: 'S4' });
    expect(element.querySelector('a')).toBeNull();
    expect(texts(element, '.banner')).toEqual(['S4']);
  });

  it('mènent à l’original sans JavaScript', () => {
    const { media } = SEASONS.rich;
    const { element } = render(GalleryComponent, { media });
    const links = [...element.querySelectorAll('a')];
    expect(links.length).toBe(media.length);
    expect(links[0].getAttribute('href')).toContain(
      '/api/archive/' + media[0].src,
    );
  });

  it('au-delà de deux rangées, attendent un clic', () => {
    const { media } = SEASONS.rich;
    const { fixture, element } = render(GalleryComponent, { media });
    const folded = () => element.querySelectorAll('li.folded').length;
    expect(folded()).toBe(media.length - 8);

    element.querySelector('button')!.click();
    fixture.detectChanges();
    expect(folded()).toBe(0);
    expect(element.querySelector('button')).toBeNull();
  });

  it('disent quand la galerie n’en montre qu’une partie', () => {
    const { media, mediaCount } = SEASONS.rich;
    const { fixture, element } = render(GalleryComponent, {
      media,
      total: mediaCount,
    });
    expect(texts(element, 'p')).toEqual([
      `Une sélection de 24 images sur ${mediaCount}.`,
    ]);

    fixture.componentRef.setInput('total', media.length);
    fixture.detectChanges();
    expect(element.querySelector('p')).toBeNull();
  });
});

@Component({
  selector: 'app-test-fiche',
  imports: [FicheLayoutComponent, FicheSectionComponent],
  template: `
    <app-fiche-layout title="Dreidro" [trail]="trail">
      <app-fiche-section anchor="histoire" title="Histoire"
        >…</app-fiche-section
      >
      <app-fiche-section anchor="galerie" title="Galerie">…</app-fiche-section>
    </app-fiche-layout>
  `,
})
class TestFicheComponent {
  readonly trail = [
    { name: 'Membres', path: '/membres' },
    { name: 'Dreidro', path: '/membre/dreidro' },
  ];
}

describe('BannerImageComponent', () => {
  it('montre la vignette, puis l’original une fois chargé', () => {
    const { media } = SEASONS.rich;
    const { fixture, element } = render(BannerImageComponent, { media });
    fixture.autoDetectChanges();
    const [thumbnail, original] = element.querySelectorAll('img');
    expect(thumbnail.src).toContain(media[0].thumb);
    expect(original.src).toContain(media[0].src);
    expect(original.classList).not.toContain('loaded');

    original.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(original.classList).toContain('loaded');
  });

  it('garde la vignette sur téléphone', () => {
    const { innerWidth } = window;
    window.innerWidth = 375;
    const { media } = SEASONS.rich;
    const { fixture, element } = render(BannerImageComponent, { media });
    fixture.autoDetectChanges();
    window.innerWidth = innerWidth;
    expect(element.querySelectorAll('img').length).toBe(1);
  });

  it('n’a rien à montrer sans image', () => {
    const { element } = render(BannerImageComponent, { media: [] });
    expect(element.querySelector('img, a')).toBeNull();
  });
});

describe('FicheLayoutComponent', () => {
  it('fait son sommaire à partir des sections', () => {
    const { element } = render(TestFicheComponent);
    const links = [...element.querySelectorAll('app-fiche-contents a')];
    expect(links.map((link) => link.textContent)).toEqual([
      'Histoire',
      'Galerie',
    ]);
    expect(links[1].getAttribute('href')).toMatch(/#galerie$/);
    expect(element.querySelectorAll('h1').length).toBe(1);
  });

  it('revient en arrière, ou à la liste si l’on arrive sur le site', () => {
    const goBack = vi.spyOn(TestBed.inject(VisitedPages), 'goBack');
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    const { element } = render(TestFicheComponent);
    const back = element.querySelector<HTMLAnchorElement>('.back')!;
    expect(back.getAttribute('href')).toBe('/membres');

    goBack.mockReturnValue(true);
    back.click();
    expect(navigate).not.toHaveBeenCalled();

    goBack.mockReturnValue(false);
    back.click();
    expect(navigate).toHaveBeenCalledWith('/membres');
  });
});
