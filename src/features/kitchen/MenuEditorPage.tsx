import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import toast from "react-hot-toast";
import { LuInfo, LuPlus, LuWifiOff } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { useConfirmFocus } from "../../ui/useConfirmFocus";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import { formatPaise } from "../../utils/money";
import {
  useArchiveMenuItemMutation,
  useGetAdminMenuQuery,
  useGetCategoriesQuery,
  useUpdateMenuItemMutation,
} from "../menu/menuApi";
import type { MenuItem } from "../menu/types";
import { VegMark } from "../menu/VegMark";
import { KitchenNav } from "./KitchenNav";

const Head = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
`;

const Banner = styled.p`
  display: flex;
  gap: var(--space-2);
  align-items: flex-start;
  margin-bottom: var(--space-5);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-amber-soft);
  color: var(--color-ink);

  & svg {
    flex: none;
    margin-top: 3px;
    color: var(--color-amber);
  }
`;

const Group = styled.section`
  margin-bottom: var(--space-6);

  & h2 {
    margin-bottom: var(--space-3);
    font-size: var(--text-lg);
    font-weight: 750;
  }
`;

const Rows = styled.ul`
  display: grid;
  gap: var(--space-2);
  list-style: none;
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) auto;
  grid-template-areas:
    "photo info info"
    "photo actions actions";
  align-items: center;
  gap: var(--space-2) var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);

  & img {
    grid-area: photo;
    align-self: start;
    width: 56px;
    height: 56px;
    border-radius: var(--radius-sm);
    object-fit: cover;
    background: var(--color-surface-sunk);
  }

  @media (min-width: 720px) {
    grid-template-columns: 56px minmax(0, 1fr) auto;
    grid-template-areas: "photo info actions";
  }
`;

const Info = styled.div`
  grid-area: info;
  min-width: 0;
  overflow-wrap: anywhere;

  & strong {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-weight: 700;
  }
  & small {
    display: block;
    color: var(--color-ink-muted);
    font-variant-numeric: tabular-nums;
  }
`;

const Actions = styled.div`
  grid-area: actions;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
`;

const SwitchLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  margin-right: auto;
  font-size: var(--text-sm);
  font-weight: 650;
  cursor: pointer;

  @media (min-width: 720px) {
    margin-right: var(--space-2);
  }
`;

/* A native checkbox drawn as a switch, so keyboard and screen readers get a real control. */
const Switch = styled.input.attrs({ type: "checkbox", role: "switch" })`
  appearance: none;
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: var(--radius-pill);
  background: var(--color-line-strong);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);

  &::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--color-surface);
    box-shadow: var(--shadow-1);
    transition: transform var(--dur-fast) var(--ease-out);
  }
  &:checked {
    background: var(--color-danger);
  }
  &:checked::after {
    transform: translateX(18px);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const Confirm = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);

  & p {
    font-weight: 650;
  }
`;

const DangerButton = styled(Button)`
  background: var(--color-danger);
  color: var(--color-on-brand);

  &:hover:not(:disabled) {
    background: var(--color-danger);
    filter: brightness(0.92);
  }
`;

function DishRow({ item }: { item: MenuItem }) {
  const [update, { isLoading: isSaving }] = useUpdateMenuItemMutation();
  const [archive, { isLoading: isRemoving }] = useArchiveMenuItemMutation();
  const [confirming, setConfirming] = useState(false);
  const { keepRef, triggerRef } = useConfirmFocus(confirming);
  const busy = isSaving || isRemoving;

  async function toggleSoldOut() {
    try {
      await update({ id: item.id, soldOut: !item.soldOut }).unwrap();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  }

  async function remove() {
    try {
      await archive(item.id).unwrap();
      toast.success(`${item.name} is off the menu`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
      setConfirming(false);
    }
  }

  return (
    <Row>
      <img src={item.imageUrl} alt="" loading="lazy" />
      <Info>
        <strong>
          <VegMark isVeg={item.isVeg} size={14} />
          {item.name}
        </strong>
        <small>{formatPaise(item.pricePaise)}</small>
      </Info>
      <Actions>
        {confirming ? (
          <Confirm role="group" aria-label={`Remove ${item.name}?`}>
            <p>Remove from the menu?</p>
            <Button
              type="button"
              $variant="ghost"
              $size="sm"
              disabled={busy}
              ref={keepRef}
              onClick={() => setConfirming(false)}
            >
              Keep it
            </Button>
            <DangerButton
              type="button"
              $size="sm"
              disabled={busy}
              onClick={remove}
            >
              Yes, remove
            </DangerButton>
          </Confirm>
        ) : (
          <>
            <SwitchLabel>
              <Switch
                checked={item.soldOut}
                disabled={busy}
                onChange={toggleSoldOut}
                aria-label={`${item.name} sold out`}
              />
              Sold out
            </SwitchLabel>
            <Button
              as={Link}
              to={`/kitchen/menu/${item.id}`}
              $variant="ghost"
              $size="sm"
              aria-label={`Edit ${item.name}`}
            >
              Edit
            </Button>
            <Button
              type="button"
              $variant="quiet"
              $size="sm"
              disabled={busy}
              ref={triggerRef}
              onClick={() => setConfirming(true)}
              aria-label={`Remove ${item.name}`}
            >
              Remove
            </Button>
          </>
        )}
      </Actions>
    </Row>
  );
}

/** Staff menu editor: every live dish by category, with quick sold-out and remove. */
export default function MenuEditorPage() {
  const menuQuery = useGetAdminMenuQuery();
  const categoriesQuery = useGetCategoriesQuery();

  let content: ReactNode;
  if (menuQuery.isLoading || categoriesQuery.isLoading) {
    content = (
      <Rows aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} $h="5rem" $radius="var(--radius-md)" />
        ))}
      </Rows>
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
              menuQuery.refetch();
              categoriesQuery.refetch();
            }}
          >
            Try again
          </Button>
        }
      >
        Check your connection and try again.
      </StateMessage>
    );
  } else {
    // Both have loaded here; the fallbacks only satisfy the types.
    const menu = menuQuery.data ?? [];
    content = (categoriesQuery.data ?? []).map((category) => {
      const dishes = menu.filter(
        (item) => item.categoryId === category.id,
      );
      if (dishes.length === 0) return null;
      return (
        <Group key={category.id} aria-labelledby={`menu-group-${category.id}`}>
          <h2 id={`menu-group-${category.id}`}>{category.name}</h2>
          <Rows>
            {dishes.map((item) => (
              <DishRow key={item.id} item={item} />
            ))}
          </Rows>
        </Group>
      );
    });
  }

  return (
    <>
      <Head>
        <h1>Kitchen</h1>
        <Button as={Link} to="/kitchen/menu/new">
          <LuPlus size={18} aria-hidden /> Add a dish
        </Button>
      </Head>
      <KitchenNav />
      <Banner>
        <LuInfo size={18} aria-hidden />
        Changes are public and reset every hour.
      </Banner>
      {content}
    </>
  );
}
