import { Component } from '@angular/core';

/**
 * The logo of Litopia: its icon, then its name. By day a large sun, by night a large moon; in the link that
 * holds it, the mouse and the keyboard make the sky rise and light the temple. The page says what it is: the
 * drawing is only for the eyes.
 */
@Component({
  selector: 'app-litopia-logo',
  templateUrl: './litopia-logo.component.html',
  styleUrl: './litopia-logo.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class LitopiaLogoComponent {}
