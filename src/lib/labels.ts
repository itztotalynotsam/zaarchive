import type { ArticleType, LoreEntityType } from './schemas';

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
  article: 'Article',
  documentation: 'Documentation',
  research: 'Research',
  note: 'Note',
};

export const ENTITY_TYPE_LABELS: Record<LoreEntityType, string> = {
  character: 'Character',
  organization: 'Organization',
  location: 'Location',
  event: 'Event',
  timeline: 'Timeline',
  item: 'Item',
  concept: 'Concept',
  other: 'Record',
};

export const ENTITY_TYPE_PLURALS: Record<LoreEntityType, string> = {
  character: 'Characters',
  organization: 'Organizations & factions',
  location: 'Locations',
  event: 'Events',
  timeline: 'Timelines',
  item: 'Items',
  concept: 'Concepts',
  other: 'Other records',
};

export const ENTITY_TYPE_ORDER: LoreEntityType[] = [
  'character',
  'organization',
  'location',
  'event',
  'item',
  'concept',
  'timeline',
  'other',
];

export function articleTypeLabel(type: ArticleType): string {
  return ARTICLE_TYPE_LABELS[type];
}

export function entityTypeLabel(type: LoreEntityType): string {
  return ENTITY_TYPE_LABELS[type];
}
