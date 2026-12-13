import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./ui/Layout";
import NotFound from "./ui/NotFound";
import MenuPage from "./features/menu/MenuPage";
import ItemDetailPage from "./features/menu/ItemDetailPage";
import CartPage from "./features/cart/CartPage";
import CheckoutPage from "./features/orders/CheckoutPage";
import OrdersPage from "./features/orders/OrdersPage";
import OrderPage from "./features/orders/OrderPage";
import LoginPage from "./features/auth/LoginPage";
import SignupPage from "./features/auth/SignupPage";
import RequireAuth from "./features/auth/RequireAuth";
import RequireStaff from "./features/auth/RequireStaff";
import KitchenPage from "./features/kitchen/KitchenPage";
import MenuEditorPage from "./features/kitchen/MenuEditorPage";
import MenuItemFormPage from "./features/kitchen/MenuItemFormPage";

// Created once: a router built inside App would be rebuilt on every render.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // `billPanel` pins the bill beside these pages on wide screens.
      { path: "/", element: <MenuPage />, handle: { billPanel: true } },
      { path: "/menu/:id", element: <ItemDetailPage />, handle: { billPanel: true } },
      { path: "/cart", element: <CartPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
      {
        path: "/checkout",
        element: (
          <RequireAuth>
            <CheckoutPage />
          </RequireAuth>
        ),
      },
      {
        path: "/orders",
        element: (
          <RequireAuth>
            <OrdersPage />
          </RequireAuth>
        ),
      },
      {
        path: "/orders/:id",
        element: (
          <RequireAuth>
            <OrderPage />
          </RequireAuth>
        ),
      },
      {
        path: "/kitchen",
        element: (
          <RequireStaff>
            <KitchenPage />
          </RequireStaff>
        ),
      },
      {
        path: "/kitchen/menu",
        element: (
          <RequireStaff>
            <MenuEditorPage />
          </RequireStaff>
        ),
      },
      {
        path: "/kitchen/menu/new",
        element: (
          <RequireStaff>
            <MenuItemFormPage />
          </RequireStaff>
        ),
      },
      {
        path: "/kitchen/menu/:id",
        element: (
          <RequireStaff>
            <MenuItemFormPage />
          </RequireStaff>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-center"
        gutter={12}
        containerStyle={{ margin: "8px" }}
        toastOptions={{
          success: { duration: 3000 },
          error: { duration: 5000 },
          style: {
            fontSize: "var(--text-md)",
            maxWidth: "30rem",
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-ink)",
            color: "var(--color-bg)",
            boxShadow: "var(--shadow-2)",
          },
        }}
      />
    </>
  );
}

export default App;
