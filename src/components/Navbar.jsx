import { useState } from "react";
import { Menu, X, Heart, User, ShoppingBag, Sun } from "lucide-react";

export function Navbar({ userRole = "Cliente" }) {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        console.log("¡Menú alternado! Nuevo estado:", !isOpen);
        setIsOpen(!isOpen);
    };

    return (
        <>
            {/* Barra de navegación superior */}
            <header className="w-full flex items-center justify-between px-6 py-4 bg-black text-white relative z-50 border-b border-neutral-800">

                {/* Botón de Menú (Conectado al estado) */}
                <button
                    onClick={toggleMenu}
                    className="flex items-center gap-2 text-sm uppercase tracking-widest hover:text-neutral-300 transition-colors cursor-pointer"
                >
                    {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>

                {/* Logo central */}
                <div className="text-xl font-bold tracking-widest">
                    MORPHO <span className="font-light">STUDIO</span>
                </div>

                {/* Iconos de la derecha (Favoritos, Usuario, Carrito, Tema) */}
                <div className="flex items-center gap-5 text-neutral-300">
                    <Heart className="h-5 w-5 cursor-pointer hover:text-white" />
                    <User className="h-5 w-5 cursor-pointer hover:text-white" />
                    <div className="flex items-center gap-1 cursor-pointer hover:text-white">
                        <ShoppingBag className="h-5 w-5" />
                        <span className="text-xs bg-white text-black rounded-full px-1.5 py-0.2 font-bold">0</span>
                    </div>
                    <Sun className="h-5 w-5 cursor-pointer hover:text-white" />
                </div>
            </header>

            {/* Menú Desplegable / Panel Lateral tipo Drawer */}
            {isOpen && (
                <div className="absolute top-16 left-0 w-full md:w-80 h-[calc(100vh-4rem)] bg-black text-white border-r border-neutral-800 shadow-2xl p-6 flex flex-col gap-6 z-40 transition-all duration-300">
                    <div className="text-xs uppercase tracking-widest text-neutral-500 font-semibold">
                        Navegación Principal
                    </div>

                    <nav className="flex flex-col gap-4 text-lg">
                        <a href="/" onClick={() => setIsOpen(false)} className="hover:text-neutral-400 transition-colors">
                            Inicio
                        </a>
                        <a href="/citas" onClick={() => setIsOpen(false)} className="hover:text-neutral-400 transition-colors">
                            Gestión de Citas
                        </a>
                        <a href="/servicios" onClick={() => setIsOpen(false)} className="hover:text-neutral-400 transition-colors">
                            Servicios & Colorimetría
                        </a>

                        {userRole === 'Administrador' && (
                            <>
                                <a href="/empleados" onClick={() => setIsOpen(false)} className="hover:text-neutral-400 transition-colors">
                                    Empleados (Admin)
                                </a>
                                <a href="/agenda" onClick={() => setIsOpen(false)} className="hover:text-neutral-400 transition-colors">
                                    Agenda Diaria (Admin)
                                </a>
                            </>
                        )}
                    </nav>
                </div>
            )}
        </>
    );
}