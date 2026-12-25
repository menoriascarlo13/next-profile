import type { ComponentType } from 'react';

import type { ProjectBlok, ServiceBlok } from '@/types/storyblok/components';

import AiAutomation from './AiAutomation';
import ClaudeShopify from './ClaudeShopify';
import DatePicker from './DatePicker';
import Integrations from './Integrations';
import JiraBoard from './JiraBoard';
import type { DrawingPropsType } from './parts';
import QuickAdd from './QuickAdd';
import ReactSites from './ReactSites';
import Redirects from './Redirects';
import ShopifyThemes from './ShopifyThemes';
import Website from './Website';

export type AnimationType = Exclude<ProjectBlok['animation'] | ServiceBlok['animation'], '' | undefined>;

// Every option of the `animation` field in Storyblok needs a drawing, see scripts/storyblok-setup/definitions.mjs
const DRAWINGS_BY_NAME: Record<AnimationType, ComponentType<DrawingPropsType>> = {
  'ai-automation': AiAutomation,
  'claude-shopify': ClaudeShopify,
  'date-picker': DatePicker,
  integrations: Integrations,
  jira: JiraBoard,
  'quick-add': QuickAdd,
  'react-sites': ReactSites,
  redirects: Redirects,
  'shopify-themes': ShopifyThemes,
  website: Website
};

/** Not with `in`, which would also find a name such as "constructor". */
export const isDrawing = (name?: string): name is AnimationType =>
  Object.prototype.hasOwnProperty.call(DRAWINGS_BY_NAME, name ?? '');

export default DRAWINGS_BY_NAME;
