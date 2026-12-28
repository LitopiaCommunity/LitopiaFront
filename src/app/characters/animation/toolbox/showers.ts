import {
  type Burst,
  isFalling,
  type ParticleKind,
  type ParticleKindName,
} from '../particles';

/** What falls comes from above his head; what rises, from around his feet. */
const ABOVE = 42;
const BELOW = 6;

/** Everywhere around him, for a while: most of them behind, so that he stays in sight. */
export function shower(
  kind: ParticleKindName | ParticleKind,
  { from, to, count }: { from: number; to: number; count: number },
): Burst[] {
  const height = isFalling(kind) ? ABOVE : BELOW;
  const front = Math.round(count / 4);
  return [
    {
      at: from,
      until: to,
      kind,
      count: count - front,
      from: [0, height, -6],
      width: 48,
    },
    {
      at: from,
      until: to,
      kind,
      count: front,
      from: [0, height, 6],
      width: 48,
    },
  ];
}
