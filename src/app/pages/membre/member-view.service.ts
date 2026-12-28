import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';
import {
  ArchivePubliqueService,
  EventCard,
  PlayerPage,
} from '../../apis/archive-api';
import { siteDate } from '../../archive/dates';
import { anecdotesOf } from '../../archive/components/anecdote-card/anecdotes';
import { isShownAt } from '../../archive/level';
import { theWorld } from '../../archive/labels';
import { freshRequest } from '../../utils/fresh-request';
import { injectTransferred } from '../../utils/transferred';
import { greatMoments } from '../../archive/great-moments';
import {
  publicProfile,
  SiteProfile,
  SiteProfileService,
} from './site-profile.service';

/** What the numbers of a page need of an event that it does not name. */
export type EventTrace = Pick<
  EventCard,
  'season' | 'level' | 'date' | 'endDate' | 'datePrecision'
>;

/** All the events of a player leave their trace; `timeline` has the ones to read. */
export type MemberPage = Omit<PlayerPage, 'events'> & {
  events: readonly EventTrace[];
};

const MANY_EVENTS = 100;
/** The small stories that such a player keeps: enough for the die to go on for a while. */
const MAX_STORIES = 12;

/** All that is known about a member: his fiche in the archive, and his profile on the site. */
export interface MemberView {
  /** Without a fiche: made from his profile, with empty lists. */
  page: MemberPage;
  /** Without the minor events of a player who has hundreds of them: see loadEvents(). */
  timeline: readonly EventCard[];
  hasFiche: boolean;
  /** As everyone can see it, without a candidature that still waits: see loadProfile(). */
  profile: SiteProfile | null;
  /** The site did not answer: he may have a profile that this page does not show. */
  isProfileDown: boolean;
  /** The archive did not answer: he may have a fiche that this page does not show. */
  isArchiveDown: boolean;
}

@Injectable({ providedIn: 'root' })
export class MemberViewService {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly profiles = inject(SiteProfileService);
  private readonly transferred = injectTransferred();

  /** Fails with a 404 when nobody knows him, and with another error when nobody can tell. */
  load(slug: string): Observable<MemberView> {
    return this.transferred(`member-${slug}`, () =>
      this.archive.getPlayerPage(slug, 'body', false, freshRequest()).pipe(
        catchError((error: HttpErrorResponse) => of(error)),
        switchMap((answer) =>
          answer instanceof HttpErrorResponse
            ? this.loadFromSite(slug, answer)
            : this.addProfile(answer),
        ),
      ),
    );
  }

  /** All the events of a player, with those that his page left out. */
  loadEvents(slug: string): Observable<readonly EventCard[]> {
    return this.archive
      .getPlayerPage(slug, 'body', false, freshRequest())
      .pipe(map(({ events }) => events));
  }

  /** The profile again. A logged member may also read a candidature that still waits. */
  loadProfile(
    { page, profile }: MemberView,
    logged: boolean,
  ): Observable<SiteProfile | null> {
    return this.profiles
      .findOwner(profile ? [profile.name] : namesOf(page), accountsOf(page))
      .pipe(map((found) => (logged || !found ? found : publicProfile(found))));
  }

  /** A profile that does not come, or that is someone else's, only leaves out the candidature. */
  private addProfile(page: PlayerPage): Observable<MemberView> {
    return this.profiles.findOwner(namesOf(page), accountsOf(page)).pipe(
      map((profile) => ({ profile, isProfileDown: false })),
      catchError(() => of({ profile: null, isProfileDown: true })),
      map(({ profile, isProfileDown }) => ({
        page: memberPage(page),
        timeline: mainEvents(page.events),
        hasFiche: true,
        profile: profile && publicProfile(profile),
        isProfileDown,
        isArchiveDown: false,
      })),
    );
  }

  /** The end of the address is then his exact name on the site. */
  private loadFromSite(
    name: string,
    archiveError: HttpErrorResponse,
  ): Observable<MemberView> {
    return this.profiles.find(name).pipe(
      switchMap((profile) =>
        profile
          ? of({
              page: pageOfProfile(profile),
              timeline: [],
              hasFiche: false,
              profile: publicProfile(profile),
              isProfileDown: false,
              isArchiveDown: archiveError.status !== 404,
            })
          : throwError(() => archiveError),
      ),
    );
  }
}

/** The names under which the site may know him, the most likely first. */
function namesOf({
  player,
  mcName,
}: Pick<PlayerPage, 'player' | 'mcName'>): string[] {
  const names = [
    mcName ?? player.name,
    ...player.accounts.map((a) => a.mcName),
  ];
  return names.filter((name) => name !== null);
}

function accountsOf({ player }: Pick<PlayerPage, 'player'>): string[] {
  const accounts = [player.mcUuid, ...player.accounts.map((a) => a.mcUuid)];
  return accounts.filter((mcUuid) => mcUuid !== null);
}

/** The page is sent with its view: what it does not show would only make it heavier. */
function memberPage(page: PlayerPage): MemberPage {
  return {
    ...page,
    player: { ...page.player, stats: [] },
    events: page.events.map(
      ({ season, level, date, endDate, datePrecision }) => ({
        season,
        level,
        date,
        endDate,
        datePrecision,
      }),
    ),
  };
}

/** All of them, unless there are hundreds: then the important ones, and some stories. */
function mainEvents(events: readonly EventCard[]): readonly EventCard[] {
  if (events.length <= MANY_EVENTS) {
    return events;
  }
  const stories = someStories(events);
  return events.filter(
    (event) => isShownAt('detaille', event) || stories.includes(event),
  );
}

/** From the first years to the last ones. */
function someStories(events: readonly EventCard[]): EventCard[] {
  const stories = anecdotesOf(events, greatMoments(events));
  const step = Math.max(1, stories.length / MAX_STORIES);
  return stories.filter(
    (_, index) => Math.floor(index / step) !== Math.floor((index - 1) / step),
  );
}

function pageOfProfile(profile: SiteProfile): MemberPage {
  const summary = candidatureSentence(profile);
  return {
    player: {
      id: profile.name,
      name: profile.name,
      mcUuid: profile.mcUuid,
      role: profile.role,
      accounts: [],
      seasons: [],
      playedSeasons: [],
      stats: [],
      memberships: [],
      presentation: null,
      summary: summary && `${summary}.`,
      links: [],
    },
    mcName: profile.name,
    events: [],
    built: [],
    lived: [],
    creative: [],
    groups: [],
    media: [],
    mediaCount: 0,
    citedBy: [],
    companions: [],
    receivedLinks: [],
    highlights: { eventIds: [], total: 0 },
    placeViews: [],
    refs: [],
  };
}

/** « Candidature acceptée le 25 août 2020, pendant la saison 4 » ; null without any date. */
export function candidatureSentence(
  profile: Pick<SiteProfile, 'proposedAt' | 'acceptedAt' | 'acceptedSeason'>,
): string | null {
  const { proposedAt, acceptedAt, acceptedSeason: season } = profile;
  if (acceptedAt) {
    const date = `Candidature acceptée le ${siteDate(acceptedAt)}`;
    return season ? `${date}, pour ${theWorld(season.id, season.name)}` : date;
  }
  return proposedAt && `Candidature déposée le ${siteDate(proposedAt)}`;
}
