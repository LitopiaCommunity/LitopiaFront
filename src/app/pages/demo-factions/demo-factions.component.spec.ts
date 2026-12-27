import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { FACTIONS, GROUPS, LISTS } from '../../../testing/archive/views';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

it('la démonstration montre les trois vues, sans être indexée', async () => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
  const harness = await RouterTestingHarness.create('/demonstration/factions');
  const http = TestBed.inject(HttpTestingController);
  const answer = (file: string, view: object) =>
    http.expectOne(({ url }) => url.endsWith(file)).flush(view);
  answer('factions.json', FACTIONS);
  answer('worlds.json', LISTS.worlds);
  answer('groups/likorp.json', GROUPS.rich);
  harness.detectChanges();

  const titles = [...harness.routeNativeElement!.querySelectorAll('h2')].map(
    (title) => title.textContent,
  );
  expect(titles).toEqual([
    'Les groupes au fil des saisons',
    'Qui était où',
    'Jeux d’alliances',
    'Tout le réseau',
  ]);
  expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe('noindex');
});
