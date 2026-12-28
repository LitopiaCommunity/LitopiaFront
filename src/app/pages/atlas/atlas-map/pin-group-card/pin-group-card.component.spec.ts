import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AtlasPlace, PlaceType } from '../../../../apis/archive-api';
import { PinGroupCardComponent } from './pin-group-card.component';

const place = (id: string, type: PlaceType) =>
  ({ id, type, name: `Lieu ${id}` }) as AtlasPlace;

const MANY = [
  place('v', 'ville'),
  ...['b1', 'b2', 'b3', 'b4'].map((id) => place(id, 'base')),
  ...['f1', 'f2'].map((id) => place(id, 'ferme')),
];

describe('PinGroupCardComponent', () => {
  let fixture: ComponentFixture<PinGroupCardComponent>;
  let element: HTMLElement;

  function open(places: AtlasPlace[], canZoom = true) {
    fixture = TestBed.createComponent(PinGroupCardComponent);
    fixture.componentRef.setInput('places', places);
    fixture.componentRef.setInput('canZoom', canZoom);
    fixture.detectChanges();
    element = fixture.nativeElement;
  }

  const textsOf = (selector: string) =>
    [...element.querySelectorAll(selector)].map((found) =>
      found.textContent?.replace(/\s+/g, ' ').trim(),
    );

  it('dit le nombre de lieux devant chaque type, le plus nombreux en premier', () => {
    open(MANY);
    expect(textsOf('h2')).toEqual(['7 lieux']);
    expect(textsOf('.count')).toEqual(['4', '2', '1']);
    expect(textsOf('.type .name')).toEqual(['Bases', 'Fermes', 'Ville']);
    expect(element.querySelectorAll('.type app-place-icon')).toHaveLength(3);
  });

  it('déplie un type, dont chaque lieu mène à sa fiche', () => {
    const chosen: string[] = [];
    open(MANY);
    fixture.componentInstance.placeChosen.subscribe((id) => chosen.push(id));
    expect(textsOf('.place')).toEqual([]);
    element.querySelectorAll<HTMLElement>('.type')[1].click();
    fixture.detectChanges();
    expect(textsOf('.place')).toEqual(['Lieu f1', 'Lieu f2']);
    element.querySelectorAll<HTMLElement>('.place')[1].click();
    expect(chosen).toEqual(['f2']);
  });

  it('s’ouvre toujours repliée, même pour un petit groupe ou un seul type', () => {
    for (const places of [MANY.slice(0, 3), MANY.slice(1, 5)]) {
      open(places);
      expect(textsOf('.place')).toEqual([]);
      expect(element.querySelector('[aria-expanded="true"]')).toBeNull();
    }
  });

  it('se replie quand un autre groupe prend sa place', () => {
    open(MANY);
    element.querySelector<HTMLElement>('.type')!.click();
    fixture.detectChanges();
    expect(textsOf('.place')).toHaveLength(4);
    fixture.componentRef.setInput('places', MANY.slice(0, 3));
    fixture.detectChanges();
    expect(textsOf('.place')).toEqual([]);
  });

  it('n’offre le zoom que s’il montre mieux', () => {
    let zooms = 0;
    open(MANY);
    fixture.componentInstance.zoomed.subscribe(() => zooms++);
    element.querySelector<HTMLElement>('.zoom')!.click();
    expect(zooms).toBe(1);

    open(MANY, false);
    expect(element.querySelector('.zoom')).toBeNull();
  });

  it('se ferme avec Échap, sans rien fermer d’autre', () => {
    let closings = 0;
    open(MANY);
    fixture.componentInstance.closed.subscribe(() => closings++);
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    element.querySelector('h2')!.dispatchEvent(escape);
    expect(closings).toBe(1);
    expect(escape.defaultPrevented).toBe(true);
  });
});
