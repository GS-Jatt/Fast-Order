import styled from "styled-components";
import { LuHeart, LuSearch, LuX } from "react-icons/lu";
import type { Category } from "./types";
import { VegMark } from "./VegMark";

/** The menu filters as read from the URL. */
export interface MenuFilterValues {
  category: number | null;
  q: string;
  vegOnly: boolean;
  favoritesOnly: boolean;
}

interface MenuFiltersProps {
  categories: Category[];
  filters: MenuFilterValues;
  showFavorites: boolean;
  searchText: string;
  onSearchText(text: string): void;
  /** Called with only the filters that changed. */
  onChange(patch: Partial<MenuFilterValues>): void;
}

const Bar = styled.div`
  position: sticky;
  top: var(--header-h);
  z-index: 10;
  display: grid;
  gap: var(--space-3);
  margin: 0 calc(-1 * var(--gutter));
  padding: var(--space-3) var(--gutter);
  background: var(--color-bg);
  box-shadow: 0 1px 0 var(--color-line);
`;

const Row = styled.div`
  display: flex;
  gap: var(--space-2);
`;

const Search = styled.form`
  position: relative;
  flex: 1;
  max-width: 32rem;

  & svg {
    position: absolute;
    top: 50%;
    left: var(--space-3);
    transform: translateY(-50%);
    color: var(--color-ink-muted);
    pointer-events: none;
  }
  & input {
    width: 100%;
    min-height: 44px;
    padding: 0 2.75rem;
    border: 1px solid var(--color-line-strong);
    border-radius: var(--radius-pill);
    background: var(--color-surface);
  }
  & input::placeholder {
    color: var(--color-ink-muted);
  }
  & input:focus-visible {
    outline-offset: 0;
    border-color: var(--color-focus);
  }
  & input::-webkit-search-cancel-button {
    display: none;
  }
`;

const ClearSearch = styled.button`
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  cursor: pointer;

  & svg {
    position: static;
    transform: none;
  }
`;

const Chip = styled.button`
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);

  &:hover {
    background: var(--color-surface-sunk);
  }
  &[aria-pressed="true"] {
    border-color: var(--color-ink);
    background: var(--color-ink);
    color: var(--color-bg);
  }
`;

const Chips = styled.div`
  display: flex;
  gap: var(--space-2);
  margin: 0 calc(-1 * var(--gutter));
  padding: 0 var(--gutter);
  overflow-x: auto;
  scrollbar-width: none;
  scroll-padding-inline: var(--gutter);

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Divider = styled.span`
  flex: none;
  width: 1px;
  margin: var(--space-2) var(--space-1);
  background: var(--color-line-strong);
`;

const CategoryGroup = styled.div`
  display: flex;
  gap: var(--space-2);
`;

/**
 * Search box, veg-only and favourites toggles, and category chips; every value
 * lives in the URL. The favourites chip shows only when `showFavorites`.
 */
export function MenuFilters({
  categories,
  filters,
  showFavorites,
  searchText,
  onSearchText,
  onChange,
}: MenuFiltersProps) {
  return (
    <Bar>
      <Row>
        <Search role="search" onSubmit={(e) => e.preventDefault()}>
          <LuSearch size={18} aria-hidden />
          <label className="visually-hidden" htmlFor="menu-search">
            Search the menu
          </label>
          <input
            id="menu-search"
            type="search"
            placeholder="Search dishes"
            autoComplete="off"
            enterKeyHint="search"
            value={searchText}
            onChange={(e) => onSearchText(e.target.value)}
          />
          {searchText && (
            <ClearSearch type="button" aria-label="Clear search" onClick={() => onSearchText("")}>
              <LuX size={18} aria-hidden />
            </ClearSearch>
          )}
        </Search>
      </Row>
      <Chips>
        <Chip
          type="button"
          aria-pressed={filters.vegOnly}
          onClick={() => onChange({ vegOnly: !filters.vegOnly })}
        >
          <VegMark isVeg size={14} decorative /> Veg only
        </Chip>
        {showFavorites && (
          <Chip
            type="button"
            aria-pressed={filters.favoritesOnly}
            onClick={() => onChange({ favoritesOnly: !filters.favoritesOnly })}
          >
            <LuHeart size={16} aria-hidden /> Favourites
          </Chip>
        )}
        <Divider aria-hidden="true" />
        <CategoryGroup role="group" aria-label="Categories">
          <Chip
            type="button"
            aria-pressed={!filters.category}
            onClick={() => onChange({ category: null })}
          >
            All
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.id}
              type="button"
              aria-pressed={filters.category === c.id}
              onClick={() => onChange({ category: c.id })}
            >
              {c.name}
            </Chip>
          ))}
        </CategoryGroup>
      </Chips>
    </Bar>
  );
}
