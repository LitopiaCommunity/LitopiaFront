import { Component, computed, inject, input, output } from '@angular/core';
import { MapProfile, MapQuality, MapSettings } from '../../../map/map-settings';
import { PixelIconName } from '../../../pixel/icon-names';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';

interface ProfileCard {
  id: MapProfile;
  name: string;
  detail: string;
  icon: PixelIconName;
}

const PROFILES: readonly ProfileCard[] = [
  {
    id: 'auto',
    name: 'Automatique',
    detail: 'Baisse la qualité tout seul si l’appareil peine',
    icon: 'compass',
  },
  {
    id: 'light',
    name: 'Économe',
    detail: 'Pour un petit appareil ou la batterie',
    icon: 'leaf',
  },
  {
    id: 'balanced',
    name: 'Équilibré',
    detail: 'Une qualité moyenne, qui ne change jamais',
    icon: 'block',
  },
  {
    id: 'beautiful',
    name: 'Beau',
    detail: 'Plus loin et plus net, si l’appareil suit',
    icon: 'gem',
  },
];

interface QualitySlider {
  setting: keyof MapQuality;
  name: string;
  help: string;
  /** What the visitor reads for a notch. */
  text: (value: number) => string;
}

const inBlocks = (value: number) => `${value.toLocaleString('fr-FR')} blocs`;
const SHARPNESSES: Readonly<Record<number, string>> = {
  0.75: 'Douce',
  1: 'Normale',
  1.5: 'Fine',
  2: 'Très fine',
};

const SLIDERS: readonly QualitySlider[] = [
  {
    setting: 'details',
    name: 'Détails',
    help: 'Jusqu’où les constructions sont dessinées bloc par bloc. C’est ce qui demande le plus à l’appareil.',
    text: inBlocks,
  },
  {
    setting: 'relief',
    name: 'Relief au loin',
    help: 'Jusqu’où le paysage garde un relief précis, quand on prend de la hauteur.',
    text: inBlocks,
  },
  {
    setting: 'sharpness',
    name: 'Netteté',
    help: 'La finesse de l’image : des contours plus nets, et plus de travail pour la carte graphique.',
    text: (value) => SHARPNESSES[value],
  },
];

/** The screen of the settings of the maps, that hold for all those of the site: see MapSettings. */
@Component({
  selector: 'app-atlas-settings',
  imports: [PixelIconComponent],
  templateUrl: './atlas-settings.component.html',
  styleUrl: './atlas-settings.component.scss',
})
export class AtlasSettingsComponent {
  /** Over the enlarged map of a phone: the cross of the panel leads to it. */
  readonly isCompact = input(false);
  /** On a phone, the map is above these settings, out of sight. */
  readonly mapAsked = output<void>();

  protected readonly settings = inject(MapSettings);
  protected readonly profiles = PROFILES;

  protected readonly sliders = computed(() => {
    const quality = this.settings.shownQuality();
    // A phone has one relief only: nothing to choose
    return SLIDERS.filter(
      ({ setting }) => this.settings.steps[setting].length > 1,
    ).map((slider) => {
      const steps = this.settings.steps[slider.setting];
      const value = quality[slider.setting];
      return {
        ...slider,
        steps,
        rank: steps.indexOf(value),
        shown: slider.text(value),
      };
    });
  });

  protected slide(setting: keyof MapQuality, rank: string) {
    this.settings.adjust({
      [setting]: this.settings.steps[setting][Number(rank)],
    });
  }
}
