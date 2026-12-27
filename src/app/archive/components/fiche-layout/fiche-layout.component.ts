import {
  Component,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PlaceSeason } from '../../../apis/archive-api';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { VisitedPages } from '../../../utils/visited-pages.service';
import { withNoBreakSpaces } from '../../french-text';
import { SEASON_COLORS } from '../../season-colors';
import { Trail } from '../../trail';
import { FicheContentsComponent } from '../fiche-contents/fiche-contents.component';
import { FicheSectionComponent } from '../fiche-section/fiche-section.component';

/**
 * The frame of every page of the archive. It takes, between its tags:
 * - `ficheImage`: the main image, on the right (first on a phone);
 * - `ficheInfobox`: the infobox, under the image (under the title on a phone);
 * - the text and the sections. The table of contents is made from the sections, under the infobox.
 */
@Component({
  selector: 'app-fiche-layout',
  imports: [FicheContentsComponent, FooterComponent, RouterLink],
  templateUrl: './fiche-layout.component.html',
  styleUrl: './fiche-layout.component.scss',
  host: { '[style.--season-color]': 'seasonColor()' },
})
export class FicheLayoutComponent {
  readonly title = input.required<string>();
  /** The breadcrumbs, down to this page. */
  readonly trail = input.required<Trail>();
  /** Above the title: « Base · Saison 4 ». */
  readonly kicker = input<string>();
  /** A few words that make one want to read on: the summary of the fiche. */
  readonly lead = input<string | null>();
  /** The fact sentence, under the title. */
  readonly sentence = input<string>();
  /** Gives its colour to the page. */
  readonly season = input<PlaceSeason | null>(null);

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

  protected readonly withNoBreakSpaces = withNoBreakSpaces;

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
