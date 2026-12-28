import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../layout/footer/footer.component';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { SeoService } from '../../utils/seo.service';

@Component({
  selector: 'app-reglement',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    PixelIconComponent,
    FooterComponent,
    PageHeaderComponent,
  ],
  templateUrl: './reglement.component.html',
  styleUrls: ['./reglement.component.scss'],
})
export class ReglementComponent {
  constructor(private seo: SeoService) {
    this.seo.generateTags({
      title: 'Litopia - Règlement',
      description:
        'Les règles du serveur Minecraft Litopia : respect, constructions, triche et absences.',
      //image: 'https://litopia.fr/uneimageàmettre'
    });
  }
}
