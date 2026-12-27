import { Component, ViewEncapsulation, signal } from '@angular/core';
import { leftFadeInAnimation } from '../../../animations/left-fade-in.animation';
import { rightFadeInAnimation } from '../../../animations/right-fade-in.animation';

@Component({
  selector: 'app-a-propos',
  standalone: false,
  templateUrl: './a-propos.component.html',
  styleUrls: ['./a-propos.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations: [leftFadeInAnimation, rightFadeInAnimation],
})
export class AProposComponent {
  private readonly appeared = signal<ReadonlySet<string>>(new Set());

  appear(appearName: string) {
    this.appeared.update((names) => new Set(names).add(appearName));
  }

  isAppear(appearName: string) {
    return this.appeared().has(appearName);
  }
}
