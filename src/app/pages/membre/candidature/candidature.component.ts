import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  SecurityContext,
  viewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { siteDate } from '../../../archive/dates';
import { typeset } from '../../../archive/french-text';
import { SiteProfile } from '../site-profile.service';
import { candidatureHtml } from './candidature-html';

/** In characters: beyond, only the start is shown. */
const LONG = 1200;

/**
 * The text with which a player asked to join Litopia, as he wrote it. The whole text is in the page of the
 * server, for the search engines too: a long one is only folded.
 */
@Component({
  selector: 'app-candidature',
  templateUrl: './candidature.component.html',
  styleUrl: './candidature.component.scss',
})
export class CandidatureComponent {
  readonly profile = input.required<SiteProfile>();

  private readonly sanitizer = inject(DomSanitizer);
  private readonly injector = inject(Injector);
  private readonly text = viewChild<ElementRef<HTMLElement>>('text');

  readonly candidature = computed(() => this.profile().candidature);
  readonly html = computed(() =>
    this.sanitizer.sanitize(
      SecurityContext.HTML,
      candidatureHtml(this.candidature() ?? ''),
    ),
  );
  readonly expanded = linkedSignal({
    source: this.candidature,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && (this.candidature()?.length ?? 0) > LONG,
  );

  protected readonly siteDate = siteDate;
  protected readonly typeset = typeset;

  /** The button goes away: the focus moves to the text. */
  protected expand() {
    this.expanded.set(true);
    afterNextRender(
      () => this.text()?.nativeElement.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }
}
