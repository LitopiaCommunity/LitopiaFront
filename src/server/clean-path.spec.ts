import { cleanPath } from './clean-path';

describe('cleanPath', () => {
  function expectPaths(paths: Record<string, string>) {
    for (const [path, expected] of Object.entries(paths)) {
      expect(cleanPath(path), path).toBe(expected);
    }
  }

  it('retire la barre finale, les barres répétées et les paramètres de chemin', () => {
    expectPaths({
      '/archives/': '/archives',
      '//membres': '/membres',
      '/lieux//s4-spawn//': '/lieux/s4-spawn',
      '/membres;a=1': '/membres',
      '/lieux;a=1/s4-spawn;b=2': '/lieux/s4-spawn',
      '/membre/..': '/',
      '/membres/profile/%2e%2e': '/membres',
    });
  });

  it('ne mène jamais à un autre site', () => {
    expectPaths({
      '//evil.com/': '/evil.com',
      '/\\evil.com': '/evil.com',
      '/;a=1//evil.com': '/evil.com',
      '/..//evil.com': '/evil.com',
    });
  });

  it('laisse une adresse déjà propre', () => {
    for (const path of [
      '/',
      '/saisons/s4',
      '/membre/Tim%20el%20Ricard%20hombre',
      '/membre/a%2Fb',
      '/membre/%E0',
      '/assets/images/logo.png',
    ]) {
      expect(cleanPath(path)).toBe(path);
    }
  });
});
