import { storyblokEditable } from '@storyblok/react';

const Experience = ({ blok, headingClassName }: any) =>
  blok.title ? (
    <h2 {...storyblokEditable(blok)} className={headingClassName}>
      {blok.title}
    </h2>
  ) : null;

export default Experience;
