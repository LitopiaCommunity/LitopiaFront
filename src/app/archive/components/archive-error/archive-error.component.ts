import { Component } from '@angular/core';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { injectCurrentUrl } from '../../../utils/current-url';

/** The archive is out of order: not the same thing as a fiche that does not exist. */
@Component({
  selector: 'app-archive-error',
  imports: [FooterComponent],
  templateUrl: './archive-error.component.html',
  styleUrl: './archive-error.component.scss',
})
export class ArchiveErrorComponent {
  readonly url = injectCurrentUrl();
}
