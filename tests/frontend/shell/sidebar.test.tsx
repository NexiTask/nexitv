// @vitest-environment happy-dom

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { LiveTvViewToggle } from '@/modules/catalog/components/LiveTvViewToggle';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Sidebar } from '@/app/shell/Sidebar';
import { useDownloadStore } from '@/modules/downloads/store/useDownloadStore';
import { usePlayerStore } from '@/modules/playback/store/usePlayerStore';
import { useSettingsStore } from '@/modules/settings/store/useSettingsStore';
import {
  trackDataActivity,
  type ReportDataProgress,
  type ReportActivityDetail,
} from '@/shared/lib/dataActivity';

function renderSidebar(path = '/') {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Sidebar />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Sidebar', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    useDownloadStore.setState({ jobs: [] });
    useDownloadStore
      .getState()
      .enqueue({ id: 'download', sourceUrl: 'https://media.test/video.mp4' });
  });

  it('shows ongoing data tasks above Settings and clears them as they finish', async () => {
    useSettingsStore.setState({ sidebarCollapsed: false });
    renderSidebar();

    const settings = screen.getByRole('link', { name: 'Settings' });
    const status = screen.getByRole('status');
    let finishCatalog!: () => void;
    let failIndex!: (error: Error) => void;
    let reportIndex!: ReportDataProgress;
    let reportIndexDetail!: ReportActivityDetail;

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      act(() => {
        void trackDataActivity(
          'guide',
          () => new Promise<void>((resolve) => window.setTimeout(resolve, 100)),
        );
      });
      await act(() => vi.advanceTimersByTimeAsync(100));
      act(() => vi.advanceTimersByTime(400));
      expect(status.textContent).toBe('');

      let catalog!: Promise<void>;
      let index!: Promise<void>;
      act(() => {
        catalog = trackDataActivity(
          'catalog',
          () =>
            new Promise<void>((resolve) => {
              finishCatalog = resolve;
            }),
        );
        index = trackDataActivity(
          'index',
          (reportProgress, reportDetail) =>
            new Promise<void>((_, reject) => {
              failIndex = reject;
              reportIndex = reportProgress;
              reportIndexDetail = reportDetail;
            }),
        );
      });
      expect(status.textContent).toBe('');

      act(() => vi.advanceTimersByTime(400));
      expect(screen.getByText('Loading the provider catalog…')).toBeTruthy();
      expect(screen.getByText('Preparing the library index…')).toBeTruthy();
      expect(screen.queryByRole('progressbar')).toBeNull();
      expect(status.nextElementSibling?.contains(settings)).toBe(true);

      act(() => useSettingsStore.setState({ sidebarCollapsed: true }));
      expect(screen.getByTitle('Loading the provider catalog…')).toBeTruthy();

      act(() => {
        reportIndex(25);
        reportIndexDetail({ phase: 'index-titles', kind: 'vod', completed: 1000, total: 4000 });
      });
      const progress = screen.getByRole('progressbar', { name: 'Indexing titles…' });
      expect(progress.getAttribute('aria-valuenow')).toBe('25');
      expect(
        screen
          .getByTitle('Indexing titles… · 25% · Movies · 1,000 of 4,000 titles indexed')
          .contains(progress),
      ).toBe(true);
      expect(screen.getByText('25%')).toBeTruthy();

      await act(async () => {
        finishCatalog();
        await catalog;
      });
      expect(screen.queryByText('Loading the provider catalog…')).toBeNull();
      expect(screen.getByRole('progressbar', { name: 'Indexing titles…' })).toBe(progress);
      act(() => {
        reportIndex(null);
        reportIndexDetail({ phase: 'sort-titles', kind: 'vod' });
      });
      expect(screen.getByText('Preparing the library index…')).toBeTruthy();
      expect(screen.getByText('Movies · Sorting titles by name')).toBeTruthy();
      expect(screen.queryByRole('progressbar')).toBeNull();

      await act(async () => {
        const error = new Error('Index unavailable');
        failIndex(error);
        await expect(index).rejects.toBe(error);
      });
      expect(status.textContent).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows download progress above Settings and clears it after the transfer ends', () => {
    useSettingsStore.setState({ sidebarCollapsed: false });
    renderSidebar();
    const activity = within(screen.getByRole('status'));
    const settings = screen.getByRole('link', { name: 'Settings' });
    expect(activity.queryByText('Downloading…')).toBeNull();

    act(() =>
      useDownloadStore.getState().sync({
        id: 'download',
        state: 'downloading',
        downloadedBytes: 25,
        totalBytes: 100,
      }),
    );
    const progress = activity.getByRole('progressbar', { name: 'Downloading…' });
    expect(progress.getAttribute('aria-valuenow')).toBe('25');
    expect(activity.getByText('25%')).toBeTruthy();
    expect(
      progress.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    act(() => {
      const store = useDownloadStore.getState();
      store.enqueue({ id: 'second', sourceUrl: 'https://media.test/second.mp4' });
      store.sync({ id: 'second', state: 'downloading', downloadedBytes: 0 });
    });
    expect(activity.getByText('2 downloads')).toBeTruthy();
    expect(activity.queryByRole('progressbar')).toBeNull();

    act(() =>
      useDownloadStore.getState().sync({
        id: 'second',
        state: 'downloading',
        downloadedBytes: 175,
        totalBytes: 300,
      }),
    );
    expect(
      activity.getByRole('progressbar', { name: 'Downloading…' }).getAttribute('aria-valuenow'),
    ).toBe('50');

    act(() => {
      const store = useDownloadStore.getState();
      store.sync({ id: 'second', state: 'completed', downloadedBytes: 300, totalBytes: 300 });
      store.sync({ id: 'download', state: 'paused', downloadedBytes: 25, totalBytes: 100 });
    });
    expect(activity.queryByText('Downloading…')).toBeNull();
    expect(activity.queryByRole('progressbar')).toBeNull();
  });

  it('shows a collapsed library count while announcing its full label', () => {
    useSettingsStore.setState({ sidebarCollapsed: true, showCollapsedSidebarBadges: true });

    renderSidebar();

    const link = screen.getByRole('link', { name: 'Library, 1 download' });
    expect(link.getAttribute('title')).toBe('Library (1)');
    expect(link.querySelector('[class*="collapsedBadge"]')?.textContent).toBe('1');
  });

  it('can hide collapsed library counts without changing their accessible labels', () => {
    useSettingsStore.setState({ sidebarCollapsed: true, showCollapsedSidebarBadges: false });

    renderSidebar();

    const link = screen.getByRole('link', { name: 'Library, 1 download' });
    expect(link.getAttribute('title')).toBe('Library (1)');
    expect(document.querySelector('aside')?.className).not.toContain('showCollapsedBadges');
  });

  it('shows the restrained inline count when the sidebar is expanded', () => {
    useSettingsStore.setState({ sidebarCollapsed: false });

    renderSidebar();

    expect(screen.getByRole('link', { name: 'Library' }).textContent).toContain('1');
    // Seasonal decorations only rest on the full-width footer.
    expect(document.querySelector('[data-seasonal-decor="sidebar-footer"]')).toBeTruthy();
  });

  it('keeps collapsed navigation links accessible after their labels leave the rail', () => {
    useSettingsStore.setState({ sidebarCollapsed: true });

    renderSidebar();

    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Settings' })).toBeTruthy();
  });

  it('uses one explicit sidebar toggle and keeps the wordmark decorative', () => {
    useSettingsStore.setState({ sidebarCollapsed: false });

    renderSidebar();

    expect(screen.getByRole('complementary', { name: 'Primary navigation' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Collapse sidebar' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Expand sidebar' })).toBeNull();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  function setCompactViewport(matches: boolean) {
    const mediaQuery = {
      matches,
      media: '(max-width: 640px)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } satisfies MediaQueryList;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn(() => mediaQuery),
    });
    return mediaQuery;
  }

  it('uses one Library link for its lists', () => {
    useSettingsStore.setState({ upcomingEnabled: true, sidebarCollapsed: false });

    renderSidebar('/library/favorites');

    expect(screen.queryByRole('heading', { name: 'Library' })).toBeNull();
    const browse = within(screen.getByRole('navigation', { name: 'Browse' }));
    const search = browse.getByRole('link', { name: 'Search' });
    const library = browse.getByRole('link', { name: 'Library' });
    expect(search.nextElementSibling).toBe(library);
    expect(library.getAttribute('href')).toBe('/library');
    expect(library.getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('link', { name: 'Downloads' })).toBeNull();
  });

  it('uses the compact rail without changing the saved normal-width preference', () => {
    setCompactViewport(true);
    useSettingsStore.setState({ sidebarCollapsed: false });

    renderSidebar();

    expect(document.querySelector('aside')?.className).toContain('collapsed');
    expect(document.querySelector('[data-seasonal-decor]')).toBeNull();
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('title')).toBe('Home');
    expect(
      (
        screen.getByRole('button', {
          name: 'Sidebar stays compact in narrow layouts',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(useSettingsStore.getState().sidebarCollapsed).toBe(false);
  });

  it('reserves top clearance above the logo for macOS traffic lights only when shown', () => {
    const originalUserAgent = navigator.userAgent;
    const setUserAgent = (value: string) =>
      Object.defineProperty(navigator, 'userAgent', { value, configurable: true });
    try {
      useSettingsStore.setState({ showWindowControls: true });
      usePlayerStore.setState({ isFullscreen: false });

      setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
      const { rerender } = renderSidebar();
      const sidebar = () => screen.getByRole('complementary', { name: 'Primary navigation' });
      expect(sidebar().getAttribute('data-mac-window-chrome')).toBe('true');

      act(() => usePlayerStore.setState({ isFullscreen: true }));
      expect(sidebar().getAttribute('data-mac-window-chrome')).toBeNull();

      act(() => {
        usePlayerStore.setState({ isFullscreen: false });
        useSettingsStore.setState({ showWindowControls: false });
      });
      expect(sidebar().getAttribute('data-mac-window-chrome')).toBeNull();

      setUserAgent('Mozilla/5.0 (X11; Linux x86_64)');
      act(() => useSettingsStore.setState({ showWindowControls: true }));
      rerender(
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter initialEntries={['/']}>
            <Sidebar />
          </MemoryRouter>
        </QueryClientProvider>,
      );
      expect(sidebar().getAttribute('data-mac-window-chrome')).toBeNull();
    } finally {
      setUserAgent(originalUserAgent);
      usePlayerStore.setState({ isFullscreen: false });
      useSettingsStore.setState({ showWindowControls: true });
    }
  });
});

describe('Live TV holds the guide', () => {
  beforeEach(() => {
    useSettingsStore.setState({ sidebarCollapsed: false, liveTvView: 'channels' });
  });

  it('has no separate TV Guide entry and stays highlighted on the guide', () => {
    useSettingsStore.setState({ liveTvView: 'guide' });
    renderSidebar('/epg');
    expect(screen.queryByRole('link', { name: 'TV Guide' })).toBeNull();
    const live = screen.getByRole('link', { name: 'Live TV' });
    expect(live.getAttribute('href')).toBe('/epg');
    expect(live.className).toContain('active');
  });

  it('switches views with the toggle and remembers the choice', () => {
    function Where() {
      return <span data-testid="where">{useLocation().pathname}</span>;
    }
    render(
      <MemoryRouter initialEntries={['/live']}>
        <LiveTvViewToggle view="channels" />
        <Where />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Guide' }));
    expect(screen.getByTestId('where').textContent).toBe('/epg');
    expect(useSettingsStore.getState().liveTvView).toBe('channels');
  });
});
