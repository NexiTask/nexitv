// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { groupSavedTitles } from '@/modules/library/data/savedTitles';
import { useSavedTitleDetails } from '@/modules/library/data/useSavedTitleDetails';
import { useLibraryStore } from '@/modules/library/public/store/useLibraryStore';
import { useAuthStore } from '@/modules/sources/store/useAuthStore';
import { useSourceStore } from '@/modules/sources/store/useSourceStore';
import { tauriApi } from '@/platform/tauri';

vi.mock('@/platform/desktop', () => ({
  desktopApi: {
    isDesktop: () => true,
    onCatalogIndexUpdated: vi.fn(() => Promise.resolve(() => {})),
    onImdbRefreshed: vi.fn(() => Promise.resolve(() => {})),
  },
}));

const sourceId = 'xtream-11111111-1111-4111-8111-111111111111';
const savedVersion = {
  id: `${sourceId}:series:1`,
  title: 'AR - Show (2014) (GB)',
  year: '2014',
  type: 'series' as const,
  posterUrl: 'cover',
  imdbId: 'tt1111111',
  imdbRating: 8.5,
};
const playedEpisode = {
  id: `${sourceId}:episode:20`,
  title: 'Show S01E01',
  type: 'series' as const,
  posterUrl: 'still',
  seriesId: `${sourceId}:series:2`,
  seriesSourceItemId: '2',
  seriesTitle: 'Show',
  seriesPosterUrl: 'cover',
  sourceId,
};
const initialAuth = useAuthStore.getState();
const initialSources = useSourceStore.getState();
const initialLibrary = useLibraryStore.getState();

beforeEach(() => {
  const credentials = {
    sourceId,
    url: 'https://provider.test',
    username: 'user',
    password: 'secret',
  };
  useAuthStore.setState({
    profiles: [
      {
        id: sourceId,
        kind: 'xtream',
        name: 'Provider',
        locationLabel: 'provider.test',
        username: 'user',
        userInfo: { auth: 1 } as never,
        serverInfo: {} as never,
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    runtimes: { [sourceId]: { credentials, status: 'ready', error: null, revision: 1 } },
    isInitializing: false,
  });
  useSourceStore.setState({
    profiles: [],
    runtimes: {},
    enabledSourceIds: [sourceId],
    isInitializing: false,
  });
  useLibraryStore.setState({ savedItems: [savedVersion], favorites: [] });
});

afterEach(() => {
  vi.restoreAllMocks();
  useAuthStore.setState(initialAuth, true);
  useSourceStore.setState(initialSources, true);
  useLibraryStore.setState(initialLibrary, true);
});

function mountHook() {
  const client = new QueryClient();
  return renderHook(() => useSavedTitleDetails(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
}

function mockIndex(imdb?: { id: string; rating: number; votes: number }) {
  return vi.spyOn(tauriApi, 'catalogIndexItemsByIds').mockResolvedValue({
    ready: true,
    rows: [{ sourceId, ord: 0, raw: { series_id: 2, name: 'EN - Show (2014)', cover: '' }, imdb }],
  });
}

it('groups a series saved by playback with the version already saved', async () => {
  const lookup = mockIndex({ id: 'tt1111111', rating: 8.5, votes: 100 });
  mountHook();
  expect(lookup).not.toHaveBeenCalled();

  act(() => useLibraryStore.getState().saveStartedTitle(playedEpisode));
  expect(groupSavedTitles(useLibraryStore.getState().savedItems)).toHaveLength(2);

  await waitFor(() =>
    expect(useLibraryStore.getState().savedItems[1]).toMatchObject({
      id: playedEpisode.seriesId,
      title: 'Show',
      posterUrl: 'cover',
      year: '2014',
      imdbId: 'tt1111111',
      imdbRating: 8.5,
      imdbVotes: 100,
    }),
  );
  expect(lookup).toHaveBeenCalledExactlyOnceWith(
    'series',
    [expect.objectContaining({ sourceId })],
    [playedEpisode.seriesId],
  );
  expect(groupSavedTitles(useLibraryStore.getState().savedItems)).toEqual([savedVersion]);
});

it('repairs titles saved earlier, by year alone when IMDb has no match', async () => {
  useLibraryStore.getState().saveStartedTitle(playedEpisode);
  mockIndex();
  mountHook();
  await waitFor(() => expect(useLibraryStore.getState().savedItems[1]?.year).toBe('2014'));
  expect(useLibraryStore.getState().savedItems[1]).not.toHaveProperty('imdbId');
  expect(groupSavedTitles(useLibraryStore.getState().savedItems)).toEqual([savedVersion]);
});

it('keeps saved details and ignores catalogue rows that add nothing', () => {
  const before = useLibraryStore.getState().savedItems;
  useLibraryStore.getState().fillSavedDetails([]);
  useLibraryStore.getState().fillSavedDetails([
    { ...savedVersion, year: '1999', imdbId: 'tt9999999' },
    { ...savedVersion, id: 'not-saved' },
  ]);
  expect(useLibraryStore.getState().savedItems).toBe(before);
});
