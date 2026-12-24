import { BlokImageType } from './Blok';

export type CardPropsType = {
  image?: BlokImageType;
  /** Shown instead of the title, which then becomes the image's alt text. */
  shortTitle?: string;
  sizes: string;
  title?: string;
  url?: string;
};
