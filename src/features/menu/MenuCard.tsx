import { Link } from "react-router-dom";
import styled from "styled-components";
import { formatPaise } from "../../utils/money";
import { FavoriteButton } from "../favorites/FavoriteButton";
import { QuantityStepper } from "./QuantityStepper";
import type { MenuItem } from "./types";
import { VegMark } from "./VegMark";

const Card = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 7.5rem;
  grid-template-areas: "info photo";
  gap: var(--space-4);
  padding: var(--space-4) 0;
  border-bottom: 1px dashed var(--color-line);

  /* A 320px phone at default text is 18rem wide; past that, large text would
     squeeze the name beside the 7.5rem photo, so the photo goes on top. */
  @container (max-width: 17rem) {
    grid-template-columns: 1fr;
    grid-template-areas: "photo" "info";
    row-gap: var(--space-5);
  }

  /* Wider screens: photo-led cards in a grid. */
  @media (min-width: 720px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    grid-template-areas: "photo" "info";
    gap: 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-1);
    overflow: hidden;
    transition: box-shadow var(--dur-med) var(--ease-out), transform var(--dur-med) var(--ease-out);

    &:hover {
      box-shadow: var(--shadow-2);
      transform: translateY(-2px);
    }
  }
`;

const Photo = styled.div<{ $soldOut: boolean }>`
  grid-area: photo;
  position: relative;
  align-self: start;

  & img {
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius-md);
    background: var(--color-surface-sunk);
    filter: ${(p) => (p.$soldOut ? "grayscale(1) opacity(0.6)" : "none")};
  }

  @media (min-width: 720px) {
    & img {
      aspect-ratio: 4 / 3;
      border-radius: 0;
    }
  }
`;

/* Phones already say "Sold out" on the photo's action, and the narrow photo
   has no room beside the heart, so the tag is desktop only. */
const SoldOutTag = styled.span`
  display: none;
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-ink);
  color: var(--color-bg);
  font-size: var(--text-xs);
  font-weight: 700;

  @media (min-width: 720px) {
    display: block;
  }
`;

/* Above the stretched name link, so it takes its own taps. */
const Favorite = styled(FavoriteButton)`
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  z-index: 1;
`;

/* On phones the stepper sits on the photo's bottom edge, as food apps do. */
const PhoneAction = styled.div`
  position: absolute;
  left: 50%;
  bottom: calc(-1 * var(--space-4));
  z-index: 1;
  transform: translateX(-50%);

  @media (min-width: 720px) {
    display: none;
  }
`;

const Info = styled.div`
  grid-area: info;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;

  @media (min-width: 720px) {
    padding: var(--space-4);
  }

  & h3 {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-lg);
    font-weight: 700;
  }
  & p {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
`;

/* The name link covers the whole card; the stepper sits above it. */
const NameLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  &:focus-visible {
    outline: none;
  }
  &:focus-visible::after {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
`;

const Foot = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: auto;
  padding-top: var(--space-2);

  & strong {
    font-size: var(--text-lg);
    font-variant-numeric: tabular-nums;
  }
  & > div {
    position: relative;
    z-index: 1;
    display: none;
  }
  @media (min-width: 720px) {
    & > div {
      display: block;
    }
  }
`;

export function MenuCard({ item }: { item: MenuItem }) {
  return (
    <Card>
      <Photo $soldOut={item.soldOut}>
        <img src={item.imageUrl} alt="" loading="lazy" width="400" height="300" />
        {item.soldOut && <SoldOutTag>Sold out</SoldOutTag>}
        <Favorite item={item} />
        <PhoneAction>
          <QuantityStepper item={item} />
        </PhoneAction>
      </Photo>
      <Info>
        <h3>
          <VegMark isVeg={item.isVeg} />
          <NameLink to={`/menu/${item.id}`}>{item.name}</NameLink>
        </h3>
        <p>{item.description}</p>
        <Foot>
          <strong>{formatPaise(item.pricePaise)}</strong>
          <div>
            <QuantityStepper item={item} />
          </div>
        </Foot>
      </Info>
    </Card>
  );
}
