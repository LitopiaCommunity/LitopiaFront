import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { RuntimeConfigService } from '../runtime-config.service';
import { FlyOverLinkComponent } from './fly-over-link/fly-over-link.component';
import { PlayButtonComponent } from './play-button/play-button.component';

const GAME = 'https://litopia.fr/elytra/';

function configure(elytraUrl: string) {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [
      {
        provide: RuntimeConfigService,
        useValue: { elytraUrl, elytraApiUrl: '' },
      },
    ],
  });
}

function flyOver(world: string): HTMLElement {
  const fixture = TestBed.createComponent(FlyOverLinkComponent);
  fixture.componentRef.setInput('world', world);
  fixture.detectChanges();
  return fixture.nativeElement;
}

function playButton(): HTMLElement {
  const fixture = TestBed.createComponent(PlayButtonComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('« Survoler ce monde »', () => {
  it('mène à la page du jeu tant qu’il n’est pas en ligne', () => {
    configure('');
    expect(flyOver('s4').querySelector('a')!.getAttribute('href')).toBe(
      '/jouer?monde=s4#mondes',
    );
  });

  it('ouvre ensuite ce monde dans le jeu', () => {
    configure(GAME);
    expect(flyOver('s4').querySelector('a')!.getAttribute('href')).toBe(
      `${GAME}#saison/s4`,
    );
  });

  it.each(['kraftopia', 's5', 'ultime'])(
    'n’est pas là pour %s, où l’on ne vole pas',
    (world) => {
      configure(GAME);
      expect(flyOver(world).children.length).toBe(0);
    },
  );
});

describe('le bouton « Jouer »', () => {
  it('attend, et le dit, tant que le jeu n’est pas en ligne', () => {
    configure('');
    const element = playButton();
    const button = element.querySelector('button')!;
    expect(element.querySelector('a')).toBeNull();
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(
      element.querySelector(`#${button.getAttribute('aria-describedby')}`)!
        .textContent,
    ).toContain('Pas encore en ligne');
  });

  it('ouvre le jeu dès que le site a son adresse', () => {
    configure(GAME);
    const element = playButton();
    expect(element.querySelector('a')!.getAttribute('href')).toBe(GAME);
    expect(element.querySelector('button')).toBeNull();
    expect(element.textContent).not.toContain('Pas encore');
  });
});
