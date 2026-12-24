import { SbBlokData, storyblokEditable } from '@storyblok/react';

type EditableBlokType = {
  _editable?: string;
  _uid: string;
  component: string;
};

/**
 * The attributes that make a block clickable in the Storyblok editor. Use this instead of `storyblokEditable`, whose
 * type accepts only blocks with any field, and so none of the generated ones.
 */
const getEditable = (blok: EditableBlokType) => storyblokEditable(blok as SbBlokData);

export default getEditable;
