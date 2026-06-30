import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { bookmarkApi } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const BookmarkContext = createContext(null);

export const BookmarkProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  // Set of representative ids that the user has bookmarked.
  const [ids, setIds] = useState(new Set());

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setIds(new Set());
      return;
    }
    try {
      const res = await bookmarkApi.list();
      const repIds = res.data
        .map((b) => b.representative?._id)
        .filter(Boolean);
      setIds(new Set(repIds));
    } catch {
      setIds(new Set());
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isBookmarked = useCallback((repId) => ids.has(repId), [ids]);

  const toggle = useCallback(
    async (repId) => {
      if (ids.has(repId)) {
        await bookmarkApi.remove(repId);
        setIds((prev) => {
          const next = new Set(prev);
          next.delete(repId);
          return next;
        });
      } else {
        await bookmarkApi.add(repId);
        setIds((prev) => new Set(prev).add(repId));
      }
    },
    [ids]
  );

  return (
    <BookmarkContext.Provider value={{ ids, isBookmarked, toggle, refresh }}>
      {children}
    </BookmarkContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useBookmarks = () => {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error('useBookmarks must be used within a BookmarkProvider');
  return ctx;
};
