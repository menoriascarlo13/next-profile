type StoryblokImageOptions = {
  quality?: number;
  src: string;
  width: number;
};

const RESIZABLE_IMAGE = /^https:\/\/a(-[a-z]+)?\.storyblok\.com\/.+\.(avif|jpe?g|png|webp)$/i;

// SVGs, GIFs and local files are served as they are
export const isResizableImage = (src: string): boolean => RESIZABLE_IMAGE.test(src);

// Storyblok image service: https://www.storyblok.com/docs/api/image-service
const getStoryblokImageUrl = ({ quality = 75, src, width }: StoryblokImageOptions): string => {
  if (!isResizableImage(src)) return src;

  // Storyblok puts the original size in the URL (/1600x1190/); never upscale past it
  const originalWidth = Number(src.match(/\/(\d+)x\d+\//)?.[1]) || width;

  return `${src}/m/${Math.min(width, originalWidth)}x0/filters:quality(${quality})`;
};

export default getStoryblokImageUrl;
