/**
 * Transform utilities for data processing
 */

// Shared constants and types
export type { Lang } from './shared-constants';
export {
  LANGUAGE_CODES,
  LANGUAGES,
  createLangField,
  getFallbackLanguage,
} from './shared-constants';

// Artwork mappers
export { transformArtwork } from './artwork-mapper';
export {
  FIELD_NAMES as ARTWORK_FIELD_NAMES,
  MAGIC_VALUES as ARTWORK_MAGIC_VALUES,
} from './artwork-mapper-constants';

// Person mappers
export { transformPerson } from './person-mapper';
export {
  FIELD_NAMES as PERSON_FIELD_NAMES,
  MAGIC_VALUES as PERSON_MAGIC_VALUES,
} from './person-mapper-constants';
