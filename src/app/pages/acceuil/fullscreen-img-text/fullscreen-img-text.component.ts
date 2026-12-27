import { Component, signal } from '@angular/core';
import { LIST_PATHS } from '../../../archive/fiche-path';

@Component({
  selector: 'app-fullscreen-img-text',
  standalone: false,
  templateUrl: './fullscreen-img-text.component.html',
  styleUrls: [
    './fullscreen-img-text.component.scss',
    './fullscreen-img-text.theme.component.scss',
  ],
})
export class FullscreenImgTextComponent {
  protected readonly storyPath = LIST_PATHS.chronicles;
  private readonly appeared = signal<ReadonlySet<string>>(new Set());

  isAppear(title: string) {
    return this.appeared().has(title);
  }

  appear(title: string) {
    this.appeared.update((names) => new Set(names).add(title));
  }
}
