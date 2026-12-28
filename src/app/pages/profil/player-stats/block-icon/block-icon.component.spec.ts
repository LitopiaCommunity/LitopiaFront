import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BlockIconComponent } from './block-icon.component';

describe('BlockIconComponent', () => {
  let fixture: ComponentFixture<BlockIconComponent>;
  let element: HTMLElement;

  function show(block: string) {
    fixture = TestBed.createComponent(BlockIconComponent);
    element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('block', block);
    fixture.componentRef.setInput('color', '#7d7d7d');
    fixture.detectChanges();
    fixture.detectChanges(); // The image is asked for after the first display
  }

  const image = () => element.querySelector('img');
  const cube = () => element.querySelector('svg');

  function answer(event: 'load' | 'error') {
    image()?.dispatchEvent(new Event(event));
    fixture.detectChanges();
  }

  it('montre le cube de couleur jusqu’à l’arrivée de l’image', () => {
    show('minecraft:stone');
    expect(image()?.getAttribute('src')).toBe('/blocs/stone.svg');
    expect(cube()?.getAttribute('fill')).toBe('#7d7d7d');

    answer('load');
    expect(cube()).toBeNull();
  });

  it('garde le cube quand l’image échoue', () => {
    show('minecraft:stone');
    answer('error');
    expect(cube()).not.toBeNull();
  });

  it('ne demande rien pour un bloc qui n’est pas du jeu', () => {
    show('unmod:machine');
    expect(image()).toBeNull();
    expect(cube()).not.toBeNull();
  });
});
