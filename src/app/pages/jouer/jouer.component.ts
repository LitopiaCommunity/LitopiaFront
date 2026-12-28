import { Component, inject } from '@angular/core';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { formatNumber } from '../../archive/french-text';
import { ElytraGame, PLAY_PATH } from '../../elytra/elytra-game.service';
import { PlayButtonComponent } from '../../elytra/play-button/play-button.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { CountUpDirective } from '../../motion/count-up.directive';
import { SeoService, SITE_URL } from '../../utils/seo.service';
import { BeyondCoursesComponent } from './beyond-courses/beyond-courses.component';
import { BirdRanksComponent } from './bird-ranks/bird-ranks.component';
import { CoursePickerComponent } from './course-picker/course-picker.component';
import { COURSE_WORLDS, COURSES } from './courses';
import { FlightControlsComponent } from './flight-controls/flight-controls.component';
import { FlightReelComponent } from './flight-reel/flight-reel.component';
import { GameModesComponent } from './game-modes/game-modes.component';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';

/** In apps/client/src/achievements of the game: its screen « Succès » counts them. */
const ACHIEVEMENT_COUNT = 90;

const DESCRIPTION =
  'Litopia Elytra, le jeu de vol à élytres de Litopia : des parcours chronométrés au-dessus des vrais mondes du serveur, dans le navigateur.';

/** Litopia Elytra, the game: what it looks like, how it is played, and where one flies. */
@Component({
  selector: 'app-jouer',
  imports: [
    BeyondCoursesComponent,
    BirdRanksComponent,
    CountUpDirective,
    CoursePickerComponent,
    FlightControlsComponent,
    FlightReelComponent,
    FooterComponent,
    GameModesComponent,
    KeepExploringComponent,
    LeaderboardComponent,
    PlayButtonComponent,
  ],
  templateUrl: './jouer.component.html',
  styleUrl: './jouer.component.scss',
})
export class JouerComponent {
  protected readonly path = PLAY_PATH;
  protected readonly formatNumber = formatNumber;
  protected readonly figures = [
    { icon: 'gate', count: COURSES.length, label: 'parcours officiels' },
    { icon: 'overworld', count: COURSE_WORLDS.length, label: 'mondes' },
    { icon: 'gold', count: 3, label: 'façons de gagner' },
    { icon: 'trophy', count: ACHIEVEMENT_COUNT, label: 'succès' },
  ];

  constructor() {
    const { home } = inject(ElytraGame);
    inject(SeoService).generateTags({
      title: 'Litopia Elytra, le jeu de vol à élytres – Litopia',
      description: DESCRIPTION,
      image: `${SITE_URL}/assets/elytra/screens/flight.webp`,
      imageAlt: 'Un vol au-dessus de Chômagetopia, dans Litopia Elytra',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        name: 'Litopia Elytra',
        description: DESCRIPTION,
        url: home ?? SITE_URL + PLAY_PATH,
        image: `${SITE_URL}/assets/elytra/screens/flight.webp`,
        gamePlatform: 'Navigateur web',
        inLanguage: 'fr',
        publisher: { '@type': 'Organization', name: 'Litopia', url: SITE_URL },
      },
    });
  }
}
