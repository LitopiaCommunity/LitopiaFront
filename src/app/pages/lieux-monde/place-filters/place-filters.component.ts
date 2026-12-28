import { Component, computed, input, output } from '@angular/core';
import {
  TypeChoice,
  TypeFilterComponent,
} from '../../../archive/components/type-filter/type-filter.component';
import { counted } from '../../../archive/french-text';
import { PlaceIconComponent } from '../../atlas/place-icon/place-icon.component';
import { ListChoices } from '../list-choices.service';

/** Above the list of the places of a world: a name to look for, a type to choose, and what they find. */
@Component({
  selector: 'app-place-filters',
  imports: [PlaceIconComponent, TypeFilterComponent],
  templateUrl: './place-filters.component.html',
  styleUrl: './place-filters.component.scss',
})
export class PlaceFiltersComponent {
  readonly types = input.required<readonly TypeChoice[]>();
  readonly total = input.required<number>();
  readonly found = input.required<number>();
  /** Null: all of them. */
  readonly type = input.required<string | null>();
  readonly search = input.required<string>();
  readonly changed = output<Partial<Pick<ListChoices, 'type' | 'search'>>>();

  readonly result = computed(() => {
    if (this.type() === null && this.search().trim() === '') {
      return '';
    }
    return this.found() === 0
      ? 'Aucun lieu trouvé'
      : `${counted(this.found(), 'lieu', 'lieux')} sur ${this.total()}`;
  });
}
