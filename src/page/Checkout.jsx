import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useNavigate } from "react-router-dom";
import styled from "styled-components";
import toast from "react-hot-toast";
import { apiErrorMessage } from "../app/api";
import { selectCurrentUser } from "../features/auth/authSlice";
import { useCart } from "../features/cart/useCart";
import { usePlaceOrderMutation } from "../features/orders/ordersApi";
import { Button } from "../ui/Button";
import { formatPaise } from "../utils/money";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 10px;

  & a {
    font-weight: 700;
    color: #245ea0;
    text-decoration: none;
    margin-bottom: 10px;
  }
  & label {
    font-weight: 700;
    margin-top: 12px;
  }
  & input,
  & textarea {
    padding: 12px 15px;
    border-radius: 8px;
    border: 1px solid #696464;
    font: inherit;
  }
  & [role="alert"] {
    color: #b3261e;
    margin-top: 12px;
  }
  & button {
    margin-top: 20px;
    height: 48px;
  }
`;

// Same limits the API enforces; the API's message is shown if they differ.
const PHONE_PATTERN = "\\+?[0-9 \\-]{7,20}";

export default function Checkout() {
  const user = useSelector(selectCurrentUser);
  const { cart, itemCount } = useCart();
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

  if (!itemCount && !placedOrderId) return <Navigate to="/cart" replace />;

  return (
    <Form onSubmit={handleSubmit}>
      <Link to="/cart">&larr; Back to cart</Link>
      <h2>Delivery details</h2>

      <label htmlFor="checkout-name">Name</label>
      <input
        id="checkout-name"
        autoComplete="name"
        required
        maxLength={80}
        value={deliveryName}
        onChange={(e) => setDeliveryName(e.target.value)}
      />

      <label htmlFor="checkout-phone">Phone</label>
      <input
        id="checkout-phone"
        type="tel"
        autoComplete="tel"
        required
        pattern={PHONE_PATTERN}
        title="7 to 15 digits; spaces, dashes and a leading + are fine"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <label htmlFor="checkout-address">Address</label>
      <textarea
        id="checkout-address"
        autoComplete="street-address"
        required
        minLength={5}
        maxLength={300}
        rows={3}
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <label htmlFor="checkout-note">Note for the kitchen (optional)</label>
      <textarea
        id="checkout-note"
        maxLength={300}
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={isLoading}>
        {isLoading
          ? "Placing order…"
          : `Place order · ${formatPaise(cart.totalPaise)}`}
      </Button>
    </Form>
  );
}
