import { useEffect, useState } from "react";
import { Moon, Sun, Menu, Search, Heart, User, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLink, Link } from "react-router-dom";

export function Navbar() {
    const [darkMode, setDarkMode] = useState(true);
    
    const linkClass = ({ isActive }) =>
        isActive
            ? "text-primary font-semibold"
            : "rounded-full px-4 text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all";

    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
    }, [darkMode]);

    function toggleTheme() {
        setDarkMode((prev) => !prev);
    }

    return (
        <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                
                {/* ZONA IZQUIERDA: Menú desplegable y Buscador estilo editorial */}
                <div className="flex items-center gap-6 text-xs uppercase tracking-[0.2em] font-light text-foreground">
                    <button className="flex items-center gap-2 hover:opacity-75 transition-opacity">
                        <Menu className="h-4 w-4" /> Menu
                    </button>
                    <button className="hidden md:flex items-center gap-2 hover:opacity-75 transition-opacity">
                        <Search className="h-4 w-4" /> Search
                    </button>
                </div>

                {/* ZONA CENTRAL: Logotipo de Marca Minimalista */}
                <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <h1 className="text-lg md:text-xl font-semibold tracking-[0.3em] uppercase text-foreground">
                        Morpho <span className="text-primary font-light">Studio</span>
                    </h1>
                </div>

                {/* Rutas internas de navegación */}
                <div className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-card/70 p-1 shadow-sm">
                    <NavLink to="/" className={linkClass}>
                        Inicio
                    </NavLink>
                    <NavLink to="/events" className={linkClass}>
                        Especialidades
                    </NavLink>
                    <NavLink to="/create" className={linkClass}>
                        Crear cita
                    </NavLink>
                </div>

                {/* ZONA DERECHA: Utilidades de Lujo */}
                <div className="flex items-center gap-5 text-sm">
                    <button className="hover:opacity-75 transition-opacity" aria-label="Favoritos">
                        <Heart className="h-4 w-4" />
                    </button>

                    {/* Enlace de Perfil hacia el panel de administración corregido */}
                    <Link to="/admin" className="hover:opacity-75 transition-opacity flex items-center" aria-label="Panel de Administrador">
                        <User className="h-4 w-4" />
                    </Link>

                    <button className="relative hover:opacity-75 transition-opacity" aria-label="Carrito">
                        <ShoppingBag className="h-4 w-4" />
                        <span className="absolute -top-1 -right-2 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                            0
                        </span>
                    </button>

                    {/* Botón de Cambio de Tema */}
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label="Cambiar tema"
                        className="rounded-full border-border bg-background hover:bg-accent hover:text-accent-foreground h-8 w-8"
                    >
                        {darkMode ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                    </Button>
                </div>

            </nav>
        </header>
    );
}