/** A place between two blocks of content where an ad may go. `y` is its distance from the top of the content. */
export type Gap = { y: number };
/** An ad that already has a fixed place in the page (the large Tel-Aqua panel on Home). */
export type FixedAd = { top: number; bottom: number };

type Options = { height: number; firstScreen: number; fixed?: FixedAd[]; total?: number };

/**
 * Picks where the ads go on phones and tablets: spread evenly down the page, never in the first
 * screen, never at the very end, and always with content between two ads. Returns indexes into
 * `gaps`. A page too short for all of them gets fewer ads rather than ads next to each other.
 */
export function chooseAdGaps(gaps: Gap[], { height, firstScreen, fixed = [], total = 3 }: Options): number[] {
  const spacings = [
    { between: 600, first: firstScreen },
    { between: 380, first: firstScreen },
    { between: 260, first: Math.min(firstScreen, 300) },
  ];
  for (let count = total - fixed.length; count > 0; count--) {
    for (const { between, first } of spacings) {
      const usable = gaps
        .map((gap, index) => ({ y: gap.y, index }))
        .filter(({ y }) => y >= first && height - y >= 140 && fixed.every((ad) => y <= ad.top - between || y >= ad.bottom + between));
      // Long articles have many gaps; a sample is enough to spread the ads.
      const step = Math.max(1, Math.ceil(usable.length / 50));
      const options = usable.filter((_, i) => i % step === 0);
      let best: { score: number; picked: number[] } | null = null;
      const search = (from: number, last: number, picked: number[], score: number) => {
        if (best && score >= best.score) return;
        if (picked.length === count) {
          best = { score, picked };
          return;
        }
        const target = (height * (picked.length + 1)) / (total + 1);
        for (let i = from; i < options.length; i++) {
          const { y, index } = options[i];
          if (y - last >= between) search(i + 1, y, [...picked, index], score + (y - target) ** 2);
        }
      };
      search(0, -Infinity, [], 0);
      if (best) return (best as { picked: number[] }).picked;
    }
  }
  return [];
}
