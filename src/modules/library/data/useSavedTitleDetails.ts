import { useEffect, useMemo } from 'react';
import { useIndexedItemsByIds } from '@/modules/catalog/public/data/useIndexedCatalog';
import { useLibraryStore } from '../store/useLibraryStore';

/** The catalogue index answers at most this many ids per request. */
const MAX_LOOKUP_IDS = 2_000;

function useFillSavedDetails(type: 'vod' | 'series') {
  const savedItems = useLibraryStore((state) => state.savedItems);
  const fillSavedDetails = useLibraryStore((state) => state.fillSavedDetails);
  const ids = useMemo(
    () =>
      savedItems
        .filter((item) => item.type === type && !item.imdbId)
        .slice(0, MAX_LOOKUP_IDS)
        .map((item) => item.id),
    [savedItems, type],
  );
  const { items } = useIndexedItemsByIds(type, ids, ids.length > 0);
  useEffect(() => {
    if (items?.length) fillSavedDetails(items);
  }, [fillSavedDetails, items]);
}

/**
 * Playback saves a title without its year or IMDb match, which Saved needs to
 * group provider versions. This fills them in from the catalogue.
 */
export function useSavedTitleDetails() {
  useFillSavedDetails('vod');
  useFillSavedDetails('series');
}
