import { describe, expect, it } from 'vitest';
import { nearestIndex, nextIndex, scrollLeftFor } from './gallery';

describe('a gallery in a story', () => {
  const strip = { left: 0, width: 300 };

  it('knows the picture in the middle of the strip', () => {
    const slides = [
      { left: -290, width: 280 },
      { left: 10, width: 280 },
      { left: 310, width: 280 },
    ];

    expect(nearestIndex(strip, slides)).toBe(1);
  });

  it('goes round past either end', () => {
    expect(nextIndex(2, 1, 3)).toBe(0);
    expect(nextIndex(0, -1, 3)).toBe(2);
    expect(nextIndex(1, 1, 3)).toBe(2);
  });

  it('puts the next picture in the middle', () => {
    // A card of 252 among 300, 270 to the right of the strip's start, already scrolled 100.
    expect(scrollLeftFor(100, strip, { left: 270, width: 252 })).toBe(100 + 270 - 24);
  });
});
