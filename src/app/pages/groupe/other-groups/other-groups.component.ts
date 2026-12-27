import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  Group,
  GroupCard,
} from '../../../apis/archive-api';
import { LIST_PATHS } from '../../../archive/fiche-path';
import { RecentViews } from '../../../archive/recent-views.service';
import { OnScreen } from '../../../motion/on-screen.service';
import { GroupCardComponent } from '../../groupes/group-card/group-card.component';
import { otherGroupsOf } from './other-groups';

/**
 * At the end of the page of a group, a few others of its time. They are only asked for when the visitor
 * gets there: until then, or without an answer, there is the way to the list of all the groups.
 */
@Component({
  selector: 'app-other-groups',
  imports: [GroupCardComponent, RouterLink],
  templateUrl: './other-groups.component.html',
  styleUrl: './other-groups.component.scss',
})
export class OtherGroupsComponent {
  readonly group = input.required<Group>();

  private readonly cards = signal<readonly GroupCard[]>([]);
  readonly others = computed(() => otherGroupsOf(this.group(), this.cards()));

  protected readonly allGroups = LIST_PATHS.groups;

  constructor() {
    const archive = inject(ArchivePubliqueService);
    const recent = inject(RecentViews);
    const onScreen = inject(OnScreen);
    const destroyRef = inject(DestroyRef);
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    afterNextRender(() => {
      const stop = onScreen.once(element, () =>
        recent
          .get('groups', () => archive.getGroupCards())
          .pipe(takeUntilDestroyed(destroyRef))
          .subscribe({
            next: ({ groups }) => this.cards.set(groups),
            // The way to all the groups is enough
            error: () => undefined,
          }),
      );
      destroyRef.onDestroy(stop);
    });
  }
}
