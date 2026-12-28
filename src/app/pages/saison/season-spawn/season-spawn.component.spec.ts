import { HttpTestingController } from '@angular/common/http/testing';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { PLACES, SEASONS } from '../../../../testing/archive/views';
import { PlacePage } from '../../../apis/archive-api';
import { MapEngine } from '../../../map/map-engine';
import { PlaceMapComponent } from '../../../map/place-map/place-map.component';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { SeasonSpawnComponent } from './season-spawn.component';

const spawn = SEASONS.rich.refs.find(({ id }) => id === SEASONS.rich.spawn)!;

describe('le spawn d’une saison', () => {
  let fixture: ComponentFixture<SeasonSpawnComponent>;
  let isSupported: boolean;
  const hasMoved = signal(false);

  beforeEach(() => {
    isSupported = true;
    hasMoved.set(false);
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter([])],
    });
    vi.spyOn(TestBed.inject(MapEngine), 'isSupported').mockImplementation(
      () => isSupported,
    );
    vi.spyOn(TestBed.inject(VisitorGesture), 'hasHappened').mockImplementation(
      () => hasMoved(),
    );
    vi.spyOn(PlaceMapComponent.prototype, 'open').mockResolvedValue();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 400,
    } as DOMRect);
  });

  afterEach(() => vi.restoreAllMocks());

  const button = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('.text button');

  async function settle() {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function render() {
    fixture = TestBed.createComponent(SeasonSpawnComponent);
    fixture.componentRef.setInput('spawn', spawn);
    fixture.detectChanges();
    await settle();
  }

  const askedPage = () =>
    TestBed.inject(HttpTestingController).expectOne(({ url }) =>
      url.endsWith(`/v1/pages/places/${spawn.slug}.json`),
    );

  it('ne demande la fiche du spawn qu’au clic, puis ouvre sa carte', async () => {
    await render();
    TestBed.inject(HttpTestingController).verify();

    button()!.click();
    askedPage().flush(PLACES.rich);
    await settle();

    expect(PlaceMapComponent.prototype.open).toHaveBeenCalled();
    expect(button()).toBeNull();
  });

  it('va la chercher de lui-même dès que la carte est attendue', async () => {
    await render();
    const map = fixture.debugElement.query(By.directive(PlaceMapComponent))
      .componentInstance as PlaceMapComponent;
    TestBed.inject(HttpTestingController).verify();

    // What a computer tells once the picture is in the window
    (map['wantsAuto'] as WritableSignal<boolean>).set(true);
    (map['isLookedAt'] as WritableSignal<boolean>).set(true);
    TestBed.tick();
    TestBed.inject(HttpTestingController).verify();
    hasMoved.set(true);
    TestBed.tick();
    askedPage().flush(null, { status: 503, statusText: 'Down' });
    await settle();
    // Only the button tries again
    TestBed.inject(HttpTestingController).verify();
    expect(button()!.disabled).toBe(false);
  });

  it('dit que la carte vient d’un autre monde', async () => {
    await render();
    button()!.click();
    askedPage().flush({
      ...PLACES.poor,
      placeViews: PLACES.poor.placeViews.slice(0, 1),
    } satisfies PlacePage);
    await settle();

    expect(fixture.componentInstance.loaded()!.note).toBe(
      'Cette saison n’a plus de carte : voici sa version du serveur créatif 2019-2021.',
    );
  });

  it('le dit quand la fiche ne vient pas, et laisse recommencer', async () => {
    await render();
    button()!.click();
    askedPage().flush(null, { status: 503, statusText: 'Down' });
    await settle();

    expect(
      fixture.nativeElement.querySelector('.text [role=status]').textContent,
    ).toContain('ne répond pas');
    expect(button()!.disabled).toBe(false);
  });

  it('n’a pas de bouton dans un navigateur sans 3D', async () => {
    isSupported = false;
    await render();

    expect(button()).toBeNull();
    expect(fixture.nativeElement.querySelector('img')).not.toBeNull();
  });
});
