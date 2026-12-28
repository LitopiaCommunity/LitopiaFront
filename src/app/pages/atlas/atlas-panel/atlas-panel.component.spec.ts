import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ATLASES } from '../../../../testing/archive/views';
import { AtlasPanelComponent } from './atlas-panel.component';

describe('la liste de l’Atlas', () => {
  let fixture: ComponentFixture<AtlasPanelComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(AtlasPanelComponent);
    page = fixture.nativeElement;
    document.body.append(page);
    fixture.componentRef.setInput('places', ATLASES.rich.places);
    fixture.componentRef.setInput('dimensions', ['overworld', 'nether']);
    fixture.componentRef.setInput('current', 'overworld');
    fixture.componentRef.setInput('types', []);
    fixture.componentRef.setInput('routeLayers', []);
    fixture.componentRef.setInput('hiddenTypes', new Set());
    fixture.componentRef.setInput('hiddenRoutes', new Set());
    fixture.detectChanges();
  });

  afterEach(() => page.remove());

  const line = (id: string) =>
    page.querySelector<HTMLElement>(`[data-place="${id}"]`);
  const press = (key: string) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  };
  const focused = () =>
    (document.activeElement as HTMLElement).dataset['place'];

  it('ouvre le plus grand lieu, et déplie les autres d’un clic sans les choisir', () => {
    const chosen: string[] = [];
    fixture.componentInstance.placeChosen.subscribe((id) => chosen.push(id));
    expect(line('s4-spawn')!.getAttribute('aria-expanded')).toBe('true');
    const town = line('s4-mairie-du-spawn')!;
    expect(town.getAttribute('aria-level')).toBe('2');
    expect(town.getAttribute('aria-expanded')).toBe('false');
    expect(town.querySelector('.inside')!.textContent).toBe('1');

    town.querySelector<HTMLElement>('.twist')!.click();
    fixture.detectChanges();
    const office = line('s4-centre-economique-de-la-tour-administrative')!;
    expect(office.getAttribute('aria-level')).toBe('3');
    expect(chosen).toEqual([]);
    office.click();
    expect(chosen).toEqual(['s4-centre-economique-de-la-tour-administrative']);
  });

  it('se parcourt aux flèches, avec une seule ligne pour la touche Tab', () => {
    line('s4-spawn')!.focus();
    press('ArrowRight');
    expect(focused()).toBe('s4-zone-commerciale');
    press('ArrowRight');
    press('ArrowRight');
    expect(focused()).toBe('s4-hell-s-place');
    press('ArrowLeft');
    expect(focused()).toBe('s4-zone-commerciale');
    press('ArrowLeft');
    expect(line('s4-zone-commerciale')!.getAttribute('aria-expanded')).toBe(
      'false',
    );
    press('Home');
    expect(focused()).toBe('s4-spawn');
    const [tree] = page.querySelectorAll('[role="tree"]');
    expect(tree.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('montre où est un lieu choisi sur la carte', () => {
    fixture.componentRef.setInput(
      'chosenPlace',
      's4-centre-economique-de-la-tour-administrative',
    );
    fixture.detectChanges();
    expect(
      line('s4-centre-economique-de-la-tour-administrative')!.getAttribute(
        'aria-selected',
      ),
    ).toBe('true');
  });

  it('déplie tout, puis replie tout', () => {
    const button = page.querySelector<HTMLButtonElement>('.all')!;
    const lines = () => page.querySelectorAll('.row').length;
    const before = lines();
    button.click();
    fixture.detectChanges();
    expect(lines()).toBeGreaterThan(before);
    expect(button.textContent).toContain('Tout replier');
    button.click();
    fixture.detectChanges();
    expect(line('s4-mairie-du-spawn')).toBeNull();
  });
});
