import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  NgZone,
  output,
  signal,
} from '@angular/core';
import {
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, EMPTY, filter, map, switchMap, take } from 'rxjs';
import { ArchivePubliqueService, Dimension } from '../../../apis/archive-api';
import {
  injectArchiveFile,
  playerFaceFile,
} from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { fichePath } from '../../../archive/fiche-path';
import { counted } from '../../../archive/french-text';
import { DIMENSIONS } from '../../../archive/labels';
import { LiveWorld, OnlinePlayer } from '../../../map/live-world';
import { bareUuid } from '../../../utils/user-default';

/** Who is on the server right now. A click takes the camera to a player. */
@Component({
  selector: 'app-online-players',
  imports: [ImageErrorDirective, NgTemplateOutlet, RouterLink],
  templateUrl: './online-players.component.html',
  styleUrl: './online-players.component.scss',
})
export class OnlinePlayersComponent {
  /** Of the map that is shown: the others say where they are. */
  readonly dimension = input<Dimension | null>(null);
  /** Without a map, the list only says who is there. */
  readonly onMap = input(true);
  readonly chosen = output<OnlinePlayer>();

  private readonly live = inject(LiveWorld);
  private readonly archive = inject(ArchivePubliqueService);
  private readonly archiveFile = injectArchiveFile();

  /** Undefined until the server has answered; null when it does not. */
  protected readonly players = signal<
    readonly OnlinePlayer[] | null | undefined
  >(undefined);
  protected readonly title = computed(() => {
    const count = this.players()?.length;
    return count === 0
      ? 'Personne n’est en ligne pour l’instant'
      : counted(count ?? 0, 'joueur') + ' en ligne';
  });

  /** The slug of each player of the archive, by the account. Only asked for when someone is there. */
  private readonly slugs = toSignal(
    toObservable(this.players).pipe(
      filter((players) => !!players?.length),
      take(1),
      switchMap(() =>
        this.archive.getPlayerCards().pipe(catchError(() => EMPTY)),
      ),
      map(
        ({ players }) =>
          new Map(
            players.flatMap(({ slug, mcUuids }) =>
              mcUuids.map((uuid) => [bareUuid(uuid), slug] as const),
            ),
          ),
      ),
    ),
    { initialValue: new Map<string, string>() },
  );

  /** Those whose face the archive does not have. */
  protected readonly faceless = signal<ReadonlySet<string>>(new Set());

  constructor() {
    const zone = inject(NgZone);
    const untilDestroyed = takeUntilDestroyed<readonly OnlinePlayer[] | null>(
      inject(DestroyRef),
    );
    // Out of the zone: a page that always waits for its next look would never be ready
    afterNextRender(() =>
      zone.runOutsideAngular(() =>
        this.live
          .watchPlayers()
          .pipe(untilDestroyed)
          .subscribe((players) => this.players.set(players)),
      ),
    );
  }

  protected faceOf({ uuid }: OnlinePlayer): string | null {
    return this.faceless().has(uuid)
      ? null
      : this.archiveFile(playerFaceFile(uuid));
  }

  protected forgetFace({ uuid }: OnlinePlayer) {
    this.faceless.update((uuids) => new Set([...uuids, uuid]));
  }

  protected pathOf({ uuid }: OnlinePlayer): string | null {
    const slug = this.slugs().get(bareUuid(uuid));
    return slug ? fichePath('player', slug) : null;
  }

  protected placeOf({ dimension }: OnlinePlayer): string | null {
    return dimension === this.dimension() ? null : DIMENSIONS[dimension];
  }
}
