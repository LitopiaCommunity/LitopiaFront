import { Component, computed, input } from '@angular/core';
import { PIXEL_ICONS, PixelIconName } from './icon-names';

/**
 * One of the drawings of tools/pixel/icon-drawings.mjs, beside a text that says the same. It is 32 px wide;
 * the styles around it take `--pixel-icon-dot: 1px` for 16 px, or 3px for 48 px. Between them, it blurs.
 */
@Component({
  selector: 'app-pixel-icon',
  template: '',
  styleUrl: './pixel-icon.component.scss',
  host: { '[style.--icon]': 'rank()', 'aria-hidden': 'true' },
})
export class PixelIconComponent {
  readonly name = input.required<PixelIconName>();

  protected readonly rank = computed(() => PIXEL_ICONS.indexOf(this.name()));
}
