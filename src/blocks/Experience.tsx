import { storyblokEditable } from '@storyblok/react';

const Experience = ({ blok, headingClassName, id }: any) =>
  blok.title ? (
    <h2 {...storyblokEditable(blok)} className={headingClassName} id={id}>
      {blok.title}
    </h2>
  ) : null;

export default Experience;
