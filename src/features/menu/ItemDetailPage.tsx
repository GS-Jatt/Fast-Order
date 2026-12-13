import { useParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import styled from "styled-components";
import { LuArrowLeft, LuWifiOff } from "react-icons/lu";
import { Button } from "../../ui/Button";
import NotFound from "../../ui/NotFound";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import { BackLink } from "../../ui/BackLink";
import { formatPaise } from "../../utils/money";
import { useGetCategoriesQuery, useGetMenuItemQuery } from "./menuApi";
import { FavoriteButton } from "../favorites/FavoriteButton";
import { QuantityStepper } from "./QuantityStepper";
import type { Category } from "./types";
import { VegMark } from "./VegMark";

const Layout = styled.article`
  display: grid;
  gap: var(--space-5);

  @media (min-width: 720px) {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: start;
    gap: var(--space-6);
  }
`;

const Photo = styled.img<{ $soldOut: boolean }>`
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius-md);
  background: var(--color-surface-sunk);
  box-shadow: var(--shadow-2);
  filter: ${(p) => (p.$soldOut ? "grayscale(1) opacity(0.6)" : "none")};
`;

const Info = styled.div`
  display: grid;
  gap: var(--space-4);

  & h1 {
    display: flex;
    align-items: baseline;
    gap: var(--space-3);
    font-size: var(--text-display);
    font-weight: 800;
  }
  & > p {
    font-size: var(--text-lg);
    color: var(--color-ink-muted);
  }
`;

const TitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
`;

const Ingredients = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);

  & li {
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-pill);
    background: var(--color-surface-sunk);
    font-size: var(--text-sm);
  }
`;

const Buy = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px dashed var(--color-line-strong);

  & strong {
    font-size: var(--text-2xl);
    font-variant-numeric: tabular-nums;
  }
`;

function capitalise(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Back to the menu, filtered to the dish's category once it is known. */
function Back({ category }: { category?: Category | undefined }) {
  return (
    <BackLink to={category ? `/?category=${category.id}` : "/"}>
      <LuArrowLeft size={18} aria-hidden /> {category ? category.name : "Menu"}
    </BackLink>
  );
}

export default function ItemDetailPage() {
  const { id } = useParams();
  const { data: item, isLoading, isError, error, refetch } = useGetMenuItemQuery(id ?? skipToken);
  const { data: categories = [] } = useGetCategoriesQuery();

  if (isLoading) {
    return (
      <>
        <Back />
        <Layout aria-busy="true">
          <Skeleton $h="20rem" $radius="var(--radius-md)" />
          <Info>
            <Skeleton $w="70%" $h="2.5rem" />
            <Skeleton $h="4rem" />
          </Info>
        </Layout>
      </>
    );
  }
  // The API answers 400 for a non-numeric id and 404 for an unknown one.
  const status = error && "status" in error ? error.status : undefined;
  if (status === 404 || status === 400) {
    return <NotFound title="That dish isn't on the menu" />;
  }
  if (isError) {
    return (
      <>
        <Back />
        <StateMessage
          alert
          icon={<LuWifiOff size={40} aria-hidden />}
          title="We couldn't load this dish"
          action={
            <Button type="button" onClick={refetch}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </StateMessage>
      </>
    );
  }

  // Only a skipped query (no id in the URL) gets here without data.
  if (!item) return null;

  const category = categories.find((c) => c.id === item.categoryId);

  return (
    <>
      <Back category={category} />
      <Layout>
        <Photo src={item.imageUrl} alt={item.name} $soldOut={item.soldOut} width="800" height="600" />
        <Info>
          <TitleRow>
            <h1>
              <VegMark isVeg={item.isVeg} size={20} />
              {item.name}
            </h1>
            <FavoriteButton item={item} />
          </TitleRow>
          <p>{item.description}</p>
          {item.ingredients.length > 0 && (
            <section aria-label="Ingredients">
              <Ingredients role="list">
                {item.ingredients.map((ingredient) => (
                  <li key={ingredient}>{capitalise(ingredient)}</li>
                ))}
              </Ingredients>
            </section>
          )}
          <Buy>
            <strong>{formatPaise(item.pricePaise)}</strong>
            <QuantityStepper item={item} size="lg" addLabel="Add to bill" />
          </Buy>
          {item.soldOut && <p>Sold out for now. Check back later today.</p>}
        </Info>
      </Layout>
    </>
  );
}
