import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { selectToken } from "./authSlice";
import { loginPathFor } from "./safeNextPath";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const token = useSelector(selectToken);
  const location = useLocation();
  if (!token) return <Navigate to={loginPathFor(location)} replace />;
  return children;
}
