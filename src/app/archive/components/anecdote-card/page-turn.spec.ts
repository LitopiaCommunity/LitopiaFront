import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { EventCard } from '../../../apis/archive-api';
import { Motion } from '../../../motion/motion.service';
import { AnecdoteCardComponent } from './anecdote-card.component';
import { leaningStrips, shadowsOf, slicesAt, STRIPS } from './page-turn';

const WIDTH = 40;
const PAGE = WIDTH * STRIPS;

describe('la page qui tourne', () => {
  it('va de la droite, à plat, à la gauche, à plat', () => {
    const start = leaningStrips(0, WIDTH);
    expect(start.slice(0, -1).every(({ angle }) => angle === 0)).toBe(true);
    expect(start.at(-1)!.x).toBeCloseTo(PAGE);

    const end = leaningStrips(1, WIDTH);
    expect(end.every(({ angle }) => angle === 180)).toBe(true);
    expect(end.at(-1)!.x).toBeCloseTo(-PAGE);
    expect(end.at(-1)!.z).toBeCloseTo(0);
  });

  it('se courbe : le bord tenu part avant la reliure, sans passer sous le livre', () => {
    for (let time = 0.1; time < 1; time += 0.1) {
      const strips = leaningStrips(time, WIDTH);
      const angles = strips.map(({ angle }) => angle);
      expect(angles).toEqual([...angles].sort((a, b) => a - b));
      expect(Math.min(...strips.map(({ z }) => z))).toBeGreaterThanOrEqual(0);
    }
  });

  it('porte une ombre d’un côté, puis de l’autre', () => {
    const at = (time: number) => shadowsOf(leaningStrips(time, WIDTH), PAGE);
    expect(at(0)).toEqual({ left: 0, right: 1, height: 0 });
    expect(at(0.5).height).toBeGreaterThan(0.3);
    expect(at(1).left).toBeCloseTo(1);
    expect(at(1).right).toBeCloseTo(0);
  });

  it('avance de pixel en pixel, sans trou ni bande plus large que son papier', () => {
    for (const [page, count] of [
      [123, STRIPS],
      [102, 9],
    ]) {
      for (let time = 0; time <= 1; time += 1 / 18) {
        const slices = slicesAt(time, page, count);
        for (const [index, slice] of slices.entries()) {
          expect(
            [slice.left, slice.right, slice.rise].every(Number.isInteger),
          ).toBe(true);
          const paper =
            Math.round(((index + 1) * page) / count) -
            Math.round((index * page) / count);
          expect(slice.right - slice.left).toBeLessThanOrEqual(paper + 1);
          const next = slices[index + 1] ?? slice;
          expect(next.left).toBeLessThanOrEqual(slice.right);
          expect(next.right).toBeGreaterThanOrEqual(slice.left);
        }
      }
    }
  });

  it('commence et finit à plat, sans ombre', () => {
    const start = slicesAt(0, 123);
    expect(start.at(0)!.left).toBe(0);
    expect(start.at(-1)!.right).toBe(123);
    const end = slicesAt(1, 123);
    expect(end.at(-1)!.left).toBe(-123);
    expect(end.every(({ isBack }) => isBack)).toBe(true);
    for (const { rise, shade } of [...start, ...end]) {
      expect(rise).toBe(0);
      expect(shade).toBe(0);
    }
  });
});

describe('le livre, quand le mouvement est permis', () => {
  const stories = ['a', 'b', 'c', 'd'].map(
    (slug) => ({ slug, title: slug, summary: slug, level: 3 }) as EventCard,
  );
  let land: (() => void)[] = [];
  const landAll = async () => {
    land.splice(0).forEach((done) => done());
    await settle();
  };
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  const { animate } = Element.prototype;

  beforeEach(() => {
    land = [];
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(true);
    Element.prototype.animate = () =>
      ({
        finished: new Promise<void>((resolve) => land.push(resolve)),
      }) as unknown as Animation;
  });
  afterEach(() => {
    Element.prototype.animate = animate;
  });

  it('montre l’ancienne page sur l’endroit, la nouvelle sur l’envers, puis s’efface', async () => {
    const fixture = TestBed.createComponent(AnecdoteCardComponent);
    fixture.componentRef.setInput('anecdotes', stories);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const title = (inside: string) =>
      element.querySelector(`${inside} a`)?.textContent;
    const button = element.querySelector('button')!;
    const first = title('section');

    button.click();
    await settle();
    const second = title(':scope > section');
    expect(second).not.toBe(first);
    expect(element.querySelector('.stage')!.hasAttribute('inert')).toBe(true);
    expect(title('.front')).toBe(first);
    expect(title('.back')).toBe(second);

    // Asked for during the turn: it comes right after
    button.click();
    button.click();
    await landAll();
    const third = title(':scope > section');
    expect([first, second]).not.toContain(third);
    expect(title('.front')).toBe(second);

    await landAll();
    expect(element.querySelector('.stage')).toBeNull();
    expect(title('section')).toBe(third);
  });
});
