import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ALEX_UUID } from '../../../../testing/game-data';
import { RuntimeConfigService } from '../../../runtime-config.service';
import { PlayerMapComponent } from './player-map.component';

describe('PlayerMapComponent', () => {
  let fixture: ComponentFixture<PlayerMapComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: RuntimeConfigService,
          useValue: { blueMapUrl: 'https://carte.example' },
        },
      ],
    });
    fixture = TestBed.createComponent(PlayerMapComponent);
    element = fixture.nativeElement as HTMLElement;
  });

  function show(online: boolean, uuid = ALEX_UUID) {
    fixture.componentRef.setInput('uuid', uuid);
    fixture.componentRef.setInput('name', 'AlexMC');
    fixture.componentRef.setInput('online', online);
    fixture.detectChanges();
    // The map only comes once the page is drawn in a browser
    fixture.detectChanges();
  }

  const frame = () => element.querySelector<HTMLIFrameElement>('iframe');
  const message = () =>
    (element.querySelector('.map__message')?.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();

  it('ouvre la carte sur le joueur en jeu, en demandant à BlueMap de le suivre', () => {
    show(true);
    expect(frame()?.getAttribute('src')).toBe(
      `https://carte.example/?suivre=${ALEX_UUID}`,
    );
    expect(frame()?.title).toBe('Carte du serveur, qui suit AlexMC');
    // The map is only watched: the keyboard does not enter it
    expect(frame()?.tabIndex).toBe(-1);
  });

  it('ne recharge pas la carte quand le joueur reste le même', () => {
    show(true);
    const shown = frame();
    show(true);
    expect(frame()).toBe(shown);
  });

  it('n’ouvre pas la carte d’un joueur hors ligne, mais garde le lien vers elle', () => {
    show(false);
    expect(frame()).toBeNull();
    expect(message()).toMatch(/^AlexMC n’est pas en jeu pour le moment/);
    expect(element.querySelector('a')?.href).toBe('https://carte.example/');
  });

  it('retire la carte quand le joueur part', () => {
    show(true);
    show(false);
    expect(frame()).toBeNull();
  });

  it('refuse un identifiant qui n’est pas celui d’un joueur', () => {
    show(true, 'x&suivre=autre');
    expect(frame()).toBeNull();
  });
});
