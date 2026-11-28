// @vitest-environment happy-dom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsPage } from '@/modules/settings/pages/SettingsPage';
import { useSettingsStore } from '@/modules/settings/store/useSettingsStore';

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.search}</output>;
}

function renderSettings(search: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`/settings${search}`]}>
        <Routes>
          <Route
            path="/settings"
            element={
              <>
                <SettingsPage />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const sectionNav = () => screen.getByRole('navigation', { name: 'Settings sections' });
const advancedToggle = () => screen.getByRole('checkbox', { name: 'Advanced settings' });

beforeEach(() => {
  localStorage.clear();
  useSettingsStore.getState().resetSettings();
});

describe('simple settings view', () => {
  it('lists only everyday sections and hides advanced options until turned on', () => {
    renderSettings('?section=playback');

    const nav = sectionNav();
    for (const label of [
      'Sources',
      'Library & Metadata',
      'Notifications',
      'Storage',
      'About NexiTV',
    ]) {
      expect(within(nav).getByRole('button', { name: label })).toBeTruthy();
    }
    for (const label of ['Coming Up', 'Developer Tools', 'Picture', 'Import & Export']) {
      expect(within(nav).queryByRole('button', { name: label })).toBeNull();
    }
    expect(screen.getByText('Auto-play Next Episode')).toBeTruthy();
    expect(screen.queryByText('HDR Output')).toBeNull();
    expect(screen.getByText('More options are available in Advanced settings.')).toBeTruthy();

    fireEvent.click(advancedToggle());

    expect(useSettingsStore.getState().showAdvancedSettings).toBe(true);
    expect(screen.getByText('HDR Output')).toBeTruthy();
    expect(within(sectionNav()).getByRole('button', { name: 'Developer Tools' })).toBeTruthy();
    expect(screen.queryByText('More options are available in Advanced settings.')).toBeNull();
  });

  it('opens an advanced section from a link for that visit only', () => {
    renderSettings('?section=coming-up');

    expect(screen.getByText('Showing Advanced settings for this page.')).toBeTruthy();
    expect(within(sectionNav()).getByRole('button', { name: 'Coming Up' })).toBeTruthy();
    expect(useSettingsStore.getState().showAdvancedSettings).toBe(false);
  });

  it('returns to General when Advanced settings is turned off on an advanced section', () => {
    useSettingsStore.getState().updateSetting('showAdvancedSettings', true);
    renderSettings('?section=developer');

    fireEvent.click(advancedToggle());

    expect(useSettingsStore.getState().showAdvancedSettings).toBe(false);
    expect(screen.getByTestId('location').textContent).toBe('?section=general');
  });

  it('finds hidden options through search and reveals them on that page', () => {
    renderSettings('?section=general');

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search settings' }), {
      target: { value: 'HDR' },
    });
    const advancedResults = screen.getByRole('region', { name: 'In Advanced settings' });
    fireEvent.click(within(advancedResults).getByRole('button', { name: 'Player & Video' }));

    expect(screen.getByTestId('location').textContent).toBe('?section=playback&advanced=1');
    expect(screen.getByText('HDR Output')).toBeTruthy();
    expect(screen.getByText('Showing Advanced settings for this page.')).toBeTruthy();
    expect(useSettingsStore.getState().showAdvancedSettings).toBe(false);
  });
});
