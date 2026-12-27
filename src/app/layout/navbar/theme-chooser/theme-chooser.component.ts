import { Component, viewChild } from '@angular/core';
import { MatMenu } from '@angular/material/menu';
import { ThemesChooserService } from '../../../utils/themes-chooser.service';

@Component({
  selector: 'app-theme-chooser',
  standalone: false,
  templateUrl: './theme-chooser.component.html',
  styleUrls: ['./theme-chooser.component.scss'],
})
export class ThemeChooserComponent {
  /** Also opened from the menu « Plus » of a phone, that has no room for the button. */
  readonly menu = viewChild(MatMenu);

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
