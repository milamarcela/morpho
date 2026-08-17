import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, X } from "lucide-react";

/**
 * Vive en el layout (App.jsx), así que se muestra sin importar a qué
 * página aterrices después del login. Lee el state de navegación que
 * manda LoginForm, lo muestra unos segundos y lo limpia del history
 * para que no reaparezca si el usuario navega con atrás/adelante.
 */
export function LoginToast() {
    const location = useLocation();
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);
    const [datos, setDatos] = useState(null);

    useEffect(() => {
        if (location.state?.loginExitoso) {
            setDatos({ nombre: location.state.nombre, rol: location.state.rol });
            setVisible(true);

            // Limpia el state para que no vuelva a aparecer al navegar
            navigate(location.pathname, { replace: true, state: {} });

            const timer = setTimeout(() => setVisible(false), 4500);
            return () => clearTimeout(timer);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.state]);

    if (!visible || !datos) return null;

    return (
        <div className="fixed top-20 right-4 z-[60] w-full max-w-sm animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card shadow-lg p-4">
                <span className="h-8 w-8 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4.5 w-4.5 text-secondary-foreground" />
                </span>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                        ¡Bienvenido{datos.nombre ? `, ${datos.nombre}` : ""}!
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Sesión iniciada como <span className="font-medium">{datos.rol}</span>.
                    </p>
                </div>
                <button
                    onClick={() => setVisible(false)}
                    className="text-muted-foreground hover:text-foreground p-1 rounded-lg shrink-0"
                    aria-label="Cerrar"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}