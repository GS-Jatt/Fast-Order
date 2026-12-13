import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import NotFound from "../../ui/NotFound";
import { selectCurrentUser, selectToken } from "./authSlice";
import { loginPathFor } from "./safeNextPath";

/** Staff-only pages. Customers get the 404 page, so the route's existence isn't advertised. */
export default function RequireStaff({ children }: { children: ReactNode }) {
  const token = useSelector(selectToken);
  const user = useSelector(selectCurrentUser);
  const location = useLocation();
  if (!token) return <Navigate to={loginPathFor(location)} replace />;
  if (user?.role !== "staff") return <NotFound />;
  return children;
}
