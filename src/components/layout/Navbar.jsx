import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Menu,
    X,
    User,
    LogOut,
    Sun,
    Moon,
    LogIn,
    UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import { Logo } from "@/components/brand/Logo";

export function Navbar() {
    const { user, isAuthenticated, hasRole, logout } = useAuth();
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [perfilAbierto, setPerfilAbierto] = useState(false);
    const [conScroll, setConScroll] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        function onScroll() {
            setConScroll(window.scrollY > 8);
        }
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const toggleDarkMode = () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        if (newMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    };

    useEffect(() => {
        const isDark = document.documentElement.classList.contains("dark") ||
            localStorage.getItem("theme") === "dark";
        setIsDarkMode(isDark);
    }, []);

    function handleLogout() {
        logout();
        setPerfilAbierto(false);
        setMenuAbierto(false);
        navigate("/");
    }

    const links = [
        { to: "/", label: "Inicio", show: "public" },
        { to: "/services-page", label: "Servicios", show: "public" },
        { to: "/mis-citas", label: "Mis citas", show: [ROLES.CLIENTE, ROLES.EMPLEADO, ROLES.ADMIN] },
        { to: "/empleado", label: "Mi espacio", show: [ROLES.EMPLEADO] },
        { to: "/admin", label: "Administración", show: [ROLES.ADMIN] },
    ];

    function puedeVer(show) {
        if (show === "public") return true;
        if (!isAuthenticated) return false;
        return hasRole(...show);
    }

    const linksVisibles = links.filter((link) => puedeVer(link.show));

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-300 ${
                conScroll
                    ? "bg-background/40 backdrop-blur-lg border-b border-border shadow-sm"
                    : "bg-background/10 backdrop-blur-md border-b border-transparent"
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 h-18 py-3 relative flex items-center justify-between">
                
                {/* ZONA IZQUIERDA, Logo */}
                <div className="flex items-center gap-4 shrink-0 z-10">
                    <Link to="/" className="flex items-center gap-2 text-foreground">
                        <Logo markClassName="h-9 w-9 transition-transform duration-300 hover:-rotate-6" />
                    </Link>
                </div>

                {/* Navegación */}
                <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
                    {linksVisibles.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                `group relative px-4 py-2 text-sm font-medium tracking-wide transition-colors ${
                                    isActive ? "text-primary" : "text-foreground/70 hover:text-foreground"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {link.label}
                                    <span
                                        className={`absolute left-4 right-4 -bottom-0.5 h-0.5 rounded-full bg-primary origin-left transition-transform duration-300 ${
                                            isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                                        }`}
                                    />
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Zona derecha con modo oscuro y avatar siempre visible */}
                <div className="hidden md:flex items-center gap-3 shrink-0 z-10">
                    {/* Botón de Modo Oscuro */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleDarkMode}
                        className="rounded-full w-9 h-9"
                        aria-label="Cambiar modo oscuro"
                    >
                        {isDarkMode ? (
                            <Sun className="h-4 w-4 text-amber-400 transition-transform hover:rotate-45" />
                        ) : (
                            <Moon className="h-4 w-4 text-slate-700 transition-transform hover:-rotate-12" />
                        )}
                    </Button>

                    {/* Avatar y Menú Desplegable */}
                    <div className="relative">
                        <img
                            id="avatarButton"
                            type="button"
                            onClick={() => setPerfilAbierto((v) => !v)}
                            className="w-10 h-10 rounded-full cursor-pointer object-cover border-2 border-primary/20 hover:border-primary transition-all"
                            src={isAuthenticated && user?.avatar ? user.avatar : "https://tableconvert.com/images/avatar.png"}
                            alt="User dropdown"
                        />

                        {/* Dropdown menu */}
                        {perfilAbierto && (
                            <div
                                id="userDropdown"
                                className="absolute right-0 mt-2 z-10 bg-card border border-border rounded-lg shadow-lg w-48 animate-in fade-in slide-in-from-top-2 duration-150"
                            >
                                {isAuthenticated ? (
                                    <>
                                        <div className="px-4 py-3 border-b border-border text-sm text-foreground">
                                            <div className="font-medium truncate">{user?.nombre || "Usuario"}</div>
                                            <div className="truncate text-xs text-muted-foreground">{user?.correo || "correo@ejemplo.com"}</div>
                                        </div>
                                        <ul className="p-2 text-sm text-foreground font-medium space-y-1" aria-labelledby="avatarButton">
                                            <li>
                                                <Link
                                                    to="/perfil"
                                                    onClick={() => setPerfilAbierto(false)}
                                                    className="block w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors"
                                                >
                                                    Mi perfil
                                                </Link>
                                            </li>
                                            {hasRole(ROLES.ADMIN) && (
                                                <li>
                                                    <Link
                                                        to="/admin"
                                                        onClick={() => setPerfilAbierto(false)}
                                                        className="block w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors"
                                                    >
                                                        Panel admin
                                                    </Link>
                                                </li>
                                            )}
                                            {hasRole(ROLES.EMPLEADO) && (
                                                <li>
                                                    <Link
                                                        to="/empleado"
                                                        onClick={() => setPerfilAbierto(false)}
                                                        className="block w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors"
                                                    >
                                                        Mi espacio
                                                    </Link>
                                                </li>
                                            )}
                                            <li>
                                                <Link
                                                    to="/mis-citas"
                                                    onClick={() => setPerfilAbierto(false)}
                                                    className="block w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors"
                                                >
                                                    Mis citas
                                                </Link>
                                            </li>
                                            <li>
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full text-left p-2 hover:bg-destructive/10 text-destructive rounded-md transition-colors flex items-center gap-2"
                                                >
                                                    <LogOut className="h-4 w-4" /> Cerrar sesión
                                                </button>
                                            </li>
                                        </ul>
                                    </>
                                ) : (
                                    <ul className="p-2 text-sm text-foreground font-medium space-y-1" aria-labelledby="avatarButton">
                                        <li>
                                            <Link
                                                to="/login"
                                                onClick={() => setPerfilAbierto(false)}
                                                className="flex items-center gap-2 w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors"
                                            >
                                                <LogIn className="h-4 w-4" /> Iniciar sesión
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                to="/registro"
                                                onClick={() => setPerfilAbierto(false)}
                                                className="flex items-center gap-2 w-full p-2 hover:bg-muted hover:text-foreground rounded-md transition-colors text-primary font-semibold"
                                            >
                                                <UserPlus className="h-4 w-4" /> Registrarse
                                            </Link>
                                        </li>
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Controles móviles derechos */}
                <div className="flex md:hidden items-center gap-2 z-10">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleDarkMode}
                        className="rounded-full w-9 h-9"
                    >
                        {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                    </Button>

                    <button
                        onClick={() => setMenuAbierto((v) => !v)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Abrir menú"
                    >
                        <span className="relative block h-5 w-5">
                            <Menu
                                className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                                    menuAbierto ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
                                }`}
                            />
                            <X
                                className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                                    menuAbierto ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
                                }`}
                            />
                        </span>
                    </button>
                </div>
            </div>

            {/* Menú móvil desplegable */}
            <div
                className={`md:hidden overflow-hidden border-t border-border bg-background transition-[max-height,opacity] duration-300 ease-in-out ${
                    menuAbierto ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
                }`}
            >
                <nav className="flex flex-col px-6 py-4 gap-1">
                    {linksVisibles.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            onClick={() => setMenuAbierto(false)}
                            className={({ isActive }) =>
                                `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-foreground/80 hover:bg-muted"
                                }`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}

                    <div className="h-px bg-border my-2" />

                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/perfil"
                                onClick={() => setMenuAbierto(false)}
                                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/80 hover:bg-muted transition-colors"
                            >
                                <User className="h-4 w-4" /> Mi perfil ({user?.nombre})
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 text-left transition-colors"
                            >
                                <LogOut className="h-4 w-4" /> Cerrar sesión
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col gap-2 pt-1">
                            <Button asChild variant="outline" className="rounded-full">
                                <Link to="/login" onClick={() => setMenuAbierto(false)}>
                                    Iniciar sesión
                                </Link>
                            </Button>
                            <Button asChild className="rounded-full">
                                <Link to="/registro" onClick={() => setMenuAbierto(false)}>
                                    Registrarse
                                </Link>
                            </Button>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    );
}