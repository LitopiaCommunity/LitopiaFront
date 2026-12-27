import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { defer, of, throwError } from 'rxjs';
import { RecentViews } from './recent-views.service';

describe('les dernières fiches lues', () => {
  it('ne se redemandent pas', () => {
    const recent = TestBed.inject(RecentViews);
    const load = vi.fn(() => of('Saison 4'));
    const names: string[] = [];
    recent.get('season/s4', load).subscribe((name) => names.push(name));
    recent.get('season/s4', load).subscribe((name) => names.push(name));
    expect(names).toEqual(['Saison 4', 'Saison 4']);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('s’oublient quand il y en a trop, ou après un moment', () => {
    const recent = TestBed.inject(RecentViews);
    const load = vi.fn(() => of(''));
    for (let i = 0; i < 9; i++) {
      recent.get(`event/${i}`, load);
    }
    recent.get('event/8', load);
    expect(load).toHaveBeenCalledTimes(9);
    recent.get('event/0', load);
    expect(load).toHaveBeenCalledTimes(10);

    vi.useFakeTimers({ now: Date.now() + 3_600_000 });
    try {
      recent.get('event/8', load);
    } finally {
      vi.useRealTimers();
    }
    expect(load).toHaveBeenCalledTimes(11);
  });

  it('se redemandent après une panne', () => {
    const recent = TestBed.inject(RecentViews);
    let isDown = true;
    const load = () =>
      defer(() => (isDown ? throwError(() => new Error()) : of('S4')));
    const error = vi.fn();
    const view$ = () => recent.get('season/s4', load);
    view$().subscribe({ error });
    expect(error).toHaveBeenCalled();
    isDown = false;
    const next = vi.fn();
    view$().subscribe(next);
    expect(next).toHaveBeenCalledWith('S4');
  });

  it('ne se gardent pas sur le serveur', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const load = vi.fn(() => of(''));
    const recent = TestBed.inject(RecentViews);
    recent.get('season/s4', load);
    recent.get('season/s4', load);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
