import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search', onSubmit, autoFocus }) {
  return (
    <form
      className="searchbar"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
    >
      <Search />
      <input className="input" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} autoFocus={autoFocus} />
      {value && (
        <button type="button" className="icon-btn clear" onClick={() => onChange('')} aria-label="Clear search">
          <X />
        </button>
      )}
    </form>
  );
}
