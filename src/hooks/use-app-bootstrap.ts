import { useCallback, useEffect, useState } from 'react';
import { initializeDatabase } from '@/database/client';

interface UseAppBootstrapResult {
  loading: boolean;
  error: string | null;
  retry: () => Promise<void>;
}

export function useAppBootstrap(): UseAppBootstrapResult {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await initializeDatabase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize app data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return {
    loading,
    error,
    retry: bootstrap
  };
}
