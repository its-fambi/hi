import { useCallback, useState } from 'react';
import { ClothingItem } from '../types/clothing';
import { listItems, setFavorite } from '../services/closetService';
import { errMsg, notify } from '../lib/utils';
import { useAuth } from './useAuth';

export function useCloset() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      setItems(await listItems());
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const toggleFavorite = useCallback(
    async (item: ClothingItem) => {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_favorite: !i.is_favorite } : i)));
      try {
        await setFavorite(item.id, !item.is_favorite);
      } catch (e) {
        notify('Could not update favourite', errMsg(e));
        refresh();
      }
    },
    [refresh],
  );

  return { items, loading, error, refresh, toggleFavorite };
}
