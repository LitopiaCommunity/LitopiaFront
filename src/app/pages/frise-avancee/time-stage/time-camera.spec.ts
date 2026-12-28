import { Frame, shownPeriod } from '../time-view';
import { TimeCamera } from './time-camera';

const WHOLE = { from: 0, to: 1000 };
const FRAME: Frame = { width: 1000, left: 0, right: 0 };

describe('TimeCamera', () => {
  let frames: FrameRequestCallback[];
  let now: number;
  let isMoving: boolean;
  let camera: TimeCamera;

  const play = (count: number) => {
    for (let turn = 0; turn < count; turn++) {
      now += 16;
      frames.splice(0).forEach((draw) => draw(now));
    }
  };
  const shown = () => shownPeriod(camera.view(), FRAME);

  beforeEach(() => {
    frames = [];
    now = 0;
    isMoving = true;
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
      frames.push(draw),
    );
    camera = new TimeCamera(
      () => WHOLE,
      () => isMoving,
      () => 400,
    );
    camera.resize(FRAME);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('commence par toute l’histoire', () => {
    expect(shown()).toEqual(WHOLE);
    expect(camera.isWhole()).toBe(true);
  });

  it('continue quand on le lance, et s’arrête sous la main', () => {
    camera.jump({ from: 400, scale: 5 });
    camera.throw(1);
    play(4);
    const { from } = camera.view();
    expect(from).toBeLessThan(400);
    camera.throw(0);
    play(4);
    expect(camera.view().from).toBe(from);
    expect(camera.rest()).toEqual(camera.view());
  });

  it('arrête aussi un vol en route', () => {
    camera.show({ from: 100, to: 200 });
    play(5);
    camera.throw(0);
    const stopped = camera.view();
    play(50);
    expect(camera.view()).toEqual(stopped);
  });

  it('arrive où on l’envoie, même si la fenêtre change en route', () => {
    camera.show({ from: 100, to: 200 });
    play(5);
    camera.resize({ ...FRAME, right: 400 });
    play(60);
    const { from, to } = shownPeriod(camera.view(), { ...FRAME, right: 400 });
    expect([Math.round(from), Math.round(to)]).toEqual([100, 200]);
  });

  it('ne va jamais plus loin que les bouts de l’histoire', () => {
    camera.jump({ from: 950, scale: 5 });
    expect(shown().to).toBe(1000);
    camera.drag(9999);
    expect(shown().from).toBe(0);
  });

  it('va tout droit au but sans animation', () => {
    isMoving = false;
    camera.show({ from: 100, to: 200 });
    expect(shown()).toEqual({ from: 100, to: 200 });
    expect(frames).toEqual([]);
  });

  it('dit quand la molette ne peut plus rien', () => {
    expect(camera.wheel(0.5, 500)).toBe(false);
    expect(camera.wheel(2, 500)).toBe(true);
  });
});
