import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const isAdminPortal =
    import.meta.env.VITE_APP_MODE === "admin" ||
    (typeof window !== "undefined" && window.location.port === "5174");

  if (!isAuthenticated) {
    const loginPath =
      isAdminPortal || (allowedRoles?.length === 1 && allowedRoles[0] === "ADMIN")
        ? "/admin/login"
        : "/login";
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user?.role)) {
    return <Navigate to={isAdminPortal ? "/admin/login" : "/dashboard"} replace />;
  }

  return children;
}
