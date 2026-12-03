'use client';

import { Search, X } from 'lucide-react';

export function FormFilter({
  query,
  onQueryChange,
  placeholder = 'Buscar…',
}: {
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
}) {
  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className="relative w-full sm:max-w-xs"
    >
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-9 pr-9 text-sm outline-none focus:border-[#d71920]"
      />
      {query && (
        <button
          type="button"
          aria-label="Limpiar filtro"
          onClick={() => onQueryChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--muted-foreground)] hover:text-[#d71920]"
        >
          <X size={15} />
        </button>
      )}
    </form>
  );
}
