import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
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

/** Sent by the same script, about once a second: what the embedded map is showing. */
const VIEW_MESSAGE = 'litopia-carte-vue';
/** A view as BlueMap writes it after the « # » of its address: map, position, zoom, angles, mode. */
const VIEW = /^[a-z0-9_-]{1,64}(:-?\d{1,7}(\.\d{1,2})?){8}:(perspective|flat|free)$/;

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

  /** What the embedded map shows right now, null until it says so. */
  private readonly view = signal<string | null>(null);

  /** The whole BlueMap, with its interface and free to move, opened where the embedded one is looking. */
  readonly fullMapUrl = computed(() => {
    const view = this.view();
    if (!view || !this.shownFrameUrl()) {
      return this.mapUrl;
    }
    const url = new URL(this.mapUrl);
    url.hash = view;
    return url.toString();
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.inBrowser.set(true);
      const listener = (event: MessageEvent) => this.readView(event);
      window.addEventListener('message', listener);
      destroyRef.onDestroy(() => window.removeEventListener('message', listener));
    });
  }

  /** Any page may send a message: only a well-formed view coming from the map is kept. */
  private readView(event: MessageEvent) {
    const data = event.data as { type?: unknown; vue?: unknown } | null;
    if (
      event.origin === new URL(this.mapUrl).origin &&
      data?.type === VIEW_MESSAGE &&
      typeof data.vue === 'string' &&
      VIEW.test(data.vue)
    ) {
      this.view.set(data.vue);
    }
  }
}
