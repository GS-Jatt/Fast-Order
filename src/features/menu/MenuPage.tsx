import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { LuHeart, LuSearchX, LuWifiOff } from "react-icons/lu";
import { Button } from "../../ui/Button";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import { useFavorites } from "../favorites/useFavorites";
import { MenuCard } from "./MenuCard";
import { MenuFilters, type MenuFilterValues } from "./MenuFilters";
import { MenuHero } from "./MenuHero";
import { useGetCategoriesQuery, useGetMenuQuery } from "./menuApi";
import type { Category, MenuItem } from "./types";
import { useSlowLoad } from "./useSlowLoad";

const SEARCH_DEBOUNCE_MS = 300;

const Grid = styled.ul`
  display: grid;
  list-style: none;
  /* MenuCard stacks its photo when large text leaves the row too narrow. */
  container-type: inline-size;

  @media (min-width: 720px) {
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: var(--space-5);
  }
`;

const Section = styled.section`
  margin-top: var(--space-6);
  scroll-margin-top: calc(var(--header-h) + 8rem);

  & h2 {
    margin-bottom: var(--space-2);
    font-size: var(--text-2xl);
    font-weight: 800;
  }
  @media (min-width: 720px) {
    & h2 {
      margin-bottom: var(--space-4);
    }
  }
`;

const SlowNote = styled.p`
  margin-top: var(--space-5);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-amber-soft);
  color: var(--color-ink);

  & strong {
    color: var(--color-amber);
  }
`;

const SkeletonCard = styled.li`
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4) 0;
`;

/** Reads the menu filters from the URL: ?category=<id>&q=<text>&veg=1&fav=1. */
function readFilters(params: URLSearchParams): MenuFilterValues {
  return {
    category: Number(params.get("category")) || null,
    q: params.get("q")?.trim() ?? "",
    vegOnly: params.get("veg") === "1",
    favoritesOnly: params.get("fav") === "1",
  };
}

/** Groups items under their category, in the menu's category order. */
function groupByCategory(categories: Category[], items: MenuItem[]) {
  return categories
    .map((category) => ({ category, items: items.filter((i) => i.categoryId === category.id) }))
    .filter((group) => group.items.length > 0);
}

function LoadingGrid() {
  return (
    <Grid aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <SkeletonCard key={i}>
          <Skeleton $h="10rem" $radius="var(--radius-md)" />
          <Skeleton $w="60%" $h="1.25rem" />
          <Skeleton $w="90%" />
        </SkeletonCard>
      ))}
    </Grid>
  );
}

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const [searchText, setSearchText] = useState(filters.q);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const categoriesQuery = useGetCategoriesQuery();
  // Same args shape as the unfiltered query, so "no filters" shares its cache entry.
  const menuQuery = useGetMenuQuery({
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.q ? { q: filters.q } : {}),
  });
  const allItemsQuery = useGetMenuQuery({});
  const favorites = useFavorites();
  const isLoading =
    menuQuery.isLoading ||
    categoriesQuery.isLoading ||
    (filters.favoritesOnly && favorites.isLoading);
  const isSlow = useSlowLoad(isLoading);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  /** Applies a filter change to the URL; null, "" and false remove the param. */
  function updateParams(patch: Partial<MenuFilterValues>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        const set = (key: string, value: string | number | null) =>
          value ? next.set(key, String(value)) : next.delete(key);
        if (patch.category !== undefined) set("category", patch.category);
        if (patch.q !== undefined) set("q", patch.q.trim());
        if (patch.vegOnly !== undefined) set("veg", patch.vegOnly ? "1" : null);
        if (patch.favoritesOnly !== undefined)
          set("fav", patch.favoritesOnly ? "1" : null);
        return next;
      },
      { replace: true },
    );
  }

  function handleSearchText(text: string) {
    setSearchText(text);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParams({ q: text }), SEARCH_DEBOUNCE_MS);
  }

  function clearFilters() {
    clearTimeout(searchTimer.current);
    setSearchText("");
    setParams({}, { replace: true });
  }

  const categories = categoriesQuery.data ?? [];
  // Signed out, the favourites filter has nothing to match, so it is ignored.
  const favoritesOnly = filters.favoritesOnly && favorites.isSignedIn;
  const items = (menuQuery.data ?? []).filter(
    (item) =>
      (!filters.vegOnly || item.isVeg) &&
      (!favoritesOnly || favorites.ids.has(item.id)),
  );
  const heroPhotos = groupByCategory(categories, allItemsQuery.data ?? [])
    .slice(0, 3)
    .flatMap((group) => group.items[0]?.imageUrl ?? []);

  let content;
  if (isLoading) {
    content = (
      <>
        {isSlow && (
          <SlowNote role="status">
            <strong>Waking up the kitchen…</strong> The demo server sleeps when nobody is using it, so
            the first load can take up to a minute.
          </SlowNote>
        )}
        <Section>
          <LoadingGrid />
        </Section>
      </>
    );
  } else if (menuQuery.isError || categoriesQuery.isError) {
    content = (
      <StateMessage
        alert
        icon={<LuWifiOff size={40} aria-hidden />}
        title="We couldn't load the menu"
        action={
          <Button
            type="button"
            onClick={() => {
              categoriesQuery.refetch();
              menuQuery.refetch();
            }}
          >
            Try again
          </Button>
        }
      >
        Check your connection. If the demo server was asleep, a second try usually works.
      </StateMessage>
    );
  } else if (items.length === 0 && favoritesOnly && favorites.ids.size === 0) {
    content = (
      <StateMessage
        icon={<LuHeart size={40} aria-hidden />}
        title="No favourites yet"
        action={
          <Button
            type="button"
            $variant="ghost"
            onClick={() => updateParams({ favoritesOnly: false })}
          >
            Show the whole menu
          </Button>
        }
      >
        Tap the heart on any dish to save it here.
      </StateMessage>
    );
  } else if (items.length === 0) {
    content = (
      <StateMessage
        icon={<LuSearchX size={40} aria-hidden />}
        title={filters.q ? `Nothing matches “${filters.q}”` : "Nothing matches these filters"}
        action={
          <Button type="button" $variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        }
      >
        Try another dish or ingredient, or show the whole menu.
      </StateMessage>
    );
  } else {
    content = groupByCategory(categories, items).map(({ category, items: group }) => (
      <Section key={category.id} aria-labelledby={`category-${category.id}`}>
        <h2 id={`category-${category.id}`}>{category.name}</h2>
        <Grid>
          {group.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </Grid>
      </Section>
    ));
  }

  return (
    <>
      <MenuHero photos={heroPhotos} />
      <MenuFilters
        categories={categories}
        filters={filters}
        showFavorites={favorites.isSignedIn}
        searchText={searchText}
        onSearchText={handleSearchText}
        onChange={updateParams}
      />
      {content}
    </>
  );
}
