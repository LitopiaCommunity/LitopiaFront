import { Component, ChangeDetectionStrategy } from '@angular/core';
import { upFadeInAnimation } from '../../animations/up-fade-in.animation';
import { SeoService, SITE_URL } from '../../utils/seo.service';

@Component({
  selector: 'app-acceuil',
  standalone: false,
  templateUrl: './acceuil.component.html',
  styleUrls: ['./acceuil.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  animations: [upFadeInAnimation],
})
export class AcceuilComponent {
  appearSet = new Set<string>();

  constructor(private seo: SeoService) {
    this.seo.generateTags({
      title: "Litopia - L'Ultime Saison (2016-2026)",
      description:
        "Litopia, serveur Minecraft privé ouvert en 2016. Dix ans de saisons, une Ultime Saison sans reset et les cartes à télécharger.",
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: 'Litopia',
            url: SITE_URL,
            foundingDate: '2016',
            description: 'Communauté et serveur Minecraft privé francophone.',
            sameAs: [
              'https://discord.gg/DTtDnSqg7X',
              'https://github.com/LitopiaCommunity',
            ],
          },
          { '@type': 'WebSite', name: 'Litopia', url: SITE_URL, inLanguage: 'fr' },
        ],
      },
    });
  }

  appear(appearName: string) {
    this.appearSet.add(appearName);
  }

  isAppear(appearName: string) {
    return this.appearSet.has(appearName);
  }
}
