import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/context/AuthContext";

/**
 * Envuelve rutas que requieren sesión iniciada, y opcionalmente
 * restringe por rol.
 *
 * <ProtectedRoute roles={["Administrador"]}>
 *   <AdminPage />
 * </ProtectedRoute>
 */
export function ProtectedRoute({ children, roles }) {
    const { user, loading, hasRole } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (roles && roles.length > 0 && !hasRole(...roles)) {
        return <Navigate to="/" replace />;
    }

    return children;
}