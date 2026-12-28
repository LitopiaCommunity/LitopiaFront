import {
  booleanAttribute,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import {
  injectArchiveFile,
  playerFaceFile,
  playerHeadFile,
} from '../../archive-file';
import { initialOf } from '../../french-text';
import { ImageErrorDirective } from '../archive-image/image-error.directive';

/**
 * The Minecraft head of a player, or the first letter of his name. Always next to the name itself. It is
 * his face, flat, that fills its square; `solid` shows the whole head in 3D, where it is large and there
 * to look nice.
 */
@Component({
  selector: 'app-player-head',
  imports: [ImageErrorDirective],
  templateUrl: './player-head.component.html',
  styleUrl: './player-head.component.scss',
  host: { '[class.solid]': 'solid()' },
})
export class PlayerHeadComponent {
  readonly name = input.required<string>();
  readonly mcUuid = input.required<string | null>();
  readonly solid = input(false, { transform: booleanAttribute });

  private readonly archiveFile = injectArchiveFile();

  readonly failed = linkedSignal({
    source: this.mcUuid,
    computation: (mcUuid) => mcUuid === null,
  });
  readonly src = computed(() => {
    const file = this.solid() ? playerHeadFile : playerFaceFile;
    return this.archiveFile(file(this.mcUuid() ?? ''));
  });
  readonly initial = computed(() => initialOf(this.name()));
}
