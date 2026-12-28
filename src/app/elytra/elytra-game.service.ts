import { inject, Injectable } from '@angular/core';
import { RuntimeConfigService } from '../runtime-config.service';

/** The page of the site about the game. */
export const PLAY_PATH = '/jouer';

/**
 * Where Litopia Elytra opens. Its addresses are the ones of its router (apps/client/src/app/routes.ts in
 * its repository). They are all null as long as ELYTRA_URL is empty: the game is not published, and
 * nothing on the site may lead to it.
 */
@Injectable({ providedIn: 'root' })
export class ElytraGame {
  private readonly config = inject(RuntimeConfigService);

  get isOnline(): boolean {
    return this.config.elytraUrl !== '';
  }

  /** Its first screen. */
  get home(): string | null {
    return this.isOnline ? this.config.elytraUrl : null;
  }

  /** The courses of a world. */
  world(id: string): string | null {
    return this.address(`saison/${id}`);
  }

  /** A course, ready to take off. */
  course(id: string): string | null {
    return this.address(`parcours/${id}`);
  }

  /** The general leaderboard, in JSON. */
  get standings(): string | null {
    const { elytraApiUrl } = this.config;
    return elytraApiUrl
      ? `${elytraApiUrl.replace(/\/$/, '')}/vol-api/classement`
      : null;
  }

  private address(screen: string): string | null {
    return this.isOnline ? `${this.config.elytraUrl}#${screen}` : null;
  }
}
