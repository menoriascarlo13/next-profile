import type { LanguageType } from '@/configs/languages';

import en, { TextsType } from './en';
import sv from './sv';
import tl from './tl';

export type { TextsType };

/** The text that lives in the code. Page text comes from Storyblok. */
export const TEXTS: Record<LanguageType, TextsType> = { en, sv, tl };
