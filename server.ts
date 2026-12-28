import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr/node';
import compression from 'compression';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import AppServerModule from './src/main.server';
import { environment } from './src/environments/environment';
import { isMap3dOn } from './src/app/runtime-config.service';
import { SITE_URL } from './src/app/utils/seo.service';
import { NO_TREE } from './src/app/archive/place-tree';
import {
  PLACE_TREES,
  PLACE_TREES_PATH,
} from './src/app/archive/place-trees.service';
import { SSR_RESPONSE, SsrResponse } from './src/app/utils/ssr-response';
import { TIMELINE_LINKS_PATH } from './src/app/archive/timeline-links';
import { ArchiveDirectoryLoader } from './src/server/archive-directory-loader';
import { AtlasWorldsLoader } from './src/server/atlas-worlds-loader';
import { cleanPath } from './src/server/clean-path';
import { PageCache, RenderedPage } from './src/server/page-cache';
import { PlaceTreesLoader } from './src/server/place-trees-loader';
import {
  isFichePath,
  redirectStatus,
  resolveRedirect,
} from './src/server/redirects';
import { sitemapFile, sitemapIndex } from './src/server/sitemap';
import { TimelineLinksLoader } from './src/server/timeline-links-loader';

function getApiBasePath(): string {
  return process.env['API_BASE_PATH'] || environment.apiBasePath;
}

function getRuntimeConfigPayload(): string {
  return JSON.stringify({
    apiBasePath: getApiBasePath(),
    blueMapUrl: process.env['BLUE_MAP_URL'] || environment.blueMapUrl,
    mapArchiveUrl: process.env['MAP_ARCHIVE_URL'] || environment.mapArchiveUrl,
    elytraUrl: process.env['ELYTRA_URL'] || environment.elytraUrl,
    elytraApiUrl: process.env['ELYTRA_API_URL'] || environment.elytraApiUrl,
    isMap3dOn: isMap3dOn(process.env['MAP_3D']),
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

/** In seconds: when a robot may come back after an API failure. */
const RETRY_AFTER = '120';

const SERVER_FOLDER = dirname(fileURLToPath(import.meta.url));
const BROWSER_FOLDER = resolve(SERVER_FOLDER, '../browser');

const commonEngine = new CommonEngine({
  allowedHosts: [new URL(SITE_URL).hostname],
});

/** The page is the same for everyone: it depends neither on the host asked nor on the query. */
async function renderPage(
  path: string,
  placeTrees: PlaceTreesLoader,
): Promise<RenderedPage> {
  let status = 200;
  let isComplete = true;
  const response: SsrResponse = {
    status: (code) => (status = code),
    doNotKeep: () => (isComplete = false),
  };

  const html = await commonEngine.render({
    bootstrap: AppServerModule,
    documentFilePath: join(SERVER_FOLDER, 'index.server.html'),
    url: SITE_URL + path,
    publicPath: BROWSER_FOLDER,
    // The styles of the site are one small file, that every page shares and the browser keeps
    inlineCriticalCss: false,
    providers: [
      { provide: APP_BASE_HREF, useValue: '' },
      { provide: SSR_RESPONSE, useValue: response },
      {
        provide: PLACE_TREES,
        useValue: async (world: string) =>
          (await placeTrees.treeOf(world)) ?? NO_TREE,
      },
    ],
  });
  return {
    status,
    isComplete,
    html: Buffer.from(injectRuntimeConfig(html)),
  };
}

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const archiveUrl = getApiBasePath() + '/api/archive/v1';
  const pages = new PageCache((path) => renderPage(path, placeTrees));
  const onNamesChange = () => {
    pages.clear();
    timelineLinks.forget();
  };
  const archive = new ArchiveDirectoryLoader(archiveUrl, onNamesChange);
  const placeTrees = new PlaceTreesLoader(archiveUrl, onNamesChange);
  const timelineLinks = new TimelineLinksLoader(
    archiveUrl,
    archive,
    placeTrees,
  );
  archive.start();
  // It only changes the sitemap, that is never kept
  const atlasWorlds = new AtlasWorldsLoader(archiveUrl, () => undefined);
  placeTrees.start();
  atlasWorlds.start();
  timelineLinks.start();

  // La table de types d'express 4 ne connaît pas .avif (servi sinon en application/octet-stream)
  express.static.mime.define({ 'image/avif': ['avif'] });

  server.disable('x-powered-by');
  server.use((_req, res, next) => {
    res.set(SECURITY_HEADERS);
    next();
  });

  // One redirect at most: the way it is written and the old address are corrected together
  server.use(async (req, res, next) => {
    const path = cleanPath(req.path);
    const directory = isFichePath(path)
      ? await archive.getDirectory()
      : undefined;
    const target = resolveRedirect(path, directory) ?? path;
    if (target === req.path) {
      next();
      return;
    }
    const query = req.originalUrl.slice(req.path.length);
    res.redirect(redirectStatus(path), target + query);
  });

  server.use(compression());

  server.get(
    ['/sitemap.xml', '/sitemaps/:name.xml'],
    async (req, res, next) => {
      const directory = await archive.getDirectory();
      if (!directory) {
        res.status(503).set('Retry-After', RETRY_AFTER).end();
        return;
      }
      const name = req.params['name'];
      const worlds = atlasWorlds.value ?? [];
      const sitemap = name
        ? sitemapFile(name, directory, worlds)
        : sitemapIndex(worlds);
      if (sitemap) {
        res.type('application/xml').send(sitemap);
      } else {
        next();
      }
    },
  );

  // Which place holds which, for a page that the browser opens by itself
  server.get(`${PLACE_TREES_PATH}/:world.json`, async (req, res) => {
    const tree = await placeTrees.treeOf(req.params['world']);
    if (tree) {
      res.set('Cache-Control', 'public, max-age=300').json(tree);
    } else {
      res.status(503).set('Retry-After', RETRY_AFTER).end();
    }
  });

  // Who and where, for the rows of the timeline, that only the browser draws
  server.get(TIMELINE_LINKS_PATH, async (_req, res) => {
    const links = await timelineLinks.get();
    if (links) {
      res.set('Cache-Control', 'public, max-age=300').json(links);
    } else {
      res.status(503).set('Retry-After', RETRY_AFTER).end();
    }
  });

  // Serve static files from /browser
  server.get(
    '*.*',
    express.static(BROWSER_FOLDER, {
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
  server.get('**', async (req, res, next) => {
    try {
      const { path } = req;
      const cachedPage = pages.find(path);
      const { status, html } = cachedPage ?? (await pages.renderAndKeep(path));

      // Without the directory, an unknown address may be the old one of a fiche: a failure, not an absence
      const maybeMoved =
        status === 404 && isFichePath(path) && !archive.directory;
      const finalStatus = maybeMoved ? 503 : status;
      if (finalStatus === 503) {
        res.set('Retry-After', RETRY_AFTER);
      }
      res
        .status(finalStatus)
        .set('X-Page-Cache', cachedPage ? 'HIT' : 'MISS')
        .type('html')
        .send(html);
    } catch (error) {
      next(error);
    }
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
