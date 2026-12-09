import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const JourneyContext = createContext(null);

export function JourneyProvider({ children }) {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(
    async ({ quiet = false } = {}) => {
      if (!token) return;
      if (!quiet) setLoading(true);
      try {
        const journey = await api('/folders', { token });
        setData(journey);
        setError('');
        return journey;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const value = useMemo(
    () => ({
      folders: data?.folders || [],
      summary: data?.summary || null,
      loading,
      error,
      refresh,
      findLesson: (lessonId) =>
        (data?.lessons || []).find((lesson) => String(lesson._id) === String(lessonId)) ||
        null,
      findFolder: (folderId) =>
        (data?.folders || []).find((folder) => String(folder._id) === String(folderId)) ||
        null,
    }),
    [data, loading, error, refresh]
  );

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}

export function useJourney() {
  const context = useContext(JourneyContext);
  if (!context) throw new Error('useJourney must be used inside JourneyProvider');
  return context;
}
