import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { atlasPath, fichePath, worldPath } from '../../../archive/fiche-path';
import { counted, formatNumber, typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { ElytraGame } from '../../../elytra/elytra-game.service';
import {
  Course,
  COURSE_WORLDS,
  coursePicture,
  CourseWorld,
  DIMENSION_NAMES,
  formatTime,
  gatesOf,
  routePath,
} from '../courses';

/** The one with the most courses. */
const FIRST_WORLD = 's4';
/** How many times faster than the gold medal the small flight on the route is. */
const FLIGHT_SPEED = 4;

const MEDALS = [
  { icon: 'gold', name: 'Or' },
  { icon: 'silver', name: 'Argent' },
  { icon: 'bronze', name: 'Bronze' },
];

/**
 * The worlds where one flies, and their courses: the picture that the game paints of each one, its route
 * seen from above, what to beat, and the places of the archive on the way. « ?monde=s4 » opens a world.
 */
@Component({
  selector: 'app-course-picker',
  imports: [RouterLink],
  templateUrl: './course-picker.component.html',
  styleUrl: './course-picker.component.scss',
})
export class CoursePickerComponent {
  private readonly game = inject(ElytraGame);
  private readonly injector = inject(Injector);
  private readonly worldList =
    viewChild.required<ElementRef<HTMLElement>>('worldList');

  protected readonly worlds = COURSE_WORLDS;
  protected readonly medals = MEDALS;

  private readonly worldId = signal(FIRST_WORLD);
  readonly world = computed(() =>
    COURSE_WORLDS.find(({ id }) => id === this.worldId())!,
  );
  private readonly courseId = signal<string | null>(null);
  /** The first one of the world, until another one is chosen. */
  readonly course = computed(() => {
    const { courses } = this.world();
    return courses.find(({ id }) => id === this.courseId()) ?? courses[0];
  });

  protected readonly sheet = computed(() => this.sheetOf(this.course()));
  protected readonly storyPath = computed(() => {
    const { id } = this.world();
    return id.startsWith('crea-') ? worldPath(id) : fichePath('season', id);
  });
  protected readonly mapPath = computed(() => atlasPath(this.world().id));

  protected readonly counted = counted;
  protected readonly typeset = typeset;
  protected readonly coursePicture = coursePicture;

  constructor() {
    const { queryParamMap } = inject(ActivatedRoute);
    const destroyRef = inject(DestroyRef);
    // The server draws one page for every address: the world of this one is only read here
    afterNextRender(() =>
      queryParamMap
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe((params) =>
          this.openWorld(params.get('monde') ?? FIRST_WORLD),
        ),
    );
  }

  protected openWorld(id: string | null) {
    if (this.worlds.some((world) => world.id === id)) {
      this.worldId.set(id!);
      this.courseId.set(null);
      afterNextRender(() => this.showChosenWorld(), {
        injector: this.injector,
      });
    }
  }

  /** On a phone, the worlds are on one line: the chosen one comes to its middle. */
  private showChosenWorld() {
    const list = this.worldList().nativeElement;
    const chosen = list.children[this.worlds.indexOf(this.world())];
    const middle = (element: Element) => {
      const { left, width } = element.getBoundingClientRect();
      return left + width / 2;
    };
    list.scrollLeft += middle(chosen) - middle(list);
  }

  protected openCourse(id: string) {
    this.courseId.set(id);
  }

  protected colorOf({ id }: CourseWorld): string {
    return SEASON_COLORS[id as keyof typeof SEASON_COLORS];
  }

  private sheetOf(course: Course) {
    const { time, rockets, balance } = course.medals;
    const path = routePath(course.route);
    return {
      ...course,
      dimensionName: DIMENSION_NAMES[course.dimension],
      facts: [
        { icon: 'gate', text: counted(course.gates, 'porte') },
        { icon: 'distance', text: `${formatNumber(course.length)} m` },
        { icon: 'rocket', text: counted(course.rockets, 'fusée') },
      ],
      records: [
        { icon: 'clock', name: 'Montre', goals: time.map(formatTime) },
        { icon: 'rocket', name: 'Fusées', goals: rockets.map(String) },
        { icon: 'balance', name: 'Équilibre', goals: balance.map(formatTime) },
      ],
      gatePoints: gatesOf(course.route).slice(1),
      path,
      flightPath: `path("${path}")`,
      flightTime: `${(time[0] / 1000 / FLIGHT_SPEED).toFixed(1)}s`,
      steps: course.places.map(({ slug, name }) => ({
        name,
        path: fichePath('place', slug),
      })),
      address: this.game.course(course.id),
    };
  }
}
