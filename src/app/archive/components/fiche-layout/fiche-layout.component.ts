import {
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Media, PlaceSeason, PlaceType } from '../../../apis/archive-api';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { SurpriseButtonComponent } from '../../../layout/surprise-button/surprise-button.component';
import { VisitedPages } from '../../../utils/visited-pages.service';
import { FicheChange } from '../../archive-page';
import { typeset } from '../../french-text';
import { PageSeason } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';
import { Trail } from '../../trail';
import { BadgeComponent, BadgeTone } from '../badge/badge.component';
import { BannerImageComponent } from '../banner-image/banner-image.component';
import { FicheContentsComponent } from '../fiche-contents/fiche-contents.component';
import { FicheSectionComponent } from '../fiche-section/fiche-section.component';
import { TerrainComponent } from '../terrain/terrain.component';

/** In characters: what holds on two lines in pixel letters, that are wide. Longer, a title is a sentence. */
const SHORT_TITLE = 44;
/** In characters too: a longer word does not hold on a line of a phone, « TheRedstoneMaker ». */
const LONG_WORD = 13;

/**
 * The frame of every page of the archive. It takes, between its tags:
 * - `ficheGround`: a terrain that tells something, in the place of the one under the picture;
 * - `ficheBanner`: what replaces the picture that opens the page;
 * - `ficheHeadline`: what the page says first, in large, between its opening and its introduction;
 * - `ficheIntro`: what follows the first words of the fiche;
 * - `ficheImage`: the main image, at the top of the infobox;
 * - `ficheInfobox`: the infobox, on the right (under the introduction on a phone);
 * - the sections. The table of contents is made from them.
 *
 * With a `banner`, the page opens on a large picture, the sections take the whole width and the
 * table of contents is a bar above them.
 */
@Component({
  selector: 'app-fiche-layout',
  imports: [
    BadgeComponent,
    BannerImageComponent,
    FicheContentsComponent,
    FooterComponent,
    NgTemplateOutlet,
    RouterLink,
    SurpriseButtonComponent,
    TerrainComponent,
  ],
  templateUrl: './fiche-layout.component.html',
  styleUrl: './fiche-layout.component.scss',
  host: {
    '[style.--season-color]': 'seasonColor()',
    '[class.leaving]': 'change.isPending()',
    '[class.arriving]': 'isArriving',
  },
})
export class FicheLayoutComponent {
  readonly title = input.required<string>();
  /** The breadcrumbs, down to this page. */
  readonly trail = input.required<Trail>();
  /** In a badge, above the title: « Base », « Chapitre 8 ». */
  readonly kicker = input<string>();
  readonly tone = input<BadgeTone>('neutral');
  /** When it is about a place: its badge has the icon of its type. */
  readonly placeType = input<PlaceType | null>(null);
  /** Under the title, in one line: dates, a version. */
  readonly subtitle = input<string>();
  /** The images of the fiche: the first one opens the page. Without any, the opening is lower. */
  readonly banner = input<readonly Media[]>();
  /** For a list, that needs the whole width: the table of contents is a bar, as under a banner. */
  readonly barContents = input(false, { transform: booleanAttribute });
  /** A few words that make one want to read on: the summary of the fiche. */
  readonly lead = input<string | null>();
  /** The fact sentence. */
  readonly sentence = input<string>();
  /** The headline takes the whole window: nobody can reach what is behind it. */
  readonly isCovered = input(false);
  /** Gives its colour to the page. */
  readonly season = input<PlaceSeason | null>(null);

  protected readonly titleSize = computed(() => {
    const title = this.title();
    if (title.length > SHORT_TITLE) {
      return '';
    }
    const words = title.split(/[\s-]/);
    return words.some((word) => word.length > LONG_WORD)
      ? 'short long-word'
      : 'short';
  });
  protected readonly change = inject(FicheChange);
  /** Decided once: the page fades in when it takes the place of another one. */
  protected readonly isArriving = untracked(this.change.isReplacing);
  private readonly router = inject(Router);
  private readonly visitedPages = inject(VisitedPages);

  readonly sections = contentChildren(FicheSectionComponent, {
    descendants: true,
  });
  readonly parents = computed(() => this.trail().slice(0, -1));
  /** Where « Retour » leads a visitor who arrived on this page. */
  readonly parentPath = computed(() => this.parents().at(-1)?.path ?? '/');

  readonly seasonColor = computed(() => {
    const season = this.season();
    return season && SEASON_COLORS[season];
  });

  protected readonly isWide = computed(
    () => !!this.banner() || this.barContents(),
  );
  protected readonly typeset = typeset;

  constructor() {
    // The ribbon of the seasons, out of the page, shows where it is
    const pageSeason = inject(PageSeason);
    effect(() => pageSeason.set(this.season()));
    inject(DestroyRef).onDestroy(() => pageSeason.clear(this.season()));
  }

  /** « Retour » is a link to the parent list; it goes back when there is a page to go back to. */
  protected goBack(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    if (!this.visitedPages.goBack()) {
      void this.router.navigateByUrl(this.parentPath());
    }
  }
}
