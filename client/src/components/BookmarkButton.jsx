import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useBookmarks } from '../context/BookmarkContext.jsx';
import { BookmarkIcon } from './icons.jsx';

/**
 * Toggles a bookmark for a representative. Redirects to login if anonymous.
 * variant: 'icon' (compact) | 'button' (labelled)
 */
const BookmarkButton = ({ representativeId, variant = 'icon' }) => {
  const { isAuthenticated } = useAuth();
  const { isBookmarked, toggle } = useBookmarks();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const active = isBookmarked(representativeId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setBusy(true);
      await toggle(representativeId);
    } finally {
      setBusy(false);
    }
  };

  if (variant === 'button') {
    return (
      <button
        onClick={handleClick}
        disabled={busy}
        className={active ? 'btn-primary' : 'btn-secondary'}
      >
        <BookmarkIcon filled={active} width={16} height={16} />
        {active ? 'Bookmarked' : 'Bookmark'}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={busy}
      aria-label={active ? 'Remove bookmark' : 'Add bookmark'}
      title={active ? 'Remove bookmark' : 'Add bookmark'}
      className={`rounded-lg p-2 transition-colors ${
        active ? 'text-brand-600 hover:bg-brand-50' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
      }`}
    >
      <BookmarkIcon filled={active} />
    </button>
  );
};

export default BookmarkButton;
