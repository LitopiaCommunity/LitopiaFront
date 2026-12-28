import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { PixelIconName } from '../../pixel/icon-names';
import { ThemesChooserService } from '../../utils/themes-chooser.service';

export type ThemeChoice = 'light' | 'dark' | 'system';

const CHOICES: readonly {
  id: ThemeChoice;
  label: string;
  icon: PixelIconName;
}[] = [
  { id: 'light', label: 'Thème clair', icon: 'sun' },
  { id: 'dark', label: 'Thème sombre', icon: 'moon' },
  { id: 'system', label: 'Thème de l’appareil', icon: 'day-night' },
];

/** The three themes, for the menu « Plus » of the header. */
@Injectable({ providedIn: 'root' })
export class ThemeChoices {
  private readonly themes = inject(ThemesChooserService);
  private readonly settings = toSignal(this.themes.settings, {
    requireSync: true,
  });

  readonly all = CHOICES;
  readonly current = computed<ThemeChoice>(() => {
    const { theme, overrideSystemTheme } = this.settings();
    return overrideSystemTheme ? theme : 'system';
  });

  choose(choice: ThemeChoice) {
    if (choice === 'system') {
      this.themes.setSystemMode();
    } else {
      this.themes.updateSettings(choice, true);
    }
  }
}
