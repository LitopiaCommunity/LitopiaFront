import { Component, input } from '@angular/core';
import { PictureContentDeliveryComponent } from '../../utils/picture-content-delivery/picture-content-delivery.component';

@Component({
  selector: 'app-page-header[title][img][imgAlt]',
  standalone: true,
  imports: [PictureContentDeliveryComponent],
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly img = input.required<string>();
  readonly imgAlt = input.required<string>();
  readonly profilePicture = input<string>();
  readonly compact = input(false);
}
