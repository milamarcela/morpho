import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { slugify } from "@/lib/slugify";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import { LayoutDashboard } from "lucide-react";
import heroBg from "@/assets/images/hero3.jfif"; // (O .jfif si mantienes esa extensión)

export function HomePage() {
    const { isAuthenticated, hasRole } = useAuth();

    return (
        <div className="w-full overflow-hidden">
    {/* HERO SECTION - Estilo Editorial de Lujo */}
    <section className="relative w-full h-[60vh] md:h-[85vh] min-h-[550px] overflow-hidden flex flex-col justify-end items-center text-center">

        {/* Imagen de fondo en HD, centrada y cubriendo todo el hero */}
        <img
            src={heroBg}
            alt="Asesoría de imagen y colorimetría profesional"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: '50% 15%' }}
        />

                {/* Capa de gradiente oscuro inferior para asegurar legibilidad del texto blanco */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none z-10"></div>

                {/* Contenido centrado en la parte inferior */}
                <div className="relative z-20 max-w-4xl w-full mx-auto px-6 pb-16 md:pb-24 space-y-4 text-white">

                    {/* Subtítulo / Categoría pequeña en mayúsculas con toque lila */}
                    <span className="text-xs md:text-sm tracking-[0.3em] uppercase font-light color-white-text">
                        Morpho &bull; Asesoría de Imagen
                    </span>

                    {/* Título principal elegante */}
                <h1 className="text-4xl md:text-6xl lg:text-7xl tracking-tight text-white font-normal" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Discover & <span className="italic font-light text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]">Shine</span>
                </h1>

                    {/* Descripción breve centrada */}
                    <p className="font-body text-gray-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed font-light">
                        Bienvenido a nuestro sistema de asesoría de imagen y colorimetría, donde te ayudamos a descubrir tu estilo personal y resaltar tu belleza única.
                    </p>

                    {/* Botones de acción centrados */}
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                        <Button size="lg" variant="default" className="rounded-full px-8 color-grape-bg hover:opacity-90 font-medium tracking-wide uppercase text-xs">
                            Registrarse
                        </Button>
                        <Button size="lg" variant="outline" className="rounded-full px-8 border-white/80 text-white hover:bg-white/10 hover:text-white bg-transparent font-medium tracking-wide uppercase text-xs">
                            Sobre nosotros
                        </Button>
                    </div>
                </div>
            </section>


            {/* BARRA DE ICONOS / CARACTERÍSTICAS */}
            <div className="color-yellow-bg py-3.5 px-4 overflow-x-auto whitespace-nowrap scrollbar-none font-semibold">
                <div className="max-w-7xl mx-auto flex justify-between items-center text-xs tracking-[0.2em] uppercase">
                    <span>ASESORÍA</span> &bull;
                    <span>COLORIMETRÍA</span> &bull;
                    <span>ESTILO ÚNICO</span> &bull;
                    <span>ASESORÍA</span> &bull;
                    <span>COLORIMETRÍA</span> &bull;
                    <span>ESTILO ÚNICO</span> &bull;
                    <span>ASESORÍA</span> &bull;
                    <span>COLORIMETRÍA</span>
                </div>
            </div>

           {/* SECCIÓN: SHOP COLLECTIONS (Especialidades) */}
<section id="shop" className="py-16 px-6 max-w-6xl mx-auto text-center">
    <h2 className="text-3xl md:text-4xl font-heading mb-10 text-foreground font-bold">
        Especialidades
    </h2>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
            { 
                name: 'Colorimetría', 
                icono: <i className="fa-thin fa-palette text-2xl"></i>
            },
            { 
                name: 'Asesoría de Imagen', 
                icono: <i className="fa-thin fa-shirt text-2xl"></i>
            },
            { 
                name: 'Presencia', 
                icono: <i className="fa-thin fa-person-walking-arrow-right text-2xl"></i>
            },
            { 
                name: 'Morfología', 
                icono: <i className="fa-thin fa-user-gear text-2xl"></i>
            }
        ].map((collection, idx) => (
            <Link
                key={idx}
                to={`/services-page#especialidad-${slugify(collection.name)}`}
                className="group block flex flex-col items-center p-3 rounded-2xl transition-all duration-300 hover:bg-muted/30"
            >
                {/* Círculo contenedor compacto */}
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-muted/50 border border-border/80 flex items-center justify-center text-foreground mb-3 shadow-sm group-hover:border-primary group-hover:bg-primary/10 transition-all duration-300">
                    <div className="transition-transform duration-300 group-hover:scale-110">
                        {collection.icono}
                    </div>
                </div>

                {/* Texto */}
                <span className="font-heading text-xs sm:text-sm font-semibold tracking-wider uppercase text-foreground group-hover:text-primary transition-colors text-center">
                    {collection.name}
                </span>
            </Link>
        ))}
    </div>
</section>

            {/* TARJETA DE ACCESO RÁPIDO — solo visible para Administrador */}
            {isAuthenticated && hasRole(ROLES.ADMIN) && (
                <section className="max-w-7xl mx-auto px-6 -mt-6 mb-2 relative z-30">
                    <div className="bg-card border border-border rounded-2xl shadow-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="h-11 w-11 rounded-full color-lila-bg flex items-center justify-center shrink-0">
                                <LayoutDashboard className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-heading text-lg font-semibold text-foreground">
                                    Panel de Administración
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Gestiona servicios, empleados, citas y restricciones.
                                </p>
                            </div>
                        </div>
                        <Button asChild className="rounded-full px-6 color-grape-bg hover:opacity-90">
                            <Link to="/admin">Ir al panel</Link>
                        </Button>
                    </div>
                </section>
            )}


            {/* SECCIÓN: NUEVA FILOSOFÍA */}
            <section className="text-stone-600 body-font">
                <div className="container px-5 py-24 mx-auto flex flex-wrap items-center">
            
                    <div className="lg:w-1/2 w-full mb-10 lg:mb-0 rounded-2xl overflow-hidden lg:order-2 shadow-md">
                        <img
                            alt="Mujer en traje rojo posando"
                            className="object-cover object-center h-[500px] lg:h-[500px] w-full"
                            src="https://images.pexels.com/photos/8479489/pexels-photo-8479489.jpeg"
                        />
                    </div>

                    {/* Contenido izquierdo */}
                    <div className="flex flex-col flex-wrap lg:py-6 -mb-10 lg:w-1/2 lg:pl-12 lg:text-left text-center lg:order-1">
                        <div>
                            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-foreground mb-10 leading-[1.2] lg:text-left text-center">
                                Descubre tu estilo personal
                            </h2>
                        </div>
                        
                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full color-lila-bg mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6" viewBox="0 0 24 24">
                                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-foreground text-lg title-font font-medium mb-3">Fórmulas efectivas</h3>
                                <p className="leading-relaxed text-base font-light text-muted-foreground">
                                    Simplicidad consciente: cada fórmula está pensada para el día a día, sin ingredientes de más ni promesas vacías.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full color-spinach-bg mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6 text-white" viewBox="0 0 24 24">
                                    <path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-foreground text-lg title-font font-medium mb-3">Ingredientes conscientes</h3>
                                <p className="leading-relaxed text-base font-light text-muted-foreground">
                                    Seleccionamos cada componente con cuidado, priorizando texturas suaves y resultados reales en piel y cabello.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full color-yellow-bg mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="9"></circle>
                                    <path d="M12 7v5l3 3"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-foreground text-lg title-font font-medium mb-3">Enfoque minimalista</h3>
                                <p className="leading-relaxed text-base font-light text-muted-foreground">
                                    Creemos que el cuidado de la piel debe acompañarte, no abrumarte: ciencia moderna con calma.
                                </p>
                                <Link to="/about" className="mt-3 color-lila-text inline-flex items-center hover:opacity-80 transition-opacity font-medium">
                                    Conoce más sobre Morpho
                                    <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-4 h-4 ml-2" viewBox="0 0 24 24">
                                        <path d="M5 12h14M12 5l7 7-7 7"></path>
                                    </svg>
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

        </div>
    );
}