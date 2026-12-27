import { Component, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';
import { leftFadeInAnimation } from '../../../animations/left-fade-in.animation';
import { rightFadeInAnimation } from '../../../animations/right-fade-in.animation';

@Component({
  selector: 'app-a-propos',
  standalone: false,
  templateUrl: './a-propos.component.html',
  styleUrls: ['./a-propos.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  animations: [leftFadeInAnimation, rightFadeInAnimation],
})
export class AProposComponent {
  appearSet = new Set<string>();

  appear(appearName: string) {
    this.appearSet.add(appearName);
  }

  isAppear(appearName: string) {
    return this.appearSet.has(appearName);
  }
}
