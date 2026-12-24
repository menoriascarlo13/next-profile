import type { ComponentType } from 'react';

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

// The names are the options of the `animation` field in Storyblok, see scripts/storyblok-setup/definitions.mjs
const DRAWINGS = new Map<string, ComponentType<DrawingPropsType>>([
  ['ai-automation', AiAutomation],
  ['claude-shopify', ClaudeShopify],
  ['date-picker', DatePicker],
  ['integrations', Integrations],
  ['jira', JiraBoard],
  ['quick-add', QuickAdd],
  ['react-sites', ReactSites],
  ['redirects', Redirects],
  ['shopify-themes', ShopifyThemes],
  ['website', Website]
]);

export default DRAWINGS;
