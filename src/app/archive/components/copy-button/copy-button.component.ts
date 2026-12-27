import { Component, inject, input, linkedSignal } from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';

/** Copies a text to use in the game: a seed, a /tp command. */
@Component({
  selector: 'app-copy-button',
  templateUrl: './copy-button.component.html',
  styleUrl: './copy-button.component.scss',
})
export class CopyButtonComponent {
  readonly text = input.required<string>();

  private readonly clipboard = inject(Clipboard);

  readonly copied = linkedSignal({
    source: this.text,
    computation: () => false,
  });

  copy() {
    this.copied.set(this.clipboard.copy(this.text()));
  }
}
