import { Component, signal } from '@angular/core';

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
  private readonly appeared = signal<ReadonlySet<string>>(new Set());

  isAppear(title: string) {
    return this.appeared().has(title);
  }

  appear(title: string) {
    this.appeared.update((names) => new Set(names).add(title));
  }
}
