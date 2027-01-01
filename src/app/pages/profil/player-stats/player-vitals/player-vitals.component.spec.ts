import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerVitalsDto } from '../../../../apis/litopia-api';
import { PlayerVitalsComponent } from './player-vitals.component';

describe('PlayerVitalsComponent', () => {
  let fixture: ComponentFixture<PlayerVitalsComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PlayerVitalsComponent);
    element = fixture.nativeElement as HTMLElement;
  });

  function show(vitals: PlayerVitalsDto) {
    fixture.componentRef.setInput('vitals', vitals);
    fixture.detectChanges();
  }

  const counts = () =>
    Array.from(element.querySelectorAll('.vital__count')).map((node) =>
      (node.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
  const filledWidths = () =>
    Array.from(
      element.querySelectorAll<HTMLElement>('.vital__row--filled'),
    ).map((row) => row.style.width);

  it('compte la vie en cœurs et l’armure en plastrons, comme le jeu', () => {
    show({ health: 17, maxHealth: 20, armor: 7 });
    expect(counts()).toEqual(['8,5 / 10', '3,5 / 10']);
    expect(filledWidths()).toEqual(['85%', '35%']);
  });

  it('garde un demi-cœur tant qu’il reste une fraction de point de vie', () => {
    show({ health: 0.2, maxHealth: 20, armor: 0 });
    expect(counts()[0]).toBe('0,5 / 10');
    expect(filledWidths()).toEqual(['5%', '0%']);
  });

  it('vide tous les cœurs d’un joueur mort', () => {
    show({ health: 0, maxHealth: 20, armor: 20 });
    expect(counts()).toEqual(['0 / 10', '10 / 10']);
    expect(filledWidths()).toEqual(['0%', '100%']);
  });

  it('remplit la rangée selon la vie maximale du joueur, même au-delà de dix cœurs', () => {
    show({ health: 24, maxHealth: 40, armor: 30 });
    expect(counts()).toEqual(['12 / 20', '15 / 10']);
    expect(filledWidths()).toEqual(['60%', '100%']);
  });
});
