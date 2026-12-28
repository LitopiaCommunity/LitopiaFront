import { Component, computed, input, output, signal } from '@angular/core';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { TypeIconComponent } from '../../../archive/components/type-icon/type-icon.component';
import { ficheDate } from '../../../archive/dates';
import { simplified, typeset } from '../../../archive/french-text';
import { groupType, placeType } from '../../../archive/labels';
import { SheetSubject, subjectId } from '../timeline-sheet/sheet-subject';
import { LinkTable, LinkType } from '../timeline-choice';
import { DatedEvent } from '../timeline-layout';

const MAX_FOUND = 8;

interface Found {
  id: string;
  subject: SheetSubject;
  name: string;
  detail: string;
}

/** Finds a player, a group, a place or an event of the timeline, that then shows it. */
@Component({
  selector: 'app-timeline-search',
  imports: [PlayerHeadComponent, TypeIconComponent],
  templateUrl: './timeline-search.component.html',
  styleUrl: './timeline-search.component.scss',
  host: { '(focusout)': 'onLeave($event)' },
})
export class TimelineSearchComponent {
  readonly events = input.required<readonly DatedEvent[]>();
  readonly table = input<LinkTable | null>(null);
  /** Some events are not there yet. */
  readonly isLoading = input(false);
  readonly picked = output<SheetSubject>();

  protected readonly text = signal('');
  protected readonly isOpen = signal(false);
  /** The one that Enter chooses. */
  protected readonly current = signal(0);

  private readonly known = computed((): (Found & { key: string })[] => [
    ...[...(this.table()?.byId.values() ?? [])].map((subject) =>
      keyed(subject, subject.fiche.name, detailOf(subject)),
    ),
    ...this.events().map((dated) =>
      keyed(
        { type: 'event', dated },
        dated.event.title,
        ficheDate(dated.event),
      ),
    ),
  ]);
  protected readonly found = computed((): Found[] => {
    const wanted = simplified(this.text());
    if (wanted.length < 2) {
      return [];
    }
    const matching = this.known().filter(
      ({ key, id }) => key.includes(wanted) || id === wanted,
    );
    // Those whose name starts so come first
    const rank = ({ key, id }: { key: string; id: string }) =>
      id === wanted ? 0 : key.startsWith(wanted) ? 1 : 2;
    return matching
      .sort((one, other) => rank(one) - rank(other))
      .slice(0, MAX_FOUND);
  });
  protected readonly isShown = computed(
    () => this.isOpen() && simplified(this.text()).length > 1,
  );

  protected readonly typeset = typeset;

  protected type(text: string) {
    this.text.set(text);
    this.current.set(0);
    this.isOpen.set(true);
  }

  protected choose(index: number) {
    const found = this.found().at(index);
    if (found) {
      this.text.set('');
      this.isOpen.set(false);
      this.picked.emit(found.subject);
    }
  }

  protected onKey(event: KeyboardEvent) {
    const { length } = this.found();
    if (event.key === 'Enter' && this.isShown()) {
      this.choose(this.current());
    } else if (event.key === 'Escape' && this.isShown()) {
      this.isOpen.set(false);
    } else if (event.key === 'ArrowDown' && length > 0) {
      this.current.update((index) => (index + 1) % length);
    } else if (event.key === 'ArrowUp' && length > 0) {
      this.current.update((index) => (index - 1 + length) % length);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  protected onLeave({ relatedTarget, currentTarget }: FocusEvent) {
    const isInside = (currentTarget as Element).contains(
      relatedTarget as Node | null,
    );
    if (!isInside) {
      this.isOpen.set(false);
    }
  }
}

function keyed(subject: SheetSubject, name: string, detail: string) {
  return {
    id: subjectId(subject),
    subject,
    name,
    detail,
    key: simplified(name),
  };
}

function detailOf({
  type,
  fiche,
}: Extract<SheetSubject, { type: LinkType }>): string {
  switch (type) {
    case 'player':
      return 'Joueur';
    case 'group':
      return groupType(fiche.kind).label;
    case 'place':
      return placeType(fiche.kind).label;
  }
}
