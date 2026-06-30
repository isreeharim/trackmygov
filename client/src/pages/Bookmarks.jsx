import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookmarkApi } from '../api/index.js';
import { useBookmarks } from '../context/BookmarkContext.jsx';
import RepresentativeCard from '../components/RepresentativeCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { BookmarkIcon } from '../components/icons.jsx';

const Bookmarks = () => {
  const { ids } = useBookmarks();
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    bookmarkApi
      .list()
      .then((res) => setReps(res.data.map((b) => b.representative).filter(Boolean)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Keep the list in sync when a bookmark is toggled off from a card.
  useEffect(() => {
    setReps((prev) => prev.filter((r) => ids.has(r._id)));
  }, [ids]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookmarkIcon filled width={22} height={22} className="text-brand-600" />
        <h1 className="text-2xl font-bold text-slate-800">Your Bookmarks</h1>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : reps.length === 0 ? (
        <EmptyState
          icon={<BookmarkIcon width={40} height={40} />}
          title="No bookmarks yet"
          message="Bookmark representatives to keep track of them here."
          action={
            <Link to="/search" className="btn-primary">
              Find representatives
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reps.map((rep) => (
            <RepresentativeCard key={rep._id} rep={rep} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
