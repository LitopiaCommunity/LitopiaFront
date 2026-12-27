import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PictureContentDeliveryComponent } from '../../utils/picture-content-delivery/picture-content-delivery.component';

@Component({
  selector: 'app-page-header[title][img][imgAlt]',
  standalone: true,
  imports: [PictureContentDeliveryComponent],
  templateUrl: './page-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./page-header.component.scss'],
})
export class PageHeaderComponent {
  @Input() title!: string;
  @Input() img!: string;
  @Input() imgAlt!: string;
  @Input() profilePicture!: string;
  @Input() compact = false;
}
