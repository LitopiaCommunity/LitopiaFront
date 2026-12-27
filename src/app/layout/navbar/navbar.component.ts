import { Component, inject } from '@angular/core';
import { ThemesChooserService } from '../../utils/themes-chooser.service';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { injectCurrentUrl } from '../../utils/current-url';
import { RuntimeConfigService } from '../../runtime-config.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: [
    './navbar.component.scss',
    'navbar.desktop.component.scss',
    'navbar.mobile.component.scss',
    'navbar.theme.component.scss',
  ],
})
export class NavbarComponent {
  private readonly currentUrl = injectCurrentUrl();
  readonly currentUser = inject(AuthenticationService).currentUser;

  constructor(
    private themesChooser: ThemesChooserService,
    private authenticationService: AuthenticationService,
    private runtimeConfig: RuntimeConfigService,
  ) {}

  get accent() {
    return this.themesChooser.accent;
  }

  checkUrl(s: string) {
    return this.currentUrl() === s;
  }

  login() {
    this.authenticationService.login();
  }

  logout() {
    this.authenticationService.logout();
  }

  get blueMapUrl() {
    return this.runtimeConfig.blueMapUrl;
  }
}
