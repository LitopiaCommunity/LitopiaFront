import { Component, computed, input } from '@angular/core';
import { PlayerVitalsDto } from '../../../../apis/litopia-api';

// Drawn here and not with the icon font: the site only loads its outlined icons, which cannot be filled.
const HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const SHIELD = 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z';

/** Minecraft draws ten hearts and ten chestplates, each worth two points. */
const ICONS = 10;
const POINTS_PER_ICON = 2;

interface Gauge {
  id: 'health' | 'armor';
  label: string;
  /** Drawing of one icon, in a square of 24. */
  shape: string;
  /** Number of icons filled, by halves. */
  filled: number;
  outOf: number;
  /** Part of the row to fill, from 0 to 1. */
  share: number;
}

/** Health and armor of a player in the game, as the game draws them above the hotbar. */
@Component({
  selector: 'app-player-vitals',
  standalone: true,
  templateUrl: './player-vitals.component.html',
  styleUrls: ['./player-vitals.component.scss'],
})
export class PlayerVitalsComponent {
  readonly vitals = input.required<PlayerVitalsDto>();

  readonly gauges = computed<Gauge[]>(() => {
    const { health, maxHealth, armor } = this.vitals();
    return [
      // Like the game: a heart stays half full until its last fraction of a point is lost
      gauge('health', 'Vie', HEART, Math.ceil(health), maxHealth),
      gauge('armor', 'Armure', SHIELD, armor, ICONS * POINTS_PER_ICON),
    ];
  });

  protected readonly icons = Array.from({ length: ICONS }, (_, index) => index);
  protected readonly format = format;
}

function gauge(
  id: Gauge['id'],
  label: string,
  shape: string,
  points: number,
  maxPoints: number,
): Gauge {
  return {
    id,
    label,
    shape,
    filled: points / POINTS_PER_ICON,
    outOf: maxPoints / POINTS_PER_ICON,
    share: Math.min(Math.max(points / maxPoints, 0), 1),
  };
}

function format(icons: number): string {
  return icons.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
}
