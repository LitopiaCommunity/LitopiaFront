import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ListedPlace } from './listed-place';
import { SeasonPlacesComponent } from './season-places.component';

function place(id: string, places: ListedPlace[] = []): ListedPlace {
  return {
    ...{ id, name: id, type: 'base', path: `/lieux/${id}`, places },
    count: `${places.length}`,
  };
}

const TOWN = place('ville', [place('quartier', [place('maison')])]);

function render(places: ListedPlace[]) {
  const fixture = TestBed.createComponent(SeasonPlacesComponent);
  fixture.componentRef.setInput('places', places);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return { fixture, settle, element: fixture.nativeElement as HTMLElement };
}

/** The browser says it later: the test does not wait for it. */
function open({ nativeElement }: ComponentFixture<unknown>, selector: string) {
  const details: HTMLDetailsElement = nativeElement.querySelector(selector);
  details.open = true;
  details.dispatchEvent(new Event('toggle'));
}

const namesIn = (element: HTMLElement) =>
  [...element.querySelectorAll('a')].map(({ textContent }) => textContent);

describe('les lieux d’une saison, en arborescence', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter([])] }),
  );

  it('est repliée, et ne montre d’abord que les lieux qui en contiennent d’autres', async () => {
    const { settle, element } = render([TOWN, place('ferme')]);
    await settle();

    expect(element.querySelectorAll('details').length).toBe(3);
    expect(element.querySelector('details[open]')).toBeNull();
    expect(namesIn(element)).toEqual(['ville', 'quartier']);
  });

  it('déplie une saison sans déplier ses lieux, chacun avec son icône', async () => {
    const { fixture, settle, element } = render([TOWN, place('ferme')]);
    await settle();
    open(fixture, '.season');
    await settle();

    expect(namesIn(element)).toEqual(['ville', 'quartier', 'ferme']);
    // Of the town and the farm: the district is still folded
    expect(element.querySelectorAll('app-place-icon').length).toBe(2);
    expect(element.querySelectorAll('details[open]').length).toBe(1);

    open(fixture, '[data-branch="quartier"]');
    await settle();
    expect(namesIn(element)).toContain('maison');
  });

  it('remplit ce qui a été déplié avant que la page ne soit prête', async () => {
    const { fixture, settle, element } = render([TOWN, place('ferme')]);
    const { changeDetectorRef } = fixture;
    changeDetectorRef.detectChanges();
    element.querySelector<HTMLDetailsElement>('.season')!.open = true;
    await settle();

    expect(namesIn(element)).toContain('ferme');
  });

  it('s’ouvre aussi quand aucun lieu n’en contient d’autres', async () => {
    const { fixture, settle, element } = render([place('ferme')]);
    await settle();
    open(fixture, '.season');
    await settle();

    expect(namesIn(element)).toEqual(['ferme']);
  });
});
