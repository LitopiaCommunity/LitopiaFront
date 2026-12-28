import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, } from '@angular/common/http/testing';
import { RuntimeConfig, RuntimeConfigService } from './runtime-config.service';
import { environment } from '../environments/environment';

type ConfigWindow = Window & {
    __LITOPIA_RUNTIME_CONFIG__?: Partial<RuntimeConfig>;
};
interface ProcessGlobal {
    process?: {
        env?: Record<string, string | undefined>;
    };
}

describe('RuntimeConfigService', () => {
    let httpMock: HttpTestingController;
    const configWindow = window as ConfigWindow;
    const processGlobal = globalThis as ProcessGlobal;
    const originalProcess = processGlobal.process;

    function createService(platform: 'browser' | 'server' = 'browser') {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(withXhr()),
                provideHttpClientTesting(),
                { provide: PLATFORM_ID, useValue: platform },
            ],
        });
        httpMock = TestBed.inject(HttpTestingController);
        return TestBed.inject(RuntimeConfigService);
    }

    afterEach(() => {
        httpMock.verify();
        delete configWindow.__LITOPIA_RUNTIME_CONFIG__;
        processGlobal.process = originalProcess;
    });

    it('part des valeurs de l’environnement de build', () => {
        const service = createService();
        expect(service.apiBasePath).toBe(environment.apiBasePath);
        expect(service.blueMapUrl).toBe(environment.blueMapUrl);
    });

    describe('côté serveur', () => {
        it('lit API_BASE_PATH et BLUE_MAP_URL dans l’environnement du processus', async () => {
            processGlobal.process = {
                env: {
                    API_BASE_PATH: 'https://api.example.test',
                    BLUE_MAP_URL: 'https://map.example.test',
                },
            };
            const service = createService('server');
            await service.load();

            expect(service.apiBasePath).toBe('https://api.example.test');
            expect(service.blueMapUrl).toBe('https://map.example.test');
            httpMock.expectNone('/runtime-config.json');
        });

        it('garde les valeurs de build si les variables sont absentes ou vides', async () => {
            processGlobal.process = { env: { API_BASE_PATH: '' } };
            const service = createService('server');
            await service.load();

            expect(service.apiBasePath).toBe(environment.apiBasePath);
            expect(service.blueMapUrl).toBe(environment.blueMapUrl);
        });
    });

    describe('Litopia Elytra', () => {
        it('n’a pas d’adresse tant que personne n’en donne', async () => {
            processGlobal.process = { env: {} };
            const service = createService('server');
            await service.load();

            expect(service.elytraUrl).toBe('');
            expect(service.elytraApiUrl).toBe('');
        });

        it('prend celles du serveur, puis de la page', async () => {
            processGlobal.process = {
                env: { ELYTRA_URL: 'https://game.example.test/' },
            };
            const server = createService('server');
            await server.load();
            expect(server.elytraUrl).toBe('https://game.example.test/');

            TestBed.resetTestingModule();
            configWindow.__LITOPIA_RUNTIME_CONFIG__ = {
                elytraUrl: 'https://game.example.test/',
                elytraApiUrl: 'https://api.example.test',
            };
            const browser = createService();
            await browser.load();
            expect(browser.elytraUrl).toBe('https://game.example.test/');
            expect(browser.elytraApiUrl).toBe('https://api.example.test');
        });
    });

    describe('les cartes 3D', () => {
    it.each([
      ['off', false],
      [' OFF ', false],
      ['false', false],
      ['0', false],
      ['on', true],
      ['', true],
      [undefined, true],
    ])('MAP_3D=%s', async (setting, isOn) => {
      processGlobal.process = { env: { MAP_3D: setting } };
      const service = createService('server');
      await service.load();

      expect(service.isMap3dOn).toBe(isOn);
      expect(service.mapArchiveUrl).toBe(environment.mapArchiveUrl);
    });

    it('restent éteintes dans le navigateur quand le serveur le dit', async () => {
      configWindow.__LITOPIA_RUNTIME_CONFIG__ = {
        isMap3dOn: false,
        mapArchiveUrl: 'https://map.example.test/archive',
      };
      const service = createService();
      expect(service.isMap3dOn).toBe(true);
      await service.load();

      expect(service.isMap3dOn).toBe(false);
      expect(service.mapArchiveUrl).toBe('https://map.example.test/archive');
    });
  });

  describe('dans le navigateur', () => {
        it('reprend la configuration injectée dans la page par le serveur', async () => {
            configWindow.__LITOPIA_RUNTIME_CONFIG__ = {
                apiBasePath: 'https://api.example.test',
                blueMapUrl: 'https://map.example.test',
            };
            const service = createService();
            await service.load();

            expect(service.apiBasePath).toBe('https://api.example.test');
            expect(service.blueMapUrl).toBe('https://map.example.test');
            httpMock.expectNone('/runtime-config.json');
        });

        it('ne remplace que les valeurs fournies', async () => {
            configWindow.__LITOPIA_RUNTIME_CONFIG__ = {
                blueMapUrl: 'https://map.example.test',
            };
            const service = createService();
            await service.load();

            expect(service.apiBasePath).toBe(environment.apiBasePath);
            expect(service.blueMapUrl).toBe('https://map.example.test');
        });

        it('sans configuration injectée, lit /runtime-config.json', async () => {
            const service = createService();
            const loaded = service.load();
            httpMock
                .expectOne('/runtime-config.json')
                .flush({ apiBasePath: 'https://api.example.test' });
            await loaded;

            expect(service.apiBasePath).toBe('https://api.example.test');
            expect(service.blueMapUrl).toBe(environment.blueMapUrl);
        });

        it('démarre quand même si /runtime-config.json est introuvable', async () => {
            const service = createService();
            const loaded = service.load();
            httpMock
                .expectOne('/runtime-config.json')
                .flush(null, { status: 404, statusText: 'Not Found' });

            await expect(loaded).resolves.not.toThrow();
            expect(service.apiBasePath).toBe(environment.apiBasePath);
        });
    });
});
