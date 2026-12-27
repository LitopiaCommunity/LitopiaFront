import { Component, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { PLAYERS, SEASONS } from '../../../testing/archive/views';
import { VisitedPages } from '../../utils/visited-pages.service';
import { refsOf, refTable } from '../refs';
import { ArchiveImageComponent } from './archive-image/archive-image.component';
import { CitedInComponent } from './cited-in/cited-in.component';
import { EventListComponent } from './event-list/event-list.component';
import { FicheLayoutComponent } from './fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from './fiche-section/fiche-section.component';
import { GalleryComponent } from './gallery/gallery.component';
import { InfoboxComponent } from './infobox/infobox.component';
import { PlayerHeadComponent } from './player-head/player-head.component';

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

  it('mènent à l’original sans JavaScript', () => {
    const { media } = SEASONS.rich;
    const { element } = render(GalleryComponent, { media });
    const links = [...element.querySelectorAll('a')];
    expect(links.length).toBe(media.length);
    expect(links[0].getAttribute('href')).toContain(
      '/api/archive/' + media[0].src,
    );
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

describe('FicheLayoutComponent', () => {
  it('fait son sommaire à partir des sections', () => {
    const { element } = render(TestFicheComponent);
    const links = [...element.querySelectorAll('.contents a')];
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
