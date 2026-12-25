import { useRouter } from 'next/router';

import { DEFAULT_LANGUAGE, isLanguage, LanguageType } from '@/configs/languages';

/** The language in the address of the page. */
const useLanguage = (): LanguageType => {
  const { locale } = useRouter();

  return isLanguage(locale) ? locale : DEFAULT_LANGUAGE;
};

export default useLanguage;
