/** One stay of the characters in 3D, until they go back to their pictures: what it starts, it stops. */
export class Life {
  private readonly endings: (() => void)[] = [];
  private hasEnded = false;

  get isOver(): boolean {
    return this.hasEnded;
  }

  onEnd(ending: () => void) {
    this.endings.push(ending);
  }

  listen<Type extends string, Heard extends Event>(
    target: {
      addEventListener: (type: Type, listener: (event: Heard) => void) => void;
      removeEventListener: (
        type: Type,
        listener: (event: Heard) => void,
      ) => void;
    },
    type: Type,
    listener: (event: Heard) => void,
  ) {
    target.addEventListener(type, listener);
    this.onEnd(() => target.removeEventListener(type, listener));
  }

  end() {
    this.hasEnded = true;
    for (const ending of this.endings.splice(0)) {
      ending();
    }
  }
}
