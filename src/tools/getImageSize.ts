type ImageSizeType = { height: number; width: number };

/** The size that Storyblok puts in the address of an image (`/1600x1190/`). Null without one, as for most SVG files. */
const getImageSize = (src?: string | null): ImageSizeType | null => {
  const [, width, height] = (src?.match(/\/(\d+)x(\d+)\//) ?? []).map(Number);

  return width && height ? { height, width } : null;
};

export default getImageSize;
