import { TEXTS, TextsType } from '@/configs/texts';

import useLanguage from './useLanguage';

/** The text from the code, in the language of the page. */
const useTexts = (): TextsType => TEXTS[useLanguage()];

export default useTexts;
