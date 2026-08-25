import { useEffect, useState } from "react";
import { useAuth } from "@/components/context/AuthContext";
import { listarEmpleados } from "@/components/services/empleadosService";

/**
 * Resuelve el registro de empleado asociado al usuario autenticado.
 * El API no expone /empleados/me, por lo que se busca en el catálogo
 * por usuarioId y, como respaldo, por correo.
 */
export function useEmpleadoActual() {
    const { user, loading: cargandoSesion, isAuthenticated } = useAuth();
    const [empleado, setEmpleado] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (cargandoSesion) return;
        if (!isAuthenticated || !user) {
            setEmpleado(null);
            setLoading(false);
            return;
        }
        let vigente = true;
        setLoading(true);
        setError("");
        listarEmpleados()
            .then((lista) => {
                if (!vigente) return;
                const listaSegura = Array.isArray(lista) ? lista : [];
                const propio =
                    listaSegura.find((e) => e.usuarioId === user.id) ??
                    listaSegura.find(
                        (e) =>
                            e.usuario?.correo?.toLowerCase() === user.correo?.toLowerCase() ||
                            e.correo?.toLowerCase() === user.correo?.toLowerCase()
                    ) ??
                    null;
                setEmpleado(propio);
            })
            .catch((err) => {
                if (!vigente) return;
                setEmpleado(null);
                setError(err.message || "No se pudo cargar tu perfil de empleado.");
            })
            .finally(() => {
                if (vigente) setLoading(false);
            });
        return () => {
            vigente = false;
        };
    }, [cargandoSesion, isAuthenticated, user]);

    return { empleado, loading, error };
}
