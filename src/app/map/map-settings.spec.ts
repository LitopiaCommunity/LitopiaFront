import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MapSettings, SAVED_SETTINGS } from './map-settings';

describe('les réglages des cartes 3D', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  /** As when the page is opened again. */
  function open() {
    TestBed.resetTestingModule();
    return TestBed.inject(MapSettings);
  }
  const onPhone = () =>
    vi
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (query) =>
          ({ matches: query === '(pointer: coarse)' }) as MediaQueryList,
      );

  it('laissent chaque vue faire à son idée, tant que personne n’y touche', () => {
    const settings = open();
    expect(settings.quality()).toBeNull();
    expect(settings.profile()).toBe('auto');
    expect(settings.isUntouched()).toBe(true);
    expect(localStorage.getItem(SAVED_SETTINGS)).toBeNull();
  });

  it('se retrouvent à la visite suivante', () => {
    const settings = open();
    settings.chooseProfile('beautiful');
    settings.setNight(true);
    settings.showFrameRate(true);

    const later = open();
    expect(later.profile()).toBe('beautiful');
    expect(later.quality()).toEqual(settings.quality());
    expect(later.isNight()).toBe(true);
    expect(later.showsFrameRate()).toBe(true);

    later.reset();
    expect(open().isUntouched()).toBe(true);
  });

  it('partent de ce qui est montré quand un seul change, et reconnaissent un profil', () => {
    const settings = open();
    const { details, relief, sharpness } = settings.shownQuality();
    settings.adjust({ details: 256 });
    expect(settings.quality()).toEqual({ details: 256, relief, sharpness });
    expect(settings.profile()).toBeNull();
    expect(open().quality()).toEqual({ details: 256, relief, sharpness });

    settings.adjust({ details });
    expect(settings.profile()).toBe('balanced');
  });

  it('demandent moins à un téléphone', () => {
    const computer = open();
    computer.chooseProfile('beautiful');
    onPhone();
    const phone = open();
    expect(phone.isPhone).toBe(true);
    expect(phone.profile()).toBe('beautiful');
    expect(phone.quality()!.details).toBeLessThan(computer.quality()!.details);
  });

  it.each([
    'pas du JSON',
    'null',
    '3',
    '{"quality":"toString"}',
    '{"quality":{"details":1000000,"relief":1000,"sharpness":1}}',
    '{"quality":null,"isNight":"oui"}',
  ])('oublient ce qu’ils ne comprennent pas : %s', (saved) => {
    localStorage.setItem(SAVED_SETTINGS, saved);
    expect(open().isUntouched()).toBe(true);
  });

  it('valent pour la visite quand le navigateur ne garde rien', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const settings = open();
    settings.chooseProfile('light');
    expect(settings.profile()).toBe('light');
  });

  it('suivent un choix fait dans un autre onglet', () => {
    const settings = open();
    localStorage.setItem(SAVED_SETTINGS, '{"quality":"light"}');
    window.dispatchEvent(new StorageEvent('storage', { key: 'theme' }));
    expect(settings.profile()).toBe('auto');
    window.dispatchEvent(new StorageEvent('storage', { key: SAVED_SETTINGS }));
    expect(settings.profile()).toBe('light');
  });

  it('ne lisent rien sur le serveur', () => {
    localStorage.setItem(SAVED_SETTINGS, '{"quality":"light"}');
    const storage = vi.spyOn(window, 'localStorage', 'get');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    expect(TestBed.inject(MapSettings).profile()).toBe('auto');
    expect(storage).not.toHaveBeenCalled();
  });
});
