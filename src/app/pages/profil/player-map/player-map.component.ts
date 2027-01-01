import {
  afterNextRender,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RuntimeConfigService } from '../../../runtime-config.service';

/** Read by the script added to BlueMap (tools/bluemap/suivre-joueur.js), which follows this player. */
const FOLLOW_PARAMETER = 'suivre';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The live map of the Minecraft server, which follows a player while they are in the game. */
@Component({
  selector: 'app-player-map',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './player-map.component.html',
  styleUrls: ['./player-map.component.scss'],
})
export class PlayerMapComponent {
  readonly uuid = input.required<string>();
  readonly name = input.required<string>();
  readonly online = input.required<boolean>();

  private readonly config = inject(RuntimeConfigService);
  private readonly sanitizer = inject(DomSanitizer);

  /** The map is heavy and useless to robots: the server never puts it in the page. */
  private readonly inBrowser = signal(false);

  readonly mapUrl = this.config.blueMapUrl;

  /** Null when there is nothing to follow. The same object as long as the player is the same: a new one would load the map again. */
  readonly frameUrl = computed<SafeResourceUrl | null>(() => {
    const uuid = this.uuid().toLowerCase();
    if (!UUID.test(uuid)) {
      return null;
    }
    const url = new URL(this.mapUrl);
    url.searchParams.set(FOLLOW_PARAMETER, uuid);
    return this.sanitizer.bypassSecurityTrustResourceUrl(url.toString());
  });

  readonly shownFrameUrl = computed(() =>
    this.inBrowser() && this.online() ? this.frameUrl() : null,
  );

  constructor() {
    afterNextRender(() => this.inBrowser.set(true));
  }
}
