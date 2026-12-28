import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';
import { panelTexts } from '../circle-panel/panel-texts';
import { Circle } from '../circle-tree';

/**
 * The chosen circle, on a phone: a small card that leaves the circles in sight. Its name, what it is, how much
 * it holds, and the ways to its page and to its 3D view.
 */
@Component({
  selector: 'app-circle-card',
  imports: [ArchiveImageComponent, PixelIconComponent, RouterLink],
  templateUrl: './circle-card.component.html',
  styleUrl: './circle-card.component.scss',
  host: {
    role: 'group',
    '[attr.aria-label]': 'texts().title',
    '[style.--season-color]': 'color()',
  },
})
export class CircleCardComponent {
  readonly circle = input.required<Circle>();
  /** There is a 3D view of it, that this browser can draw. */
  readonly has3d = input(false);
  readonly viewAsked = output();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly texts = computed(() => {
    const circle = this.circle();
    const { kicker, title, facts, links } = panelTexts(circle);
    const hasFiche =
      circle.kind === 'place' ||
      (circle.kind === 'world' && circle.world?.type === 'season');
    const [first, second] = links;
    // The list of a season is already a button of the page
    const page = circle.kind === 'world' && hasFiche ? second : first;
    return {
      title: typeset(title),
      detail: typeset(
        [
          // « Lieux » would say it twice
          circle.kind !== 'shelf' && kicker,
          ...facts
            .filter(({ icon }) => icon === 'place' || icon === 'event')
            .map(({ text }) => text.replace(' à l’intérieur', '')),
        ]
          .filter(Boolean)
          .join(' · '),
      ),
      thumb: (circle.place?.thumb ?? circle.world?.image?.thumb) || null,
      page: { path: page.path, label: hasFiche ? 'Sa fiche' : 'En liste' },
      atlas: links.find(({ icon }) => icon === 'map') ?? null,
    };
  });
  protected readonly color = computed(
    () =>
      (SEASON_COLORS as Record<string, string>)[
        this.circle().world?.id ?? ''
      ] ?? null,
  );

  /** For the page, once the 3D view that was over the circles is gone. */
  focus() {
    this.element
      .querySelector<HTMLElement>('.view')
      ?.focus({ preventScroll: true });
  }
}
