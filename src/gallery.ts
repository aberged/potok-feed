// Galleries in a story (`PotokIdeWeb.Galleries` in potok-ide). Potok writes
// the strip, a counter on each picture and two buttons into the story's HTML,
// and its CSS, which this frame loads, lays them out and snaps the strip, so a
// swipe works on its own. This moves the strip one picture for a button or an
// arrow key: the same few lines as potok-ide's `assets/js/gallery.js`, as an
// app's frame does not run that file.

type Box = { left: number; width: number };

/** The picture whose middle is nearest the middle of the strip. */
export function nearestIndex(strip: Box, slides: Box[]): number {
  const middle = strip.left + strip.width / 2;
  let best = 0;
  let bestDistance = Infinity;

  slides.forEach((slide, index) => {
    const distance = Math.abs(slide.left + slide.width / 2 - middle);

    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });

  return best;
}

/** One picture on, or back; past the last one the first comes again. */
export const nextIndex = (current: number, direction: number, count: number) =>
  (current + direction + count) % count;

/** Where the strip scrolls to have `target` in its middle. */
export const scrollLeftFor = (scrollLeft: number, strip: Box, target: Box) =>
  scrollLeft + (target.left - strip.left) - (strip.width - target.width) / 2;

export function stepGallery(strip: HTMLElement, direction: number) {
  const slides = Array.from(strip.children) as HTMLElement[];
  if (slides.length < 2) return;

  const stripBox = strip.getBoundingClientRect();
  const boxes = slides.map((slide) => slide.getBoundingClientRect());
  const target = boxes[nextIndex(nearestIndex(stripBox, boxes), direction, slides.length)];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  strip.scrollTo({ left: scrollLeftFor(strip.scrollLeft, stripBox, target), behavior: still ? 'auto' : 'smooth' });
}

/** The strip of the first gallery in `card`, if any. */
export const galleryIn = (card: Element | undefined) =>
  card?.querySelector<HTMLElement>('[data-potok-gallery] [data-gallery-strip]') ?? null;

/** Marks the page as able to move a gallery, which shows Potok's buttons, and answers them. */
export function installGalleries(root: Document = document) {
  root.documentElement.setAttribute('data-potok-galleries', '');

  root.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest?.<HTMLElement>('[data-gallery-step]');
    const strip = button?.closest('[data-potok-gallery]')?.querySelector<HTMLElement>('[data-gallery-strip]');
    if (!button || !strip) return;

    event.preventDefault();
    stepGallery(strip, Number(button.dataset.galleryStep) || 1);
  });
}
