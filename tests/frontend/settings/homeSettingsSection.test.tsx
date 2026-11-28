// @vitest-environment happy-dom

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomeSettingsSection } from '@/modules/settings/components/HomeSettingsSection';
import { useSettingsStore } from '@/modules/settings/store/useSettingsStore';
import { DEFAULT_HOME_SECTIONS } from '@/modules/catalog/lib/homeSections';

beforeEach(() => {
  localStorage.clear();
  useSettingsStore.getState().resetSettings();
});

describe('Home layout settings', () => {
  it('changes recommendation visibility and the Home card limit independently', async () => {
    const user = userEvent.setup();
    render(<HomeSettingsSection />);
    await user.click(screen.getByRole('button', { name: 'Maximum recommendations on Home' }));
    await user.click(screen.getByRole('option', { name: '12' }));
    await user.click(screen.getByRole('checkbox', { name: 'Show Recommendations' }));
    expect(useSettingsStore.getState().recommendationsHomeLimit).toBe(12);
    expect(useSettingsStore.getState().recommendationsEnabled).toBe(true);
    expect(
      useSettingsStore.getState().homeSections.find((section) => section.id === 'recommendations')
        ?.enabled,
    ).toBe(false);
    await user.click(screen.getByRole('checkbox', { name: 'Enable Smart Recommendations' }));
    expect(useSettingsStore.getState().recommendationsEnabled).toBe(false);
    expect(
      screen
        .getByRole('button', { name: 'Maximum recommendations on Home' })
        .hasAttribute('disabled'),
    ).toBe(false);
  });

  it('toggles a row off and back on', async () => {
    const user = userEvent.setup();
    render(<HomeSettingsSection />);

    const checkbox = screen.getByRole('checkbox', {
      name: 'Show Recently Added Movies',
    }) as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    await user.click(checkbox);
    expect(useSettingsStore.getState().homeSections.find((s) => s.id === 'recentMovies')).toEqual({
      id: 'recentMovies',
      enabled: false,
    });

    await user.click(checkbox);
    expect(useSettingsStore.getState().homeSections.find((s) => s.id === 'recentMovies')).toEqual({
      id: 'recentMovies',
      enabled: true,
    });
  });

  it('moves a row down and its neighbor up in response', async () => {
    const user = userEvent.setup();
    render(<HomeSettingsSection />);

    await user.click(screen.getByRole('button', { name: 'Move Coming Up down' }));

    expect(useSettingsStore.getState().homeSections.map((s) => s.id)).toEqual([
      'continueWatching',
      'recommendations',
      'upcoming',
      'recentMovies',
      'recentSeries',
      'popularMovies',
      'popularSeries',
      'liveChannels',
    ]);
  });

  it('disables the up arrow for the first row and the down arrow for the last row', () => {
    render(<HomeSettingsSection />);

    expect(
      screen.getByRole('button', { name: 'Move Continue Watching up' }).hasAttribute('disabled'),
    ).toBe(true);
    expect(
      screen.getByRole('button', { name: 'Move Live TV Channels down' }).hasAttribute('disabled'),
    ).toBe(true);
  });

  it('restores the default order and visibility on reset', async () => {
    const user = userEvent.setup();
    useSettingsStore.setState({
      homeSections: [
        { id: 'liveChannels', enabled: false },
        ...DEFAULT_HOME_SECTIONS.filter((s) => s.id !== 'liveChannels'),
      ],
    });
    render(<HomeSettingsSection />);

    await user.click(screen.getByRole('button', { name: 'Reset to Default' }));

    expect(useSettingsStore.getState().homeSections).toEqual(DEFAULT_HOME_SECTIONS);
  });

  it('switches the Coming Up row through its Show on Home setting', async () => {
    const user = userEvent.setup();
    useSettingsStore.getState().updateSetting('upcomingEnabled', true);
    render(<HomeSettingsSection />);

    // Its own toggle, not a second Home layout flag that could disagree.
    expect(screen.queryByRole('checkbox', { name: 'Show Coming Up' })).toBeNull();

    const toggle = screen.getByRole('checkbox', {
      name: 'Show Coming Up on Home',
    }) as HTMLInputElement;
    expect(toggle.checked).toBe(true);
    await user.click(toggle);
    expect(useSettingsStore.getState().upcomingHomeEnabled).toBe(false);
  });

  it('disables the Coming Up row toggle while Coming Up is off', () => {
    useSettingsStore.getState().updateSetting('upcomingEnabled', false);
    render(<HomeSettingsSection />);

    const toggle = screen.getByRole('checkbox', {
      name: 'Show Coming Up on Home',
    }) as HTMLInputElement;
    expect(toggle.disabled).toBe(true);
    expect(toggle.checked).toBe(false);
    expect(screen.getByText('Turn on Coming Up to show this row.')).toBeTruthy();
  });
});
