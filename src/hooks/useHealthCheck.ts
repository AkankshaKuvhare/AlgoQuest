import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';

export function useHealthCheck() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getHealth();
      setStatus(data.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend server');
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return { status, loading, error, refetch: checkStatus };
}
