import { Component, signal } from '@angular/core';
import { leftFadeInAnimation } from '../../../animations/left-fade-in.animation';
import { rightFadeInAnimation } from '../../../animations/right-fade-in.animation';

@Component({
  selector: 'app-season-presentations',
  standalone: false,
  templateUrl: './season-presentations.component.html',
  styleUrls: ['./season-presentations.component.scss'],
  animations: [leftFadeInAnimation, rightFadeInAnimation],
})
export class SeasonPresentationsComponent {
  private readonly appeared = signal<ReadonlySet<string>>(new Set());

  appear(title: string) {
    this.appeared.update((names) => new Set(names).add(title));
  }

  isAppear(title: string) {
    return this.appeared().has(title);
  }
}
