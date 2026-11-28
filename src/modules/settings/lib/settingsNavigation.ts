export type SettingsSectionId =
  | 'sources'
  | 'library-metadata'
  | 'coming-up'
  | 'general'
  | 'appearance'
  | 'notifications'
  | 'storage'
  | 'config'
  | 'shortcuts'
  | 'home'
  | 'playback'
  | 'subtitles-audio'
  | 'picture'
  | 'developer'
  | 'about';

/** `essential` sections are always listed; `advanced` ones only once the
 * viewer turns on Advanced settings (or opens one through search or a link). */
type SettingsTier = 'essential' | 'advanced';

export interface SettingsNavItem {
  id: SettingsSectionId;
  label: string;
  description: string;
  tier: SettingsTier;
  /** An essential section that also holds options only shown in Advanced. */
  hasAdvancedOptions?: boolean;
  keywords: readonly string[];
  /** Search terms for this section's Advanced-only options. */
  advancedKeywords?: readonly string[];
}

export interface SettingsNavGroup {
  id: string;
  label: string;
  items: readonly SettingsNavItem[];
}

export const SETTINGS_NAV_GROUPS = [
  {
    id: 'account-sources',
    label: 'Account & Sources',
    items: [
      {
        id: 'sources',
        label: 'Sources',
        description: 'Connect Xtream and M3U sources, then enable any combination.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: [
          'provider',
          'account',
          'connection',
          'credentials',
          'xtream',
          'server',
          'login',
          'disconnect',
          'm3u',
          'm3u8',
          'playlist',
          'source',
          'import',
          'url',
          'local file',
          'refresh',
          'epg',
          'programme',
          'listings',
          'provider guide',
        ],
        advancedKeywords: [
          'xmltv',
          'fallback guide',
          'playlist editor',
          'm3u editor',
          'table density',
          'draft recovery',
          'stream probe',
        ],
      },
      {
        id: 'library-metadata',
        label: 'Library & Metadata',
        description: 'Configure stream badges, TMDB enrichment, and smart library features.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: [
          'tmdb',
          'imdb',
          'ratings',
          'metadata',
          'posters',
          'cast',
          'genres',
          'enrichment',
          'movie details',
          'series details',
          'badges',
          'resolution',
          'quality',
          'adult',
          'group titles',
          'content filter',
          'hidden countries',
          'hidden keywords',
        ],
        advancedKeywords: [
          'stream folding',
          'genre filters',
          'verified specs',
          'logo',
          'channel logo',
        ],
      },
      {
        id: 'coming-up',
        label: 'Coming Up',
        description:
          'Control release schedules, announced episodes, countdowns, and calendar for your favorites.',
        tier: 'advanced',
        keywords: [
          'tvmaze',
          'upcoming',
          'release',
          'schedule',
          'calendar',
          'countdown',
          'airtime',
          'discover',
          'coming up',
          'next episode',
          'announced episode',
        ],
      },
    ],
  },
  {
    id: 'application',
    label: 'Application',
    items: [
      {
        id: 'general',
        label: 'General',
        description: 'Language, window behavior, sidebar, and accessibility preferences.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: [
          'language',
          'locale',
          'motion',
          'accessibility',
          'reduced motion',
          'preferences',
          'updates',
          'chatgpt',
          'openai',
        ],
        advancedKeywords: ['always on top', 'keep on top', 'sidebar', 'badges'],
      },
      {
        id: 'appearance',
        label: 'Appearance',
        description: 'Accent color and default catalogue layout.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: ['accent', 'color', 'theme', 'catalog', 'grid', 'list', 'view'],
        advancedKeywords: ['window buttons', 'window controls', 'minimize', 'maximize'],
      },
      {
        id: 'notifications',
        label: 'Notifications',
        description: 'Configure alerts, their placement, sound, and playback behavior.',
        tier: 'essential',
        keywords: ['alerts', 'toast', 'sound', 'do not disturb', 'download notifications'],
      },
      {
        id: 'storage',
        label: 'Storage',
        description: 'Recording and download folders, queue behavior, and file management.',
        tier: 'essential',
        keywords: [
          'recording',
          'record',
          'download',
          'save',
          'folder',
          'location',
          'disk',
          'queue',
          'concurrent',
          'parallel',
          'quick record',
          'offline',
        ],
      },
      {
        id: 'config',
        label: 'Import & Export',
        description: 'Back up, restore, and move portable application preferences.',
        tier: 'advanced',
        keywords: [
          'backup',
          'restore',
          'settings',
          'preferences',
          'configuration',
          'config',
          'import',
          'export',
          'transfer',
          'json',
        ],
      },
      {
        id: 'shortcuts',
        label: 'Keyboard Shortcuts',
        description: 'Review the keyboard controls available during playback.',
        tier: 'advanced',
        keywords: ['keys', 'hotkeys', 'play', 'pause', 'fullscreen', 'volume', 'seek'],
      },
      {
        id: 'home',
        label: 'Home Layout',
        description: 'Choose which rows appear on the Home page, and in what order.',
        tier: 'advanced',
        keywords: [
          'discover',
          'home',
          'homepage',
          'layout',
          'rows',
          'sections',
          'reorder',
          'continue watching',
          'recently added',
          'popular',
          'recommendations',
          'live tv',
        ],
      },
    ],
  },
  {
    id: 'playback-media',
    label: 'Playback',
    items: [
      {
        id: 'playback',
        label: 'Player & Video',
        description: 'Video output, buffering, seeking, connection recovery, and episode behavior.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: [
          'player',
          'gpu',
          'hardware',
          'aspect',
          'seek',
          'autoplay',
          'intro',
          'recap',
          'skip',
          'episode',
          'next episode',
        ],
        advancedKeywords: [
          'engine',
          'decode',
          'hdr',
          'tone mapping',
          'buffer',
          'failover',
          'timeout',
          'stream format',
          'mpeg-ts',
          'hls',
          'introdb',
          'community timestamps',
        ],
      },
      {
        id: 'subtitles-audio',
        label: 'Subtitles & Audio',
        description: 'Default subtitle appearance, audio sync, and playback speed.',
        tier: 'essential',
        hasAdvancedOptions: true,
        keywords: ['subtitle', 'captions', 'size', 'speed', 'playback speed'],
        advancedKeywords: ['font', 'opacity', 'border', 'shadow', 'audio delay', 'sync'],
      },
      {
        id: 'picture',
        label: 'Picture',
        description: 'Sharpness, brightness, contrast, saturation, and color adjustments.',
        tier: 'advanced',
        keywords: [
          'picture',
          'image',
          'brightness',
          'contrast',
          'saturation',
          'hue',
          'gamma',
          'sharpness',
          'dark scene',
        ],
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      {
        id: 'developer',
        label: 'Developer Tools',
        description: 'Control diagnostics, request logging, and debugging tools.',
        tier: 'advanced',
        keywords: ['debugging', 'logs', 'network', 'delay', 'diagnostics'],
      },
      {
        id: 'about',
        label: 'About NexiTV',
        description: 'View version information, updates, support links, and reset options.',
        tier: 'essential',
        keywords: ['app', 'version', 'updates', 'github', 'reset'],
      },
    ],
  },
] as const satisfies readonly SettingsNavGroup[];

export const SETTINGS_SECTIONS: readonly SettingsNavItem[] =
  SETTINGS_NAV_GROUPS.flatMap<SettingsNavItem>((group) => [...group.items]);

const DEFAULT_SETTINGS_SECTION: SettingsSectionId = 'general';

function isSettingsSectionId(value: string | null): value is SettingsSectionId {
  return SETTINGS_SECTIONS.some((section) => section.id === value);
}

/** Resolves current sections and the former standalone provider-account URL. */
export function resolveSettingsSectionId(value: string | null): SettingsSectionId {
  if (value === 'account' || value === 'guide') return 'sources';
  if (value === 'metadata') return 'library-metadata';
  if (value === 'recording' || value === 'downloads') return 'storage';
  if (value === 'm3u-editor') return 'sources';
  return isSettingsSectionId(value) ? value : DEFAULT_SETTINGS_SECTION;
}

export function isAdvancedSettingsSection(id: SettingsSectionId): boolean {
  return SETTINGS_SECTIONS.some((section) => section.id === id && section.tier === 'advanced');
}

export function settingsSectionHasAdvancedOptions(id: SettingsSectionId): boolean {
  return SETTINGS_SECTIONS.some((section) => section.id === id && section.hasAdvancedOptions);
}

export interface SettingsSearchMatch {
  item: SettingsNavItem;
  /** The match is (or is only inside) something Advanced settings hides. */
  advanced: boolean;
}

/** Search covers every section and option, hidden or not, so a query such as
 * "HDR" never dead-ends while Advanced settings is off. */
export function searchSettingsSections(
  query: string,
  localize: (value: string) => string = (value) => value,
): SettingsSearchMatch[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) {
    return SETTINGS_SECTIONS.map((item) => ({ item, advanced: item.tier === 'advanced' }));
  }

  const includes = (value: string) => value.toLocaleLowerCase().includes(normalizedQuery);
  const matches: SettingsSearchMatch[] = [];
  for (const item of SETTINGS_SECTIONS) {
    const essentialMatch =
      includes(item.label) ||
      includes(item.description) ||
      includes(localize(item.label)) ||
      includes(localize(item.description)) ||
      item.keywords.some((keyword) => keyword.includes(normalizedQuery));
    const advancedMatch = (item.advancedKeywords ?? []).some((keyword) =>
      keyword.includes(normalizedQuery),
    );
    if (!essentialMatch && !advancedMatch) continue;
    matches.push({ item, advanced: item.tier === 'advanced' || !essentialMatch });
  }
  return matches;
}

export function filterSettingsSections(
  query: string,
  localize: (value: string) => string = (value) => value,
): SettingsNavItem[] {
  return searchSettingsSections(query, localize).map((match) => match.item);
}
