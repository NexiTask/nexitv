import { describe, expect, it } from 'vitest';
import {
  filterSettingsSections,
  isAdvancedSettingsSection,
  searchSettingsSections,
  settingsSectionHasAdvancedOptions,
  resolveSettingsSectionId,
  SETTINGS_SECTIONS,
} from '@/modules/settings/lib/settingsNavigation';

describe('settings navigation search', () => {
  it('finds settings by feature keywords, not only their visible labels', () => {
    expect(filterSettingsSections('HDR').map((item) => item.id)).toEqual(['playback']);
    expect(filterSettingsSections('xmltv').map((item) => item.id)).toEqual(['sources']);
    expect(filterSettingsSections('m3u').map((item) => item.id)).toEqual(['sources']);
    expect(filterSettingsSections('credentials').map((item) => item.id)).toEqual(['sources']);
    expect(filterSettingsSections('motion').map((item) => item.id)).toEqual(['general']);
    expect(filterSettingsSections('backup').map((item) => item.id)).toEqual(['config']);
    expect(filterSettingsSections('concurrent').map((item) => item.id)).toEqual(['storage']);
  });

  it('returns every section for an empty query and none for an unknown feature', () => {
    expect(filterSettingsSections('')).toEqual(SETTINGS_SECTIONS);
    expect(filterSettingsSections('definitely-not-a-setting')).toEqual([]);
  });

  it('folds legacy routes into their new locations', () => {
    expect(SETTINGS_SECTIONS.some((item) => String(item.id) === 'account')).toBe(false);
    expect(resolveSettingsSectionId('account')).toBe('sources');
    expect(resolveSettingsSectionId('guide')).toBe('sources');
    expect(resolveSettingsSectionId('metadata')).toBe('library-metadata');
    expect(resolveSettingsSectionId('recording')).toBe('storage');
    expect(resolveSettingsSectionId('downloads')).toBe('storage');
    expect(resolveSettingsSectionId('m3u-editor')).toBe('sources');
  });
});

describe('simple and advanced settings tiers', () => {
  it('keeps everyday sections in simple mode and the rest behind Advanced settings', () => {
    const essential = SETTINGS_SECTIONS.filter((item) => item.tier === 'essential').map(
      (item) => item.id,
    );
    expect(essential).toEqual([
      'sources',
      'library-metadata',
      'general',
      'appearance',
      'notifications',
      'storage',
      'playback',
      'subtitles-audio',
      'about',
    ]);
    expect(isAdvancedSettingsSection('coming-up')).toBe(true);
    expect(isAdvancedSettingsSection('developer')).toBe(true);
    expect(isAdvancedSettingsSection('library-metadata')).toBe(false);
    expect(settingsSectionHasAdvancedOptions('playback')).toBe(true);
    expect(settingsSectionHasAdvancedOptions('notifications')).toBe(false);
  });

  it('finds hidden options and marks them as advanced matches', () => {
    expect(searchSettingsSections('HDR')).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({ id: 'playback' }),
        advanced: true,
      }),
    ]);
    expect(searchSettingsSections('autoplay')).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({ id: 'playback' }),
        advanced: false,
      }),
    ]);
    expect(searchSettingsSections('imdb')).toEqual([
      expect.objectContaining({
        item: expect.objectContaining({ id: 'library-metadata' }),
        advanced: false,
      }),
    ]);
    expect(searchSettingsSections('backup')).toEqual([
      expect.objectContaining({ item: expect.objectContaining({ id: 'config' }), advanced: true }),
    ]);
  });
});
