import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Motion } from './motion.service';
import { UnfoldListDirective } from './unfold-list.directive';
import { UnfoldDirective } from './unfold.directive';

@Component({
  imports: [UnfoldDirective, UnfoldListDirective],
  template: `
    <ul appUnfoldList>
      @for (row of rows; track $index) {
        <li>
          <details [appUnfold]="panel"><summary>Ses lieux</summary></details>
          <div #panel>Mairie</div>
        </li>
      }
    </ul>
  `,
})
class CardsComponent {
  /** Where each card is, from the top of the window. */
  readonly rows = [100, 100, 500];
}

const box = (top: number, height: number) =>
  ({ top, height, bottom: top + height }) as DOMRect;

describe('des cartes qui se déplient', () => {
  let fixture: ComponentFixture<CardsComponent>;
  let cards: HTMLDetailsElement[];
  let isAllowed: boolean;
  const animate = vi.fn();
  const cancel = vi.fn();
  const scrollBy = vi.fn();

  const click = (index: number) =>
    cards[index].querySelector('summary')!.click();
  const openOnes = () => cards.map(({ open }) => open);

  beforeEach(() => {
    isAllowed = true;
    vi.clearAllMocks();
    animate.mockReturnValue({ cancel });
    vi.spyOn(window, 'scrollBy').mockImplementation(scrollBy);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Motion,
          useValue: {
            isAllowed: () => isAllowed,
            value: (token: string) => (token === '--motion-slow' ? 700 : 400),
            easing: () => 'ease',
          },
        },
      ],
    });
    fixture = TestBed.createComponent(CardsComponent);
    fixture.detectChanges();
    cards = [...fixture.nativeElement.querySelectorAll('details')];
    cards.forEach((card, index) => {
      const panel = card.nextElementSibling as HTMLElement;
      card.getBoundingClientRect = () =>
        box(fixture.componentInstance.rows[index], 40);
      panel.getBoundingClientRect = () => box(0, card.open ? 200 : 0);
      panel.animate = animate;
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('ouvrent et referment leur panneau comme un tiroir', () => {
    const heights = () =>
      animate.mock.lastCall![0].map(({ height }: Keyframe) => height);

    click(0);
    expect(openOnes()).toEqual([true, false, false]);
    expect(heights()).toEqual(['0px', '200px']);

    click(0);
    expect(openOnes()).toEqual([false, false, false]);
    expect(heights()).toEqual(['200px', '0px']);
    // The first slide does not go on under the second one
    expect(cancel).toHaveBeenCalled();
  });

  it('n’ont qu’un panneau ouvert par rangée', () => {
    click(0);
    click(2);
    expect(openOnes()).toEqual([true, false, true]);

    click(1);
    expect(openOnes()).toEqual([false, true, true]);
  });

  it('ne font défiler la page que pour un panneau qui s’ouvrirait trop bas', () => {
    const panel = cards[0].nextElementSibling!;
    Object.defineProperty(panel, 'scrollHeight', { value: 200 });
    click(0);
    expect(scrollBy).not.toHaveBeenCalled();
    click(0);

    cards[0].getBoundingClientRect = () => box(window.innerHeight - 40, 40);
    click(0);
    expect(scrollBy).toHaveBeenCalledWith({ top: 200, behavior: 'smooth' });
  });

  it('s’ouvrent d’un coup pour qui a demandé moins de mouvement', () => {
    isAllowed = false;
    click(0);
    expect(openOnes()).toEqual([true, false, false]);
    expect(animate).not.toHaveBeenCalled();
  });
});
