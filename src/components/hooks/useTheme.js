import { useEffect, useState } from "react";

/**
 * Maneja el modo claro y oscuro, este respeta la preferencia del sistema la primera
 * vez, la recuerda en localStorage después, y aplica o quita la clase "dark"
 * en html (que es lo que el globals.css espera con .dark { ... }).
 */
export function useTheme() {
    const [theme, setTheme] = useState(() => {
        if (typeof window === "undefined") return "light";
        const guardado = localStorage.getItem("theme");
        if (guardado === "light" || guardado === "dark") return guardado;
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle("dark", theme === "dark");
        localStorage.setItem("theme", theme);
    }, [theme]);

    function toggleTheme() {
        setTheme((actual) => (actual === "dark" ? "light" : "dark"));
    }

    return { theme, toggleTheme };
}