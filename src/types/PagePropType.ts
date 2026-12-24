import { CustomDataReturnType } from '@/types/CustomDataTypes';

export type PagePropType = {
  cookies: any;
  /** Whether the server has a Claude API key, which the `assistant` block needs. */
  hasAssistant?: boolean;
  hasCookies: boolean;
  hasQuery: boolean;
  header: any;
  prop?: CustomDataReturnType;
  story?: any;
  storyKey: number;
  year: number;
};
