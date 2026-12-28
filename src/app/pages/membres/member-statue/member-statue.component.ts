import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  injectArchiveFile,
  playerBodyFile,
} from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { godTitle } from '../gods/god-list';
import { LONG_NAME, MemberCard, VERY_LONG_NAME } from '../member-cards';

/** One of those who run the server, standing on his pedestal. */
@Component({
  selector: 'app-member-statue',
  imports: [ImageErrorDirective, PlayerHeadComponent, RouterLink],
  templateUrl: './member-statue.component.html',
  styleUrl: './member-statue.component.scss',
})
export class MemberStatueComponent {
  readonly member = input.required<MemberCard>();
  /** He moves in 3D, over his picture (god-row.component): it only keeps his place. */
  readonly isAlive = input(false);

  private readonly archiveFile = injectArchiveFile();
  readonly skin = computed(() => {
    const { mcUuid } = this.member();
    return mcUuid && this.archiveFile(playerBodyFile(mcUuid));
  });
  readonly failed = linkedSignal({
    source: this.skin,
    computation: (skin) => skin === null,
  });

  protected readonly longName = LONG_NAME;
  protected readonly veryLongName = VERY_LONG_NAME;
  protected readonly title = computed(() => godTitle(this.member()));
}
