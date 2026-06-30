import { useState } from 'react';
import { SearchIcon } from './icons.jsx';

const SearchBar = ({ value = '', onSubmit, placeholder = 'Search...', autoFocus = false }) => {
  const [text, setText] = useState(value);

  const submit = (e) => {
    e.preventDefault();
    onSubmit?.(text.trim());
  };

  return (
    <form onSubmit={submit} className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        <SearchIcon />
      </span>
      <input
        type="text"
        value={text}
        autoFocus={autoFocus}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="input pl-10 pr-24"
      />
      <button
        type="submit"
        className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 py-1.5"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
