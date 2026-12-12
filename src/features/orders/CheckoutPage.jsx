import { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import styled from "styled-components";
import toast from "react-hot-toast";
import { LuArrowLeft } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { BackLink } from "../../ui/BackLink";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { formatPaise } from "../../utils/money";
import { selectCurrentUser } from "../auth/authSlice";
import { Bill } from "../cart/Bill";
import { useCart } from "../cart/useCart";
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

const Error = styled.p`
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-weight: 600;
`;

const Summary = styled.div`
  @media (min-width: 900px) {
    position: sticky;
    top: calc(var(--header-h) + var(--space-4));
  }
`;

// Same limits the API enforces; the API's message is shown if they differ.
const PHONE_PATTERN = "\\+?[0-9 \\-]{7,20}";

export default function CheckoutPage() {
  const user = useSelector(selectCurrentUser);
  const { cart, itemCount, isLoading: cartLoading } = useCart();
  const [placeOrder, { isLoading }] = usePlaceOrderMutation();
  const navigate = useNavigate();
  const [deliveryName, setDeliveryName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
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
          <Form onSubmit={handleSubmit}>
            <Field
              id="checkout-name"
              label="Name"
              autoComplete="name"
              required
              maxLength={80}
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
              pattern={PHONE_PATTERN}
              hint="7 to 15 digits. Spaces, dashes and a leading + are fine."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Field
              as="textarea"
              id="checkout-address"
              label="Address"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={300}
              rows={3}
              hint="House, street and area, so the rider can find you."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Field
              as="textarea"
              id="checkout-note"
              label="Note for the kitchen (optional)"
              maxLength={300}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            {error && <Error role="alert">{error}</Error>}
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
