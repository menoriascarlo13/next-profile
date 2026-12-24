type WordType = {
  /** 0 or 1. The words of the second line start later. */
  line: number;
  text: string;
};

/**
 * The words of a title, each with the line it is most likely on. Only the browser knows where a line ends, but the
 * title is balanced over its lines, so a title of two lines breaks where the longest half is shortest.
 */
const getTitleWords = (title: string): WordType[] => {
  // Not \s, which would also split at a non-breaking space
  const words = title.split(/[ \n\t]+/).filter(Boolean);
  const getLength = (part: string[]) => part.join(' ').length;
  const getLongest = (split: number) => Math.max(getLength(words.slice(0, split)), getLength(words.slice(split)));

  let split = 1;
  for (let next = 2; next < words.length; next += 1) {
    if (getLongest(next) < getLongest(split)) split = next;
  }

  return words.map((text, index) => ({ line: index < split ? 0 : 1, text }));
};

export default getTitleWords;
