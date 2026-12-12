import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import toast from "react-hot-toast";
import { LuArrowLeft, LuWifiOff } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { BackLink } from "../../ui/BackLink";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { FormError } from "../../ui/FormError";
import NotFound from "../../ui/NotFound";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import {
  useCreateMenuItemMutation,
  useGetAdminMenuQuery,
  useGetCategoriesQuery,
  useUpdateMenuItemMutation,
} from "../menu/menuApi";
import {
  IMAGE_HOSTS,
  formFromItem,
  menuItemBody,
  validateMenuItem,
} from "./menuItemRules";

const Form = styled.form`
  display: grid;
  gap: var(--space-4);
  max-width: 36rem;

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
`;

const Pair = styled.div`
  display: grid;
  gap: var(--space-4);

  @media (min-width: 560px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Checks = styled.fieldset`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  border: 0;

  & legend {
    margin-bottom: var(--space-2);
    font-weight: 650;
  }
  & label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 44px;
    cursor: pointer;
  }
  & input {
    width: 20px;
    height: 20px;
    accent-color: var(--color-brand);
  }
`;

const Preview = styled.img`
  width: 100%;
  max-width: 16rem;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-md);
  object-fit: cover;
  background: var(--color-surface-sunk);
`;

const Submit = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
`;

/** Field ids, so the first invalid field can take focus. */
const FIELD_IDS = {
  name: "dish-name",
  categoryId: "dish-category",
  price: "dish-price",
  description: "dish-description",
  imageUrl: "dish-image",
  ingredients: "dish-ingredients",
};

function Back() {
  return (
    <BackLink to="/kitchen/menu">
      <LuArrowLeft size={18} aria-hidden /> Menu
    </BackLink>
  );
}

function MenuItemForm({ item, categories }) {
  const navigate = useNavigate();
  const [create, { isLoading: isCreating }] = useCreateMenuItemMutation();
  const [update, { isLoading: isUpdating }] = useUpdateMenuItemMutation();
  const [form, setForm] = useState(() => formFromItem(item, categories[0]?.id));
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const isSaving = isCreating || isUpdating;

  const set = (field) => (e) =>
    setForm((current) => ({
      ...current,
      [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const errors = validateMenuItem(form);
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }
    const body = menuItemBody(form);
    try {
      if (item) await update({ id: item.id, ...body }).unwrap();
      else await create(body).unwrap();
    } catch (err) {
      if (err?.status === 409) {
        setFieldErrors({ name: "There's already a dish with this name." });
        document.getElementById(FIELD_IDS.name)?.focus();
      } else {
        setError(apiErrorMessage(err));
      }
      return;
    }
    toast.success(item ? `${body.name} saved` : `${body.name} is on the menu`);
    navigate("/kitchen/menu");
  }

  return (
    <Form noValidate onSubmit={handleSubmit}>
      <h1>{item ? `Edit ${item.name}` : "Add a dish"}</h1>
      <Field
        id={FIELD_IDS.name}
        label="Name"
        value={form.name}
        onChange={set("name")}
        autoComplete="off"
        error={fieldErrors.name}
      />
      <Pair>
        <Field
          id={FIELD_IDS.categoryId}
          label="Category"
          as="select"
          value={form.categoryId}
          onChange={set("categoryId")}
          error={fieldErrors.categoryId}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Field>
        <Field
          id={FIELD_IDS.price}
          label="Price in ₹"
          inputMode="decimal"
          value={form.price}
          onChange={set("price")}
          hint="For example 249 or 249.50"
          error={fieldErrors.price}
        />
      </Pair>
      <Field
        id={FIELD_IDS.description}
        label="Description"
        as="textarea"
        rows={3}
        value={form.description}
        onChange={set("description")}
        error={fieldErrors.description}
      />
      <Field
        id={FIELD_IDS.imageUrl}
        label="Photo link"
        type="url"
        inputMode="url"
        value={form.imageUrl}
        onChange={set("imageUrl")}
        hint={`An https link from ${IMAGE_HOSTS.join(" or ")}`}
        error={fieldErrors.imageUrl}
      />
      {form.imageUrl && !fieldErrors.imageUrl && (
        <Preview src={form.imageUrl} alt="Photo preview" />
      )}
      <Field
        id={FIELD_IDS.ingredients}
        label="Ingredients"
        value={form.ingredients}
        onChange={set("ingredients")}
        hint="Separate them with commas"
        error={fieldErrors.ingredients}
      />
      <Checks>
        <legend>Details</legend>
        <label>
          <input type="checkbox" checked={form.isVeg} onChange={set("isVeg")} />
          Vegetarian
        </label>
        <label>
          <input
            type="checkbox"
            checked={form.soldOut}
            onChange={set("soldOut")}
          />
          Sold out
        </label>
      </Checks>
      {error && <FormError role="alert">{error}</FormError>}
      <Submit>
        <Button type="submit" $size="lg" disabled={isSaving}>
          {isSaving ? "Saving…" : item ? "Save changes" : "Add to the menu"}
        </Button>
        <Button
          type="button"
          $variant="ghost"
          $size="lg"
          onClick={() => navigate("/kitchen/menu")}
        >
          Cancel
        </Button>
      </Submit>
    </Form>
  );
}

/** Add a dish (`/kitchen/menu/new`) or edit one (`/kitchen/menu/:id`). */
export default function MenuItemFormPage() {
  const { id } = useParams();
  const menuQuery = useGetAdminMenuQuery();
  const categoriesQuery = useGetCategoriesQuery();

  if (menuQuery.isLoading || categoriesQuery.isLoading) {
    return (
      <>
        <Back />
        <Skeleton $h="24rem" $radius="var(--radius-md)" aria-hidden="true" />
      </>
    );
  }
  if (menuQuery.isError || categoriesQuery.isError) {
    return (
      <>
        <Back />
        <StateMessage
          alert
          icon={<LuWifiOff size={40} aria-hidden />}
          title="We couldn't load this dish"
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
      </>
    );
  }

  const item = id ? menuQuery.data.find((dish) => String(dish.id) === id) : null;
  if (id && !item) return <NotFound title="That dish isn't on the menu" />;

  return (
    <>
      <Back />
      <MenuItemForm
        key={id ?? "new"}
        item={item}
        categories={categoriesQuery.data}
      />
    </>
  );
}
