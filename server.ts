import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr/node';
import compression from 'compression';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import AppServerModule from './src/main.server';
import { environment } from './src/environments/environment';
import { SSR_RESPONSE } from './src/app/utils/ssr-response';
import { blockImages } from './src/server/blocks/block-images';

const DEFAULT_SSR_ALLOWED_HOSTS = [
  'localhost',
  '127.0.0.1',
  '[::1]',
  'litopia.fr',
  '*.litopia.fr',
];

function getConfiguredAllowedHosts(): readonly string[] {
  const envAllowedHosts =
    process.env['NG_ALLOWED_HOSTS']
      ?.split(',')
      .map((host) => host.trim())
      .filter((host) => host.length > 0) ?? [];

  return [...new Set([...DEFAULT_SSR_ALLOWED_HOSTS, ...envAllowedHosts])];
}

function getFirstHeaderValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value?.split(',', 1)[0]?.trim();
}

function getRequestUrl(req: express.Request): string {
  const protocol =
    getFirstHeaderValue(req.headers['x-forwarded-proto']) ?? req.protocol;
  const host =
    getFirstHeaderValue(req.headers['x-forwarded-host']) ??
    req.get('host') ??
    'localhost';

  return `${protocol}://${host}${req.originalUrl}`;
}

function getBlueMapUrl(): string {
  return process.env['BLUE_MAP_URL'] || environment.blueMapUrl;
}

function getRuntimeConfigPayload(): string {
  return JSON.stringify({
    apiBasePath: process.env['API_BASE_PATH'] || environment.apiBasePath,
    blueMapUrl: getBlueMapUrl(),
  }).replace(/</g, '\\u003c');
}

function injectRuntimeConfig(html: string): string {
  const runtimeConfigScript = `<script>window.__LITOPIA_RUNTIME_CONFIG__=${getRuntimeConfigPayload()};</script>`;

  return html.includes('</head>')
    ? html.replace('</head>', `${runtimeConfigScript}</head>`)
    : `${runtimeConfigScript}${html}`;
}

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

// Files whose name carries a fingerprint of their content never change
const FINGERPRINTED = /-[A-Z0-9]{8}\.(js|css)$/;

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine({
    allowedHosts: getConfiguredAllowedHosts(),
  });

  // La table de types d'express 4 ne connaît pas .avif (servi sinon en application/octet-stream)
  express.static.mime.define({ 'image/avif': ['avif'] });

  server.disable('x-powered-by');
  server.use((req, res, next) => {
    res.set(SECURITY_HEADERS);
    // One address per page: /archives/ goes to /archives
    if (req.path.length > 1 && req.path.endsWith('/')) {
      const path = '/' + req.path.replace(/^[/\\]+|\/+$/g, '');
      res.redirect(301, path + req.originalUrl.slice(req.path.length));
      return;
    }
    next();
  });

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);
  server.use(compression());

  // The images of the blocks, drawn from the textures of the online map
  server.get('/blocs/:file', blockImages(getBlueMapUrl()));

  // Serve static files from /browser
  server.get(
    '*.*',
    express.static(browserDistFolder, {
      index: false,
      setHeaders: (res, path) => {
        res.setHeader(
          'Cache-Control',
          FINGERPRINTED.test(path)
            ? 'public, max-age=31536000, immutable'
            : 'public, max-age=86400',
        );
      },
    }),
  );

  // All regular routes use the Angular engine
  server.get('**', (req, res, next) => {
    const { baseUrl } = req;

    commonEngine
      .render({
        bootstrap: AppServerModule,
        documentFilePath: indexHtml,
        url: getRequestUrl(req),
        publicPath: browserDistFolder,
        providers: [
          { provide: APP_BASE_HREF, useValue: baseUrl },
          { provide: SSR_RESPONSE, useValue: res },
        ],
      })
      .then((html: string) => res.send(injectRuntimeConfig(html)))
      .catch((err: unknown) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;

  // Start up the Node server
  const server = app();
  const httpServer = server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });

  // Dans l'image Docker, node est le processus 1 : sans écouteur, il ignore SIGTERM et
  // `docker stop` attend 10 s avant de le tuer.
  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(signal, () => {
      httpServer.close(() => process.exit(0));
      // Les connexions keep-alive peuvent retarder close() : on n'attend pas plus de 5 s.
      setTimeout(() => process.exit(0), 5000).unref();
    });
  }
}

run();
