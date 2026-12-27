import en from '../../src/terminal/fixtures/index.en.json';
import de from '../../src/terminal/fixtures/index.de.json';
import type { ContentIndex, Lang } from '../../src/terminal/types';

export const fixtures: Record<Lang, ContentIndex> = { en: en as ContentIndex, de: de as ContentIndex };
