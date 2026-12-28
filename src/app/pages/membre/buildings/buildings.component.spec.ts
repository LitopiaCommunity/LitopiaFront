import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { PLAYERS } from '../../../../testing/archive/views';
import { PlaceView } from '../../../apis/archive-api';
import { refsOf, refTable } from '../../../archive/refs';
import { RuntimeConfigService } from '../../../runtime-config.service';
import { BuildingsComponent } from './buildings.component';

const { rich } = PLAYERS;
const refs = refTable(rich.refs);

describe('les constructions d’un joueur', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter([])],
    });
  });

  function render(views: PlaceView[]): HTMLElement {
    const fixture = TestBed.createComponent(BuildingsComponent);
    fixture.componentRef.setInput('built', refsOf(rich.built, refs));
    fixture.componentRef.setInput('lived', refsOf(rich.lived, refs));
    fixture.componentRef.setInput('creative', refsOf(rich.creative, refs));
    fixture.componentRef.setInput('views', views);
    fixture.componentRef.setInput('refs', refs);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const addresses = (page: HTMLElement) =>
    [...page.querySelectorAll('a[href^="/lieux/"]')].map((link) =>
      link.getAttribute('href'),
    );

  it('met les plus marquantes en 3D, et chaque lieu une seule fois', () => {
    const page = render(rich.placeViews);
    const links = addresses(page);

    expect(page.querySelectorAll('app-place-map')).toHaveLength(3);
    expect(new Set(links).size).toBe(links.length);
    // Nothing was lost on the way
    expect(links).toHaveLength(
      new Set([
        ...rich.built,
        ...rich.lived,
        ...rich.creative,
        ...rich.placeViews.map(({ place }) => place),
      ]).size,
    );
  });

  it('garde ses images quand les cartes sont éteintes', () => {
    vi.spyOn(
      TestBed.inject(RuntimeConfigService),
      'isMap3dOn',
      'get',
    ).mockReturnValue(false);

    expect(render(rich.placeViews).innerHTML).toBe(render([]).innerHTML);
  });
});
