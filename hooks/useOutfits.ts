import { useCallback, useState } from 'react';
import { Outfit } from '../types/outfit';
import { listOutfits } from '../services/outfitService';
import { useAuth } from './useAuth';

export function useOutfits() {
  const { user } = useAuth();
  const userId = user?.id;
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      setOutfits(await listOutfits());
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return { outfits, loading, refresh };
}
