import {
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import {
  injectCharacterShow,
  PlayedStory,
  ShowState,
} from '../../../characters/character-show';
import { RevealDirective } from '../../../motion/reveal.directive';
import { MemberCard } from '../member-cards';
import { MemberStatueComponent } from '../member-statue/member-statue.component';
import { placesIn } from './god-places';
import { loadGodStory } from './god-stories';

/** What one of them plays, and where it is written: in pixels of the row. */
interface Tale extends PlayedStory {
  left: number;
  top: number;
  /** From the left of the tale: it points at him. */
  arrow: number;
}

const TALE_WIDTH = 208;

const LABELS: Record<ShowState, string> = {
  still: 'Les réveiller',
  waking: 'Ils arrivent…',
  awake: 'Les figer',
};

/**
 * Those who run the server, on their pedestals. The page only holds their pictures; on a computer, they
 * come to life in 3D once the visitor sees them, and each one plays a moment of his story when he is
 * pointed at. On a phone, or to save data, a button wakes them.
 */
@Component({
  selector: 'app-god-row',
  imports: [MemberStatueComponent, RevealDirective],
  templateUrl: './god-row.component.html',
  styleUrl: './god-row.component.scss',
})
export class GodRowComponent {
  readonly gods = input.required<readonly MemberCard[]>();

  /** On two lines, how many stand on the first one. */
  protected readonly half = computed(() => Math.ceil(this.gods().length / 2));

  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly show = injectCharacterShow({
    scene: () => this.row().nativeElement,
    host: () => this.stage().nativeElement,
    cast: () =>
      this.gods().map(({ mcUuid }) => ({
        mcUuid,
        loadStory: () => loadGodStory(mcUuid ?? ''),
      })),
    places: () =>
      placesIn(this.row().nativeElement, this.stage().nativeElement),
    arrival: () => this.arrival(),
    isTour: true,
  });
  protected readonly labels = LABELS;
  /** The story that one of them plays. */
  protected readonly tale = computed(() => {
    const story = this.show.playing();
    return story && this.tell(story);
  });
  protected readonly taleWidth = TALE_WIDTH;

  protected toggle() {
    switch (this.show.state()) {
      case 'still':
        void this.show.wake();
        break;
      case 'awake':
        this.show.sleep();
        break;
      case 'waking':
      // They are on their way
    }
  }

  /** A finger only passes by: on a phone, touching a god still opens his page. */
  protected onPointer({ type, pointerType }: PointerEvent, rank: number) {
    if (pointerType === 'touch') {
      return;
    }
    if (type === 'pointerenter') {
      this.show.choose(rank);
    } else {
      this.show.leave(rank);
    }
  }

  /** Under his pedestal, without leaving the row. */
  private tell({ rank, caption }: PlayedStory): Tale {
    const row = this.row().nativeElement;
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } =
      row.querySelectorAll('li')[rank];
    const middle = offsetLeft + offsetWidth / 2;
    const last = Math.max(0, row.clientWidth - TALE_WIDTH);
    const left = Math.min(Math.max(0, middle - TALE_WIDTH / 2), last);
    return {
      rank,
      caption,
      left,
      top: offsetTop + offsetHeight,
      arrow: middle - left,
    };
  }

  /**
   * The pedestals are put down one after the other: the gods wait for those that the visitor sees. Those
   * below the window only arrive when he scrolls to them: they are put down now, under their gods.
   */
  private async arrival() {
    const pedestals = [...this.row().nativeElement.querySelectorAll('li')];
    const arrivals = pedestals.flatMap((pedestal) =>
      typeof pedestal.getAnimations === 'function'
        ? pedestal.getAnimations()
        : [],
    );
    for (const arrival of arrivals) {
      if (arrival.playState === 'paused') {
        arrival.finish();
      }
    }
    await Promise.allSettled(arrivals.map(({ finished }) => finished));
  }
}
