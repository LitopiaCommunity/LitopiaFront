import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { Observable, of, Subscriber } from 'rxjs';
import { RuntimeConfigService } from '../runtime-config.service';

/** What a live stream has given so far. */
export interface LiveState<T> {
  status: 'connecting' | 'live' | 'interrupted';
  /** The last value received, kept while the stream is cut. */
  value?: T;
  /** No value for too long since the stream was cut: the last one says nothing about now. */
  outdated: boolean;
}

const FIRST_RETRY_MS = 2_000;
const LONGEST_RETRY_MS = 60_000;
/** The API sends a ping every 20 s: after three missed ones, the connection is dead. */
const LONGEST_SILENCE_MS = 65_000;
/** A shorter cut goes unnoticed: the last value stays current. */
const LONGEST_CUT_MS = 60_000;

/** Follows the live streams (server-sent events) of the API, in the browser only. */
@Injectable({ providedIn: 'root' })
export class LiveStreamService {
  private readonly document = inject(DOCUMENT);
  private readonly runtimeConfig = inject(RuntimeConfigService);
  private readonly zone = inject(NgZone);
  private readonly canStream =
    isPlatformBrowser(inject(PLATFORM_ID)) &&
    typeof EventSource !== 'undefined';

  /**
   * The stream is open while someone subscribes and the tab is visible. On the server, the
   * answer is "connecting" and nothing is opened.
   */
  watch<T>(path: string, eventName: string): Observable<LiveState<T>> {
    if (!this.canStream) {
      return of({ status: 'connecting', outdated: false });
    }
    return new Observable<LiveState<T>>((subscriber) => {
      const connection = new LiveConnection<T>(
        this.runtimeConfig.apiBasePath + path,
        eventName,
        this.document,
        subscriber,
      );
      // Outside Angular: these timers would otherwise keep the application from being stable
      this.zone.runOutsideAngular(() => connection.start());
      return () => connection.stop();
    });
  }
}

/** One stream: closed while the tab is hidden, opened again after a failure. */
class LiveConnection<T> {
  private source?: EventSource;
  private retryTimer?: ReturnType<typeof setTimeout>;
  private silenceTimer?: ReturnType<typeof setTimeout>;
  private cutTimer?: ReturnType<typeof setTimeout>;
  private failures = 0;
  private state: LiveState<T> = { status: 'connecting', outdated: false };

  constructor(
    private readonly url: string,
    private readonly eventName: string,
    private readonly document: Document,
    private readonly subscriber: Subscriber<LiveState<T>>,
  ) {}

  start() {
    this.document.addEventListener('visibilitychange', this.onVisibility);
    this.publish({ status: 'connecting' });
    this.watchCut();
    if (!this.document.hidden) {
      this.open();
    }
  }

  stop() {
    this.document.removeEventListener('visibilitychange', this.onVisibility);
    clearTimeout(this.cutTimer);
    this.close();
  }

  private readonly onVisibility = () => {
    this.close();
    if (this.document.hidden) {
      this.publish({ status: 'connecting' });
      this.watchCut();
      return;
    }
    this.failures = 0;
    this.open();
  };

  private open() {
    const source = new EventSource(this.url);
    source.addEventListener(this.eventName, (event) =>
      this.onValue((event as MessageEvent<string>).data),
    );
    source.addEventListener('ping', () => this.onAlive());
    // EventSource gives up after an HTTP error: every retry is ours, one rule for all failures
    source.addEventListener('error', () => this.onFailure());
    this.source = source;
    this.watchSilence();
  }

  private close() {
    clearTimeout(this.retryTimer);
    clearTimeout(this.silenceTimer);
    this.source?.close();
    this.source = undefined;
  }

  private onValue(data: string) {
    let value: T;
    try {
      value = JSON.parse(data) as T;
    } catch {
      this.onFailure(); // Only a new connection is sure to give the full state again
      return;
    }
    this.onAlive();
    clearTimeout(this.cutTimer);
    this.cutTimer = undefined;
    this.publish({ status: 'live', value, outdated: false });
  }

  private onAlive() {
    this.failures = 0;
    this.watchSilence();
  }

  private onFailure() {
    this.close();
    this.publish({ status: 'interrupted' });
    this.watchCut();
    this.retryTimer = setTimeout(() => this.open(), this.nextDelay());
    this.failures++;
  }

  private watchSilence() {
    clearTimeout(this.silenceTimer);
    this.silenceTimer = setTimeout(() => this.onFailure(), LONGEST_SILENCE_MS);
  }

  /** Counts from the start of the cut: the failed retries do not start it again. */
  private watchCut() {
    this.cutTimer ??= setTimeout(
      () => this.publish({ outdated: true }),
      LONGEST_CUT_MS,
    );
  }

  /** Twice as long after each failure, spread out so that visitors do not all come back at once. */
  private nextDelay(): number {
    const delay = Math.min(FIRST_RETRY_MS * 2 ** this.failures, LONGEST_RETRY_MS);
    return delay * (0.75 + Math.random() / 2);
  }

  private publish(changes: Partial<LiveState<T>>) {
    this.state = { ...this.state, ...changes };
    this.subscriber.next(this.state);
  }
}
