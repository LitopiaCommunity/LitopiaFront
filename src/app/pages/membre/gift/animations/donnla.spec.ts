import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { BITE, CALLS, CAUGHT, LEAVING, NODS, STORY } from './donnla';
import { CARD, HEAD } from './donnla-props';

describe('Le prophète de Donnla', () => {
  itHoldsItsKeyPoses(STORY, [
    'shows-the-card',
    'other-side',
    'nobody',
    'opens-his-jaws',
    'freezes',
    'looks-back',
    'changes',
    'is-seen',
    'innocent',
    'does-it-work',
  ]);

  const { frames, props, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const lasting = (name: string) => beatOf(name).end - beatOf(name).start;
  const placeOf = (model: typeof HEAD) =>
    props!.find((prop) => prop.model === model)!.placeAt;

  it('va vite quand il bouge : les appels, les mâchoires et le sursaut', () => {
    expect(lasting('first-call')).toBeLessThan(0.35);
    expect(lasting('clack')).toBeLessThan(0.15);
    expect(beatOf('freezes').holdsFrom - beatOf('freezes').start).toBeLessThan(
      0.25,
    );
    expect(lasting('snaps')).toBeLessThan(0.25);
    expect(lasting('stands-straight')).toBeLessThan(0.15);
  });

  it('laisse un silence avant le claquement, et avant de se cacher', () => {
    for (const name of ['opens-his-jaws', 'is-seen']) {
      const { holdsFrom, end } = beatOf(name);
      expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
      expect(end - holdsFrom).toBeLessThanOrEqual(0.55);
    }
  });

  it('prend le temps de chercher qui répond', () => {
    const searching = beatOf('nobody').end - beatOf('looks-for-them').start;
    expect(searching).toBeGreaterThan(1.2);
    expect(searching).toBeLessThan(2.3);
    // His eyes go one way, then the other: his head does not undo what his body does
    const facing = (seconds: number) => {
      const { turn, head } = poseAt(frames, seconds);
      return turn + head[1];
    };
    expect(facing(CALLS[0] + 0.28) - facing(CALLS[0] + 0.32)).toBeGreaterThan(
      1,
    );
    expect(facing(CALLS[1] + 0.27) - facing(CALLS[1] + 0.23)).toBeGreaterThan(
      0.4,
    );
  });

  it('ne sursaute qu’après le claquement', () => {
    expect(poseAt(frames, BITE).y).toBeCloseTo(0);
    expect(poseAt(frames, BITE + 0.07).y).toBeGreaterThan(3);
  });

  it('laisse retomber son bras quand personne ne vient', () => {
    const arm = (name: string) =>
      poseAt(frames, beatOf(name).until).rightArm[0];
    expect(arm('nobody')).toBeLessThan(-2.5);
    expect(arm('lets-his-arm-fall')).toBeGreaterThan(-0.5);
  });

  it('se retourne vers le prophète, et pas vers le visiteur', () => {
    const { turn, head } = poseAt(frames, beatOf('looks-back').until);
    expect(turn + head[1]).toBeLessThan(-1.1);
  });

  it('descend de sa chaire en sautant : il ne glisse pas', () => {
    for (let seconds = LEAVING; seconds < drawnSeconds; seconds += 0.01) {
      const { x, y } = poseAt(frames, seconds);
      if (x > 1 && x < 10.5) {
        expect(y).toBeGreaterThan(0.2);
      }
    }
  });

  it('change de pied en l’air, entre deux saluts', () => {
    for (const at of NODS) {
      expect(poseAt(frames, at - 0.13).y).toBeGreaterThan(1);
      expect(poseAt(frames, at).y).toBeCloseTo(0);
    }
  });

  it('ne laisse jamais la carte suspendue en l’air pendant une tenue', () => {
    const cardAt = placeOf(CARD);
    for (const name of ['changes', 'greets', 'snaps', 'is-seen']) {
      expect(cardAt(beatOf(name).until)?.size ?? 0).toBeCloseTo(0);
    }
    expect(cardAt(CAUGHT)?.size).toBeGreaterThan(0.9);
  });

  it('laisse respirer le prophète pendant les tenues, sauf quand il est vu', () => {
    const moved = (name: string) => {
      const { until } = beatOf(name);
      const [first, later] = [4, 4.4].map(
        (onScreen) => placeOf(HEAD)(until, onScreen)!.y,
      );
      return Math.abs(first - later);
    };
    expect(moved('looks-back')).toBeGreaterThan(0.2);
    expect(moved('is-seen')).toBeCloseTo(0);
  });
});
