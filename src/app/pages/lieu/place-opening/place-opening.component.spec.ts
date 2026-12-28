import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { PLACES } from '../../../../testing/archive/views';
import { refTable } from '../../../archive/refs';
import { MapEngine } from '../../../map/map-engine';
import { PlaceMapComponent } from '../../../map/place-map/place-map.component';
import { PlaceOpeningComponent } from './place-opening.component';
import { PlaceSight, sightsOf } from './place-sights';

const { poor } = PLACES;
const [creative, survival] = sightsOf(poor, refTable(poor.refs));

describe('le haut de la page d’un lieu sur la carte', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    vi.spyOn(TestBed.inject(MapEngine), 'isSupported').mockReturnValue(true);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 400,
    } as DOMRect);
  });

  afterEach(() => vi.restoreAllMocks());

  async function render(sights: PlaceSight[]) {
    const open = vi
      .spyOn(PlaceMapComponent.prototype, 'open')
      .mockResolvedValue();
    const fixture = TestBed.createComponent(PlaceOpeningComponent);
    fixture.componentRef.setInput('name', poor.place.name);
    fixture.componentRef.setInput('type', poor.place.type);
    fixture.componentRef.setInput('sights', sights);
    fixture.componentRef.setInput('media', []);
    fixture.componentRef.setInput('isLarge', false);
    fixture.componentRef.setInput('thumb', poor.place.vignette);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, open, page: fixture.nativeElement as HTMLElement };
  }

  const sides = (page: HTMLElement) =>
    [...page.querySelectorAll('.sides button')].map((button) => [
      button.textContent?.trim(),
      button.getAttribute('aria-pressed'),
    ]);

  it('ouvre la carte de l’autre monde au clic sur « Survie »', async () => {
    const { fixture, open, page } = await render([creative, survival]);
    expect(sides(page)).toEqual([
      ['Survie', 'false'],
      ['Créatif', 'true'],
    ]);

    page.querySelector<HTMLElement>('.sides button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.views()).toEqual([survival.view]);
    expect(open).toHaveBeenCalled();
    expect(sides(page)[0]).toEqual(['Survie', 'true']);
  });

  it('n’a pas de choix du monde pour un lieu qui n’en a qu’un', async () => {
    const { page } = await render([creative]);

    expect(page.querySelector('.sides')).toBeNull();
    expect(page.querySelector('.backdrop')!.getAttribute('src')).toContain(
      poor.place.vignette,
    );
  });

  it('propose les autres versions du même côté', async () => {
    const draft = { ...creative, name: 'Un essai', view: { ...creative.view } };
    const { fixture } = await render([creative, draft, survival]);
    const { choices, shown } = fixture.componentInstance;

    expect(choices()).toEqual([creative, draft]);
    shown.set(survival);
    expect(choices()).toEqual([]);
  });
});
