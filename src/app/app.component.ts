import {
  AfterViewInit,
  Component,
  inject,
  Inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ChildrenOutletContexts } from '@angular/router';
import { fade } from './animations/fade.animation';
import { FullView } from './layout/full-view.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  animations: [fade],
})
export class AppComponent implements AfterViewInit {
  title = 'LitopiaFront';
  readonly animationsDisabled = signal(true);
  readonly isPageCovered = inject(FullView).isOpen;

  constructor(
    private contexts: ChildrenOutletContexts,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.animationsDisabled.set(false);
      });
    });
  }

  getRouteAnimationData() {
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.[
      'animation'
    ];
  }
}
