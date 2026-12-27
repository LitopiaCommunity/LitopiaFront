import { Component, computed, input, linkedSignal } from '@angular/core';
import { injectArchiveFile, playerHeadFile } from '../../archive-file';
import { initialOf } from '../../french-text';
import { ImageErrorDirective } from '../archive-image/image-error.directive';

/** The Minecraft head of a player, or the first letter of his name. Always next to the name itself. */
@Component({
  selector: 'app-player-head',
  imports: [ImageErrorDirective],
  templateUrl: './player-head.component.html',
  styleUrl: './player-head.component.scss',
})
export class PlayerHeadComponent {
  readonly name = input.required<string>();
  readonly mcUuid = input.required<string | null>();

  private readonly archiveFile = injectArchiveFile();

  readonly failed = linkedSignal({
    source: this.mcUuid,
    computation: (mcUuid) => mcUuid === null,
  });
  readonly src = computed(() =>
    this.archiveFile(playerHeadFile(this.mcUuid() ?? '')),
  );
  readonly initial = computed(() => initialOf(this.name()));
}
