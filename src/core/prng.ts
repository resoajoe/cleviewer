/** Deterministic seeded PRNG (mulberry32). Stable across runs and platforms. */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInt(random: () => number, min: number, maxInclusive: number): number {
  return min + Math.floor(random() * (maxInclusive - min + 1));
}

export function pick<T>(random: () => number, values: readonly T[]): T {
  if (values.length === 0) throw new Error("pick from empty array");
  const index = Math.min(values.length - 1, Math.floor(random() * values.length));
  return values[index] as T;
}
