import { useState } from 'react';
import type { MediaItem } from '@/modules/catalog/public/model/media';
import { VirtualizedGrid } from '@/modules/catalog/public/components/VirtualizedGrid';
import type { useContinueWatching } from '@/modules/catalog/public/data/useWatchNext';
import { useViewMode } from '@/modules/catalog/public/hooks/useViewMode';
import { isQueuedEpisode, useLibraryStore } from '../store/useLibraryStore';
import { historyCardSubtitle } from '@/shared/lib/time';
import { CatalogViewToggle } from '@/modules/catalog/public/components/CatalogViewToggle';
import { History, LoaderCircle, Trash2 } from 'lucide-react';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { GridSkeleton } from '@/shared/ui/Skeleton';
import { HeaderSearch } from '@/modules/search/public/components/HeaderSearch';
import styles from '@/app/shell/AppLayout.module.css';
import pageStyles from './ContinueWatchingList.module.css';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { CatalogPageHeader } from '@/modules/catalog/public/components/CatalogPageHeader';
import { useI18n } from '@/shared/i18n/i18n';

export function ContinueWatchingList({
  queue: { items, watchNextItems, isLoading, error, retry, dismiss },
  onItemClick,
}: {
  queue: ReturnType<typeof useContinueWatching>;
  onItemClick: (item: MediaItem) => void;
}) {
  const { t, tn, number, language } = useI18n();
  const [viewMode] = useViewMode();
  const clearHistory = useLibraryStore((state) => state.clearHistory);
  const dismissWatchNext = useLibraryStore((state) => state.dismissWatchNext);

  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  return (
    <>
      <CatalogPageHeader
        title="Continue Watching"
        meta={
          isLoading && items.length === 0 ? (
            <span className={styles.metaUpdating}>
              <LoaderCircle size={13} className={styles.metaSpinner} aria-hidden="true" />
              <span>{t('Loading episodes...')}</span>
            </span>
          ) : (
            <>
              <span>
                {tn('{count} item to resume', '{count} items to resume', items.length, {
                  count: number(items.length),
                })}
              </span>
              {isLoading && (
                <span className={styles.metaUpdating} aria-live="polite">
                  <LoaderCircle size={13} className={styles.metaSpinner} aria-hidden="true" />
                  <span>{t('Checking for new episodes…')}</span>
                </span>
              )}
            </>
          )
        }
        actions={
          <>
            <HeaderSearch onItemClick={onItemClick} />
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setIsClearDialogOpen(true)}
                className={pageStyles.clearButton}
                aria-label={t('Clear all watch history')}
              >
                <Trash2 size={14} />
                <span>{t('Clear History')}</span>
              </button>
            )}
            <CatalogViewToggle />
          </>
        }
      />

      {items.length > 0 ? (
        <div className={styles.catalogContent} aria-busy={isLoading}>
          <VirtualizedGrid
            items={items.map((h) => ({
              ...h,
              progress:
                !isQueuedEpisode(h) && h.progressPercentage
                  ? h.progressPercentage / 100
                  : undefined,
              // Time left rather than a percentage: it answers the question
              // you actually have before pressing play.
              subtitle: historyCardSubtitle(h, language),
            }))}
            showTypeInList={false}
            onItemClick={onItemClick}
            onRemoveItem={(item) => {
              const entry = items.find((candidate) => candidate.id === item.id);
              if (entry) dismiss(entry);
            }}
            removeLabel="Remove from Continue Watching"
          />
        </div>
      ) : isLoading ? (
        <div className={styles.catalogContent} role="status" aria-label={t('Loading episodes...')}>
          <GridSkeleton viewMode={viewMode} />
        </div>
      ) : error ? (
        <ErrorState
          title="Could Not Load Next Episodes"
          description="Check your source connection and try again."
          onAction={retry}
          actionLabel="Try Again"
        />
      ) : (
        <EmptyState
          icon={History}
          title="No Watch History"
          description="Streams you start watching and next episodes from series you’ve started will appear here."
        />
      )}

      {isClearDialogOpen && (
        <ConfirmDialog
          title="Clear Watch History?"
          description="This removes every Continue Watching entry. Favorites and collections are not affected."
          confirmLabel="Clear History"
          danger
          onCancel={() => setIsClearDialogOpen(false)}
          onConfirm={() => {
            for (const item of watchNextItems) dismissWatchNext(item.id);
            clearHistory();
            setIsClearDialogOpen(false);
          }}
        />
      )}
    </>
  );
}
