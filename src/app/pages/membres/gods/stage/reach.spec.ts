import { BoxGeometry, Group, Mesh } from 'three';
import { reachOf, slideInto } from './reach';

describe('reachOf', () => {
  it('retient le plus loin de chaque côté, sans ce qui est caché', () => {
    const root = new Group();
    root.position.x = 40;
    root.scale.setScalar(2);
    const moving = new Mesh(new BoxGeometry(2, 2, 2));
    const hidden = new Mesh(new BoxGeometry(100, 2, 2));
    hidden.visible = false;
    root.add(moving, hidden);
    const reach = reachOf(root, 1, (moment) => {
      moving.position.x = moment < 0.5 ? -9 : 4;
    });
    expect(reach.left).toBeCloseTo(10);
    expect(reach.right).toBeCloseTo(5);
  });
});

describe('slideInto', () => {
  const reach = { left: 20, right: 10 };

  it('ne déplace pas celui qui a la place', () => {
    expect(slideInto(100, 50, reach)).toBe(0);
  });

  it('éloigne du bord, juste assez', () => {
    expect(slideInto(100, 15, reach)).toBe(5);
    expect(slideInto(100, 96, reach)).toBe(-6);
  });
});
