export type LogoType = {
  /** Shape of the visible drawing, for files with a lot of empty space around it. */
  boxClassName?: string;
  imageClassName?: string;
};

// Corrections for logo files that don't look right as they are, found by part of the file name
const LOGOS: [string, LogoType][] = [
  // White, made for a dark background
  ['next_js_logo', { imageClassName: 'object-contain brightness-0' }],
  // Square files with a wide logo across the middle
  ['jquery', { imageClassName: 'object-cover' }],
  ['tailwindcss', { imageClassName: 'object-cover' }],
  ['wordpress', { imageClassName: 'object-cover' }],
  ['sass-', { boxClassName: 'aspect-[256/192]', imageClassName: 'object-cover' }],
  ['nodejs', { boxClassName: 'aspect-[512/314]', imageClassName: 'object-cover' }],
  // Square files with an even margin
  ['reactjs', { imageClassName: 'object-contain scale-[1.28]' }],
  ['html-5', { imageClassName: 'object-contain scale-[1.14]' }],
  ['css-3', { imageClassName: 'object-contain scale-[1.14]' }]
];

const getLogo = (filename: string): LogoType => {
  const name = filename.split('/').pop()?.toLowerCase() ?? '';

  return LOGOS.find(([part]) => name.includes(part))?.[1] ?? { imageClassName: 'object-contain' };
};

export default getLogo;
