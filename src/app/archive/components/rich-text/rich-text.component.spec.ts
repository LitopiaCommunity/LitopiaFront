import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EVENTS } from '../../../../testing/archive/views';
import { refTable } from '../../refs';
import { RichTextComponent } from './rich-text.component';

describe('RichTextComponent', () => {
  function render(text: string, foldAfter = Infinity): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.componentRef.setInput('text', text);
    fixture.componentRef.setInput('refs', refTable(EVENTS.rich.refs));
    fixture.componentRef.setInput('foldAfter', foldAfter);
    fixture.autoDetectChanges();
    return fixture.nativeElement;
  }

  it('mène aux fiches, sans ajouter d’espace autour des liens', () => {
    const element = render(
      '« La base de [Loff](loffguerrier), *près* du lac ».',
    );

    expect(element.textContent?.trim()).toBe(
      '«\u00a0La base de Loff, près du lac\u00a0».',
    );
    const link = element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/membre/loffguerrier');
    expect(link?.dataset['type']).toBe('player');
    expect(element.querySelector('em')?.textContent).toBe('près');
  });

  it('laisse en texte le lien vers une fiche inconnue', () => {
    const element = render('Avec [Personne](pas-de-fiche).');
    expect(element.querySelector('a')).toBeNull();
    expect(element.textContent?.trim()).toBe('Avec Personne.');
  });

  it('montre le HTML au lieu de l’exécuter', () => {
    const element = render(
      '<script>alert(1)</script>\n\nUn <img src="x" onerror="alert(1)"> et a < b & c.',
    );
    expect(element.querySelector('script, img')).toBeNull();
    expect(element.textContent).toContain('<script>alert(1)</script>');
    expect(element.textContent).toContain(
      '<img src="x" onerror="alert(1)"> et a < b & c.',
    );
  });

  it('garde les tirets bas des pseudos, dans un lien ou non', () => {
    const element = render('_Alexiis_ et [_VnoM_](torium), puis `_eKash_`.');
    expect(element.textContent?.trim()).toBe(
      '_Alexiis_ et _VnoM_, puis _eKash_.',
    );
    expect(element.querySelector('em')).toBeNull();
  });

  it('garde un lien écrit entre deux tirets bas', () => {
    const element = render('_Entre [Loff](loffguerrier) et [_VnoM_](torium)_');
    expect(element.textContent?.trim()).toBe('_Entre Loff et _VnoM__');
    expect(element.querySelectorAll('a').length).toBe(2);
  });

  it('replie la fin d’un long texte, sans la retirer de la page', async () => {
    const element = render('Un.\n\nDeux.\n\nTrois.', 2);
    document.body.append(element);
    expect(element.querySelector('.folded')?.textContent?.trim()).toBe(
      'Trois.',
    );

    element.querySelector('button')!.click();
    await new Promise((done) => setTimeout(done));
    expect(element.querySelector('.folded, button')).toBeNull();
    expect(document.activeElement?.textContent?.trim()).toBe('Trois.');
    element.remove();
  });

  it('sépare les paragraphes et garde les listes', () => {
    const element = render('Un.\n\nDeux.\n\n- **Trois**\n- [Quatre](sekori)');
    expect(element.querySelectorAll('p').length).toBe(2);
    expect(element.querySelectorAll('li').length).toBe(2);
    expect(element.querySelector('li strong')?.textContent).toBe('Trois');
    expect(element.querySelector('li a')?.textContent).toBe('Quatre');
  });
});
