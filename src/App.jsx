import { RouterProvider, createBrowserRouter } from "react-router-dom";
import Layout from "./ui/Layout";
import MenuPage from "./features/menu/MenuPage";
import ItemDetailPage from "./features/menu/ItemDetailPage";
import { Cart } from "./page/Cart";
import Login from "./page/login";
import { Toaster } from "react-hot-toast";
import Oders from "./page/Oders";
import OrderDetails from "./features/orders/OrderDetails";
import Signup from "./page/signup";
import Checkout from "./page/Checkout";
import RequireAuth from "./features/auth/RequireAuth";
import NotFound from "./ui/NotFound";

function App() {
  const routes = createBrowserRouter([
    {
      element: <Layout />,
      children: [
        { path: "/", element: <MenuPage /> },
        { path: "/menu/:id", element: <ItemDetailPage /> },
        {
          path: "/cart",
          element: <Cart />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        { path: "/signup", element: <Signup /> },

        {
          path: "/checkout",
          element: (
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          ),
        },
        {
          path: "/orders",
          element: (
            <RequireAuth>
              <Oders />
            </RequireAuth>
          ),
        },
        {
          path: "/orders/:id",
          element: (
            <RequireAuth>
              <OrderDetails />
            </RequireAuth>
          ),
        },
        { path: "*", element: <NotFound /> },
      ],
    },
  ]);

  return (
    <>
      <RouterProvider router={routes} />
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
