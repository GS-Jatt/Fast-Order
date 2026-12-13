import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import styled from "styled-components";
import toast from "react-hot-toast";
import { LuArrowLeft } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { useAppSelector } from "../../app/hooks";
import { BackLink } from "../../ui/BackLink";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { FormError } from "../../ui/FormError";
import { formatPaise } from "../../utils/money";
import type { FormErrors } from "../auth/accountRules";
import { selectCurrentUser } from "../auth/authSlice";
import { Bill } from "../cart/Bill";
import { useCart } from "../cart/useCart";
import {
  ADDRESS_MAX_CHARS,
  NAME_MAX_CHARS,
  NOTE_MAX_CHARS,
  PHONE_MAX_DIGITS,
  PHONE_MIN_DIGITS,
  validateDelivery,
  type DeliveryForm,
} from "./deliveryRules";
import { usePlaceOrderMutation } from "./ordersApi";

const Layout = styled.div`
  display: grid;
  gap: var(--space-6);

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1fr) var(--panel-w);
    align-items: start;
  }

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
    margin-bottom: var(--space-4);
  }
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-4);
  max-width: 36rem;
`;

const DemoNote = styled.p`
  margin-top: calc(-1 * var(--space-2));
  margin-bottom: var(--space-4);
  color: var(--color-ink-muted);
`;

const Summary = styled.div`
  @media (min-width: 900px) {
    position: sticky;
    top: calc(var(--header-h) + var(--space-4));
  }
`;

// Filled in for demo accounts so a visitor can order in a few taps.
const DEMO_DELIVERY = {
  phone: "+91 90000 00000",
  address: "12 Demo Street, Indiranagar, Bengaluru",
};

// In form order, so the first invalid field gets focus.
const FIELD_IDS: Record<keyof DeliveryForm, string> = {
  deliveryName: "checkout-name",
  phone: "checkout-phone",
  address: "checkout-address",
  note: "checkout-note",
};

export default function CheckoutPage() {
  const user = useAppSelector(selectCurrentUser);
  const { cart, itemCount, isLoading: cartLoading } = useCart();
  const [placeOrder, { isLoading }] = usePlaceOrderMutation();
  const navigate = useNavigate();
  const [deliveryName, setDeliveryName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.isDemo ? DEMO_DELIVERY.phone : "");
  const [address, setAddress] = useState(
    user?.isDemo ? DEMO_DELIVERY.address : "",
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors<DeliveryForm>>({});
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const errors = validateDelivery({ deliveryName, phone, address, note });
    setFieldErrors(errors);
    const firstInvalid = Object.entries(FIELD_IDS).find(([field]) => field in errors);
    if (firstInvalid) {
      document.getElementById(firstInvalid[1])?.focus();
      return;
    }
    try {
      const order = await placeOrder({
        deliveryName,
        phone,
        address,
        note: note || undefined,
      }).unwrap();
      toast.success("Order placed");
      setPlacedOrderId(order.id);
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  if (cartLoading) return null;
  if (!itemCount && !placedOrderId) return <Navigate to="/cart" replace />;

  return (
    <>
      <BackLink to="/cart">
        <LuArrowLeft size={18} aria-hidden /> Bill
      </BackLink>
      <Layout>
        <div>
          <h1>Where should we deliver?</h1>
          {user?.isDemo && (
            <DemoNote>Demo order: no need for real details.</DemoNote>
          )}
          <Form noValidate onSubmit={handleSubmit}>
            <Field
              id="checkout-name"
              label="Name"
              autoComplete="name"
              required
              maxLength={NAME_MAX_CHARS}
              error={fieldErrors.deliveryName}
              value={deliveryName}
              onChange={(e) => setDeliveryName(e.target.value)}
            />
            <Field
              id="checkout-phone"
              label="Phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              hint={`${PHONE_MIN_DIGITS} to ${PHONE_MAX_DIGITS} digits. Spaces, dashes and a leading + are fine.`}
              error={fieldErrors.phone}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Field
              as="textarea"
              id="checkout-address"
              label="Address"
              autoComplete="street-address"
              required
              maxLength={ADDRESS_MAX_CHARS}
              rows={3}
              hint="House, street and area, so the rider can find you."
              error={fieldErrors.address}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Field
              as="textarea"
              id="checkout-note"
              label="Note for the kitchen (optional)"
              maxLength={NOTE_MAX_CHARS}
              rows={2}
              error={fieldErrors.note}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            {error && <FormError role="alert">{error}</FormError>}
            <Button type="submit" $size="lg" $block disabled={isLoading}>
              {isLoading
                ? "Placing order…"
                : `Place order · ${formatPaise(cart.totalPaise)}`}
            </Button>
          </Form>
        </div>
        <Summary>
          <Bill readOnly />
        </Summary>
      </Layout>
    </>
  );
}
