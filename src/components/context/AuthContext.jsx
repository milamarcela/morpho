import { createContext, useContext, useEffect, useState } from "react";
import { login as loginRequest, getUsuarioAutenticado } from "@/components/services/authService";

export const ROLES = {
    ADMIN: "Administrador",
    EMPLEADO: "Empleado",
    CLIENTE: "Cliente",
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function cargarSesion() {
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

    async function login(email, password) {
        const data = await loginRequest(email, password);
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setUser(data.user);
        return data.user;
    }

    function logout() {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    }

    function hasRole(...roles) {
        if (!user) return false;
        return roles.includes(user.rol);
    }

    return (
        <AuthContext.Provider
            value={{ user, token, loading, login, logout, hasRole, isAuthenticated: !!user }}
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