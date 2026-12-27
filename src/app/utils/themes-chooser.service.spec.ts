import type { Mock } from "vitest";
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { ThemesChooserService } from './themes-chooser.service';
import { MemoryStorage } from '../../testing/app-testing.module';

describe('ThemesChooserService', () => {
    let storage: MemoryStorage;
    let prefersDark: {
        matches: boolean;
        addEventListener: Mock;
    };

    function createService() {
        TestBed.configureTestingModule({
            providers: [
                { provide: 'LOCALSTORAGE', useValue: storage },
                { provide: 'PREFERSCOLOR', useValue: prefersDark },
            ],
        });
        return TestBed.inject(ThemesChooserService);
    }

    function root(): HTMLElement {
        return TestBed.inject(DOCUMENT).documentElement;
    }

    beforeEach(() => {
        storage = new MemoryStorage();
        prefersDark = {
            matches: false,
            addEventListener: vi.fn().mockName('addEventListener'),
        };
    });

    afterEach(() => {
        root().classList.remove('light-theme');
        root().style.removeProperty('color-scheme');
        document.body.classList.remove('light-theme');
    });

    it('suit le thème du système par défaut', () => {
        prefersDark.matches = true;
        const service = createService();

        expect(service.settings.value).toEqual({
            theme: 'dark',
            overrideSystemTheme: false,
        });
        expect(root().classList).not.toContain('light-theme');
        expect(service.accent).toBe('primary');
    });

    it('applique et retient un thème choisi par l’utilisateur', () => {
        const service = createService();
        service.updateSettings('dark', true);

        expect(JSON.parse(storage.getItem('theme')!)).toEqual({
            theme: 'dark',
            overrideSystemTheme: true,
        });
        expect(root().style.getPropertyValue('color-scheme')).toBe('dark');
    });

    it('reprend le thème retenu à la visite suivante', () => {
        storage.setItem('theme', JSON.stringify({ theme: 'light', overrideSystemTheme: true }));
        prefersDark.matches = true;
        const service = createService();

        expect(service.settings.value.theme).toBe('light');
        expect(root().classList).toContain('light-theme');
        expect(service.accent).toBe('accent');
    });

    it('ignore un réglage enregistré invalide', () => {
        storage.setItem('theme', JSON.stringify({ theme: 'violet' }));
        prefersDark.matches = true;
        const service = createService();

        expect(service.settings.value).toEqual({
            theme: 'dark',
            overrideSystemTheme: false,
        });
    });
});
