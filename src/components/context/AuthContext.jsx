import { createContext, useContext, useEffect, useState } from "react";
import {
    login as loginRequest,
    getUsuarioAutenticado,
} from "@/components/services/authService";
import { getRoles } from "@/components/services/rolesService";

export const ROLES = {
    ADMIN: "Administrador",
    EMPLEADO: "Empleado",
    CLIENTE: "Cliente",
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function cargarSesion() {
            // Catálogo de roles: siempre desde el API (nunca almacenado localmente).
            try {
                const catalogo = await getRoles();
                setRoles(catalogo);
            } catch {
                setRoles([]);
            }

            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const data = await getUsuarioAutenticado(token);
                setUser(data.user ?? data);
            } catch {
                localStorage.removeItem("token");
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }
        cargarSesion();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function login(correo, password) {
        const data = await loginRequest(correo, password);
        const nuevoToken = data.token;
        localStorage.setItem("token", nuevoToken);
        setToken(nuevoToken);

        // El login solo devuelve el token, así que pedimos el perfil aparte
        const perfil = await getUsuarioAutenticado(nuevoToken);
        const usuario = perfil.user ?? perfil;
        setUser(usuario);

        // Refrescamos el catálogo de roles por si cambió en el API
        getRoles()
            .then(setRoles)
            .catch(() => {});

        return usuario;
    }

    function logout() {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    }

    // Resuelve el nombre del rol del usuario usando el catálogo obtenido del API.
    // Soporta user.rol como objeto ({ id, nombre }), como string o un rolId plano.
    function resolverRolNombre(usuario) {
        if (!usuario) return null;
        const rolId = usuario.rolId ?? usuario.rol?.id;
        if (roles.length > 0 && rolId != null) {
            const desdeCatalogo = roles.find((r) => r.id === rolId)?.nombre;
            if (desdeCatalogo) return desdeCatalogo;
        }
        return usuario.rol?.nombre ?? usuario.rol ?? null;
    }

    function hasRole(...rolesSolicitados) {
        if (!user) return false;
        const rolActual = resolverRolNombre(user);
        return rolesSolicitados.includes(rolActual);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                roles,
                loading,
                login,
                logout,
                hasRole,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    return ctx;
}
