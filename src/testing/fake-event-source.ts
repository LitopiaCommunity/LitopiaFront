/** Stands in for the browser's EventSource: the test plays the part of the server. */
export class FakeEventSource extends EventTarget {
  static opened: FakeEventSource[] = [];
  closed = false;

  constructor(readonly url: string) {
    super();
    FakeEventSource.opened.push(this);
  }

  /** Puts it in place of the real one; vi.unstubAllGlobals() takes it away. */
  static install() {
    FakeEventSource.opened = [];
    vi.stubGlobal('EventSource', FakeEventSource);
  }

  static get last(): FakeEventSource {
    return FakeEventSource.opened[FakeEventSource.opened.length - 1];
  }

  static get stillOpen(): FakeEventSource[] {
    return FakeEventSource.opened.filter((source) => !source.closed);
  }

  send(name: string, data: unknown) {
    this.sendRaw(name, JSON.stringify(data));
  }

  sendRaw(name: string, data: string) {
    this.dispatchEvent(new MessageEvent(name, { data }));
  }

  fail() {
    this.dispatchEvent(new Event('error'));
  }

  close() {
    this.closed = true;
  }
}
