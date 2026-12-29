import { assetPath } from '../utils/assetPath';

/** A picture that is ready to be handed to the graphics card. Its first row is the top one. */
export type Painting = ImageBitmap | HTMLImageElement;

export const SKY = window.innerWidth < 700 ? 'sky-small' : 'sky';

/** Safari, and with it every browser on an iPhone, has had trouble with bitmaps in WebGL. It gets plain images. */
const bitmaps = /(chrome|firefox)\//i.test(navigator.userAgent);

/** Loads a picture, and decodes it in the background where that is possible, so that the page does not have to wait for it. */
async function load(name: string, cache?: RequestCache): Promise<Painting> {
  const url = assetPath(`world/${name}.webp`);
  if (bitmaps) return createImageBitmap(await (await fetch(url, { cache })).blob());
  const image = new Image();
  image.src = url;
  await new Promise((done, failed) => Object.assign(image, { onload: done, onerror: failed }));
  return image;
}

/**
 * The storm, and the parts of it that lightning lights up. They start to load before the page is drawn.
 * The page shows the storm by itself too, so a fresh copy of it is already on its way.
 */
export const paintings = Promise.all([load(SKY, 'force-cache'), load('light')]);
// A failure shows up where the city waits for them.
paintings.catch(() => undefined);
