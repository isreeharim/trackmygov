// Human-friendly labels for the administrative level enum.
export const LEVEL_LABELS = {
  country: 'Country',
  state: 'State',
  district: 'District',
  localBody: 'Local Body',
};

// Tailwind classes for level badges.
export const LEVEL_BADGE = {
  country: 'bg-purple-100 text-purple-700',
  state: 'bg-blue-100 text-blue-700',
  district: 'bg-emerald-100 text-emerald-700',
  localBody: 'bg-amber-100 text-amber-700',
};

export const levelLabel = (level) => LEVEL_LABELS[level] || level;

// Build initials from a name (max 2 letters).
export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

// Compose a readable location string from a populated representative/department.
export const locationLabel = (rec) => {
  if (!rec) return '';
  const parts = [
    rec.localBody?.name,
    rec.district?.name,
    rec.state?.name,
    rec.country?.name,
  ].filter(Boolean);
  return parts.join(', ');
};

export const formatDate = (value) => {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
};
