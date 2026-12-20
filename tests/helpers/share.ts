import { article } from '../data/article';
import { isSiteOrigin } from './navigation';

const destinations = {
  WhatsApp: ['whatsapp.com', 'wa.me'],
  Facebook: ['facebook.com'],
  X: ['x.com', 'twitter.com'],
};

export type Destination = keyof typeof destinations;

export function isDestination(url: URL, platform: Destination) {
  return url.protocol === 'https:' && destinations[platform].some(
    domain => url.hostname === domain || url.hostname.endsWith('.' + domain)
  );
}

export function referencesArticle(url: URL) {
  for (const value of url.searchParams.values()) {
    for (const link of value.match(/https:\/\/[^\s]+/g) ?? []) {
      if (!URL.canParse(link)) continue;
      const ref = new URL(link);
      if (isSiteOrigin(ref.origin) && ref.pathname === article.path) return true;
    }
  }
  return false;
}
