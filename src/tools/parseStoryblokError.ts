/**
 * storyblok-js-client rejects with an object or with that object as a JSON string, depending on its version.
 * Always return the object, so `status` stays readable (a 404 must not be treated as an outage).
 */
const parseStoryblokError = (err: any) => {
  if (typeof err !== 'string') {
    return err;
  }

  try {
    return JSON.parse(err) ?? { message: err };
  } catch {
    return { message: err };
  }
};

export default parseStoryblokError;
