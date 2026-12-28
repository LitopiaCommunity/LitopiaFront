import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS } from '../../../testing/archive/views';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

async function render(address = '/reseau') {
  const harness = await RouterTestingHarness.create(address);
  const http = TestBed.inject(HttpTestingController);
  const answer = (end: string, body: object) =>
    http
      .match(({ url }) => url.endsWith(end))
      .forEach((request) => request.flush(body));
  answer('/v1/pages/network.json', LISTS.network);
  answer('/v1/pages/worlds.json', LISTS.worlds);
  const settle = async () => {
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  await settle();
  const page = harness.routeNativeElement!;
  const head = (slug: string) =>
    page.querySelector<HTMLAnchorElement>(
      `app-network-graph a[href="/membre/${slug}"]`,
    )!;
  return {
    page,
    settle,
    head,
    click: async (element: Element, init: MouseEventInit = {}) => {
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        ...init,
      });
      element.dispatchEvent(event);
      await settle();
      return event;
    },
    button: (text: string) =>
      [...page.querySelectorAll('button')].find((found) =>
        found.textContent?.includes(text),
      )!,
    result: () => page.querySelector('.result')!.textContent!.trim(),
    chosen: () => page.querySelector('app-network-panel h2')?.textContent,
    address: () => TestBed.inject(Router).url,
  };
}

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la page du réseau', () => {
  it('a une tête, un vrai lien et une carte par joueur lié', async () => {
    const { page, head } = await render();
    expect(page.querySelectorAll('app-network-graph a')).toHaveLength(12);
    expect(page.querySelectorAll('.cards li')).toHaveLength(12);
    expect(page.querySelectorAll('.wall a')).toHaveLength(3);
    expect(head('dreidro').getAttribute('aria-label')).toMatch(/^Dreidro, \d/);
    // Only one of them stops Tab
    expect(
      page.querySelectorAll('app-network-graph a[tabindex="0"]'),
    ).toHaveLength(1);
  });

  it('raconte le joueur choisi sans quitter la page, puis le quitte', async () => {
    const { page, head, click, chosen, address } = await render();
    const event = await click(head('dreidro'));
    expect(event.defaultPrevented).toBe(true);
    expect(address()).toBe('/reseau?joueur=dreidro');
    expect(chosen()).toBe('Dreidro');
    expect(
      page.querySelector('app-network-panel .fiche')!.getAttribute('href'),
    ).toBe('/membre/dreidro');

    await click(page.querySelector('app-network-panel .close')!);
    expect(address()).toBe('/reseau');
    expect(chosen()).toBeUndefined();
  });

  it('laisse Ctrl + clic ouvrir la fiche ailleurs', async () => {
    const { head, click, address } = await render();
    // The browser would open a tab: here, nothing must
    head('dreidro').addEventListener('click', (event) => {
      expect(event.defaultPrevented).toBe(false);
    });
    await click(head('dreidro'), { ctrlKey: true });
    expect(address()).toBe('/reseau');
  });

  it('va d’un joueur à l’autre dans le panneau', async () => {
    const { page, click, chosen } = await render('/reseau?joueur=dreidro');
    expect(chosen()).toBe('Dreidro');
    const friend = page.querySelector('app-network-panel li button')!;
    const name = friend.querySelector('strong')!.textContent;
    await click(friend);
    expect(chosen()).toBe(name);
  });

  it('ignore une adresse qui ne nomme personne', async () => {
    const { chosen } = await render('/reseau?joueur=personne');
    expect(chosen()).toBeUndefined();
  });

  it('filtre par type et par saison, puis montre tout', async () => {
    const { page, button, click, result } = await render();
    const everything = result();
    await click(button('Amis'));
    expect(button('Amis').getAttribute('aria-pressed')).toBe('true');
    expect(result()).not.toContain(everything);
    expect(page.querySelectorAll('app-network-graph path.out').length).toBe(
      LISTS.network.ties.filter(({ type }) => type !== 'ami').length,
    );
    await click(button('Tout montrer'));
    expect(result()).toBe(everything);

    await click(
      page.querySelector('app-season-strip [aria-label^="Saison 4"]')!,
    );
    expect(page.querySelector('.season strong')!.textContent).toBe('Saison 4');
  });

  it('trouve un joueur par son nom', async () => {
    const { page, settle, chosen } = await render();
    const input = page.querySelector('input')!;
    input.value = 'drei';
    input.dispatchEvent(new Event('input'));
    await settle();
    expect(page.querySelectorAll('[role="option"]')).toHaveLength(1);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await settle();
    expect(chosen()).toBe('Dreidro');
  });

  it('se parcourt au clavier : flèches, Entrée, Échap', async () => {
    const { page, head, settle, click, chosen } = await render();
    const first = page.querySelector<HTMLElement>(
      'app-network-graph a[tabindex="0"]',
    )!;
    first.focus();
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      first.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }
    expect(document.activeElement).not.toBe(first);

    await click(head('dreidro'), { detail: 0 });
    expect(chosen()).toBe('Dreidro');
    head('dreidro').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settle();
    expect(chosen()).toBeUndefined();
  });

  it('revit les saisons une à une, puis s’arrête', async () => {
    const { page, button, settle, result } = await render();
    const everything = result();
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    button('Revivre').click();
    await settle();
    const names = new Set<string>();
    for (let step = 0; step < 16 && button('Arrêter'); step++) {
      names.add(page.querySelector('.season strong')!.textContent!);
      vi.advanceTimersByTime(1700);
      await settle();
    }
    vi.useRealTimers();
    expect(names.size).toBeGreaterThan(3);
    expect(button('Revivre')).toBeDefined();
    expect(result()).toBe(everything);
  });
});
