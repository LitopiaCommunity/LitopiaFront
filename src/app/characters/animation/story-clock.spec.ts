import { StoryClock } from './story-clock';

describe('L’horloge d’une histoire', () => {
  const clock = new StoryClock(4, {
    beats: [
      { name: 'run', until: 1, lasts: 2 },
      { name: 'fall', until: 2, hold: 0.5 },
      { name: 'pose', until: 3, lasts: 0.5, hold: 1 },
    ],
  });

  it('suit le dessin quand rien n’est calé', () => {
    const plain = new StoryClock(4);
    expect(plain.seconds).toBe(4);
    expect(plain.at(1.3).drawn).toBeCloseTo(1.3);
    expect(plain.screenAt(1.3)).toBeCloseTo(1.3);
    expect(plain.beats.map(({ name }) => name)).toEqual([null]);
  });

  it('étire chaque temps fort, le tient, puis finit à la vitesse du dessin', () => {
    expect(clock.seconds).toBeCloseTo(2 + 1.5 + 1.5 + 1);
    const drawn = [0, 1, 2, 2.5, 3, 3.4, 3.75, 4, 4.9, 5.5, 6].map(
      (seconds) => clock.at(seconds).drawn,
    );
    [0, 0.5, 1, 1.5, 2, 2, 2.5, 3, 3, 3.5, 4].forEach((expected, rank) => {
      expect(drawn[rank]).toBeCloseTo(expected);
    });
  });

  it('nomme le temps fort en cours', () => {
    expect(
      [0, 2, 3.2, 3.6, 5.5].map((seconds) => clock.at(seconds).beat.name),
    ).toEqual(['run', 'fall', 'fall', 'pose', null]);
  });

  it('ne recule jamais, et ne saute rien', () => {
    let last = 0;
    for (let seconds = 0; seconds < 7; seconds += 1 / 240) {
      const { drawn } = clock.at(seconds);
      expect(drawn).toBeGreaterThanOrEqual(last);
      expect(drawn - last).toBeLessThan(0.01);
      last = drawn;
    }
  });

  it('fait partir une particule à l’arrivée sur la pose, avant la tenue', () => {
    expect(clock.screenAt(2)).toBeCloseTo(3);
    expect(clock.screenAt(3)).toBeCloseTo(4);
    for (const drawn of [0, 0.4, 1, 1.7, 2.2, 3.5, 4]) {
      expect(clock.at(clock.screenAt(drawn)).drawn).toBeCloseTo(drawn);
    }
  });

  it('ne le fait respirer que pendant une tenue, sans à-coup', () => {
    const stillness = [2.9, 3, 3.25, 3.49, 3.6].map(
      (seconds) => clock.at(seconds).stillness,
    );
    expect(stillness[0]).toBe(0);
    expect(stillness[1]).toBeCloseTo(0);
    expect(stillness[2]).toBeCloseTo(1);
    expect(stillness[3]).toBeLessThan(0.1);
    expect(stillness[4]).toBe(0);
  });

  it('étire aussi les tenues avec le tempo', () => {
    const slow = new StoryClock(2, {
      beats: [{ name: 'pose', until: 1, hold: 1 }],
      tempo: 1.5,
    });
    expect(slow.seconds).toBeCloseTo(4.5);
    expect(slow.screenAt(1.5)).toBeCloseTo(3.75);
  });
});
