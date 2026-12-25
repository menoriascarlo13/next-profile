import { storyblokEditable } from '@storyblok/react';

type EditableBlokType = {
  _editable?: string;
  _uid: string;
  component: string;
};

/** The attributes that make a block clickable in the Storyblok editor, also for blocks inside other blocks. */
const getEditable = (blok: EditableBlokType) => storyblokEditable(blok);

export default getEditable;
