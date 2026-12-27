import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

export const SITE_URL = 'https://litopia.fr';
const DEFAULT_IMAGE = `${SITE_URL}/assets/images/compressed/litopia-s4-lac-asia-1-1024.jpeg`;

export interface PageSeo {
  title: string;
  description?: string;
  type?: 'website' | 'article' | 'profile';
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  /** Structured data (schema.org) of the page. */
  jsonLd?: object;
}

/** At the end of the titles of the fiches; a long title loses it first. */
export const TITLE_SUFFIX = ' – Litopia';
const MAX_TITLE = 65;
const MAX_DESCRIPTION = 155;

function shortenTitle(title: string): string {
  const fits = title.length <= MAX_TITLE || !title.endsWith(TITLE_SUFFIX);
  return shorten(
    fits ? title : title.slice(0, -TITLE_SUFFIX.length),
    MAX_TITLE,
  );
}

export function shortenDescription(description: string): string {
  return shorten(description, MAX_DESCRIPTION);
}

/** Cuts between two words, or in the middle of a word that takes all the room. */
function shorten(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  const start = text.slice(0, max);
  const lastSpace = start.lastIndexOf(' ');
  const cut = lastSpace > 0 ? lastSpace : max - 1;
  return start.slice(0, cut).replace(/[\s,;:.–-]+$/, '') + '…';
}

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  generateTags(page: PageSeo) {
    const title = shortenTitle(page.title);
    const description = shortenDescription(page.description ?? '');
    const image = page.image ?? DEFAULT_IMAGE;
    const url = SITE_URL + this.router.url.split(/[?#]/)[0];

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    const openGraph = {
      'og:type': page.type ?? 'website',
      'og:site_name': 'Litopia',
      'og:locale': 'fr_FR',
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:image': image,
    };
    for (const [property, content] of Object.entries(openGraph)) {
      this.meta.updateTag({ property, content }, `property="${property}"`);
    }
    if (page.image && page.imageAlt) {
      this.meta.updateTag(
        { property: 'og:image:alt', content: page.imageAlt },
        'property="og:image:alt"',
      );
    } else {
      this.meta.removeTag('property="og:image:alt"');
    }
    this.meta.updateTag({
      name: 'twitter:card',
      content: 'summary_large_image',
    });
    if (page.noindex) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
    } else {
      this.meta.removeTag('name="robots"');
    }
    this.setCanonical(page.noindex ? null : url);
    this.setJsonLd(page.jsonLd);
  }

  private setCanonical(url: string | null) {
    let link = this.document.head.querySelector('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: object | undefined) {
    this.document.getElementById('json-ld')?.remove();
    if (!data) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = 'json-ld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
