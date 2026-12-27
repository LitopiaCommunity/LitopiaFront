import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-fullscreen-img-text',
  standalone: false,
  templateUrl: './fullscreen-img-text.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: [
    './fullscreen-img-text.component.scss',
    './fullscreen-img-text.theme.component.scss',
  ],
})
export class FullscreenImgTextComponent {
  appearSet = new Set<string>();

  isAppear(title: string) {
    return this.appearSet.has(title);
  }

  appear(title: string) {
    this.appearSet.add(title);
  }
}
