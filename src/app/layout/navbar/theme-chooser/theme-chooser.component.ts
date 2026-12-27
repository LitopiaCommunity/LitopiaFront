import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ThemesChooserService } from '../../../utils/themes-chooser.service';

@Component({
  selector: 'app-theme-chooser',
  standalone: false,
  templateUrl: './theme-chooser.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./theme-chooser.component.scss'],
})
export class ThemeChooserComponent {
  constructor(private themeChooser: ThemesChooserService) {}

  setSystemMode() {
    this.themeChooser.setSystemMode();
  }

  setDarkMode() {
    this.themeChooser.updateSettings('dark', true);
  }

  setLightMode() {
    this.themeChooser.updateSettings('light', true);
  }
}
