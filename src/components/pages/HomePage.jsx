import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { slugify } from "@/lib/slugify";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import { LayoutDashboard } from "lucide-react";

export function HomePage() {
    const { isAuthenticated, hasRole } = useAuth();

    return (
        <div className="w-full -mt-6">
            {/* HERO SECTION - Estilo Editorial de Lujo */}
            <section className="relative w-full h-[80vh] md:h-[85vh] min-h-[550px] overflow-hidden flex flex-col justify-end items-center text-center">

                {/* Imagen de fondo en HD, centrada y cubriendo todo el hero */}
                <img
                    src="https://images.pexels.com/photos/7894422/pexels-photo-7894422.jpeg"
                    alt="Asesoría de imagen y colorimetría profesional"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />

                {/* Capa de gradiente oscuro inferior para asegurar legibilidad del texto blanco */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none z-10"></div>

                {/* Contenido centrado en la parte inferior */}
                <div className="relative z-20 max-w-4xl w-full mx-auto px-6 pb-16 md:pb-24 space-y-4 text-white">

                    {/* Subtítulo / Categoría pequeña en mayúsculas */}
                    <span className="text-xs md:text-sm tracking-[0.3em] uppercase font-light text-gray-300">
                        Morpho &bull; Asesoría de Imagen
                    </span>

                    {/* Título principal elegante */}
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading tracking-tight text-white font-normal">
                        Nourish & <span className="italic font-light text-gray-200">Transform</span>
                    </h1>

                    {/* Descripción breve centrada */}
                    <p className="font-body text-gray-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed font-light">
                        Bienvenido a nuestro sistema de asesoría de imagen y colorimetría, donde te ayudamos a descubrir tu estilo personal y resaltar tu belleza única.
                    </p>

                    {/* Botones de acción centrados */}
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                        <Button size="lg" variant="default" className="rounded-full px-8 bg-white text-primary hover:bg-gray-100 font-medium tracking-wide uppercase text-xs">
                            Registrarse
                        </Button>
                        <Button size="lg" variant="outline" className="rounded-full px-8 border-white/80 text-white hover:bg-white/10 hover:text-white bg-transparent font-medium tracking-wide uppercase text-xs">
                            Sobre nosotros
                        </Button>
                    </div>
                </div>
            </section>


            {/* BARRA DE ICONOS / CARACTERÍSTICAS */}
            <div className="bg-primary text-primary-foreground py-3.5 px-4 overflow-x-auto whitespace-nowrap scrollbar-none">
                <div className="max-w-7xl mx-auto flex justify-between items-center text-xs tracking-[0.2em] uppercase font-medium opacity-95">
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
            {/* SECCIÓN: SHOP COLLECTIONS (Especialidades) */}
<section id="shop" className="py-20 px-6 max-w-7xl mx-auto text-center">
    <h2 className="text-3xl md:text-4xl font-heading mb-12 text-foreground font-bold">
        Especialidades
    </h2>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
            { name: 'Colorimetría', img: 'https://images.pexels.com/photos/14299950/pexels-photo-14299950.jpeg' },
            { name: 'Asesoría de Imagen', img: 'https://images.pexels.com/photos/8485856/pexels-photo-8485856.jpeg' },
            { name: 'Presencia', img: 'https://images.pexels.com/photos/3765538/pexels-photo-3765538.jpeg' },
            { name: 'Morfología', img: 'https://images.pexels.com/photos/5253463/pexels-photo-5253463.jpeg' }
        ].map((collection, idx) => (
            <Link
                key={idx}
                to={`/services-page#especialidad-${slugify(collection.name)}`}
                className="group block"
            >
                <div className="bg-muted aspect-square rounded-2xl overflow-hidden mb-4 shadow-sm relative">
                    <img
                        src={collection.img}
                        alt={collection.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                </div>
                <span className="font-heading text-sm font-semibold tracking-wider uppercase text-foreground group-hover:text-primary transition-colors">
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
                            <div className="h-11 w-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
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
                        <Button asChild className="rounded-full px-6">
                            <Link to="/admin">Ir al panel</Link>
                        </Button>
                    </div>
                </section>
            )}


            {/* SECCIÓN: NUEVA FILOSOFÍA */}
            <section className="text-stone-600 body-font">
                <div className="container px-5 py-24 mx-auto flex flex-wrap items-center">
            
                    <div className="lg:w-1/2 w-full mb-10 lg:mb-0 rounded-2xl overflow-hidden lg:order-2">
                        <img
                            alt="Nueva filosofía de cuidado personal: piel y cabello saludables"
                            className="object-cover object-center h-[500px] lg:h-[500px] w-full"
                            src="https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg"
                        />
                    </div>

                    {/* Contenido izquierdo */}
                    <div className="flex flex-col flex-wrap lg:py-6 -mb-10 lg:w-1/2 lg:pl-12 lg:text-left text-center lg:order-1">
                        <div className="">
                            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-stone-900 mb-10 leading-[1.2] lg:text-left text-center">
                                New philosophy of selfcare: healthy skin&amp;hair
                            </h2>
                        </div>
                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-[#EAEEE7] text-[#8A9A86] mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6" viewBox="0 0 24 24">
                                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-stone-900 text-lg title-font font-medium mb-3">Fórmulas efectivas</h3>
                                <p className="leading-relaxed text-base font-light">
                                    Simplicidad consciente: cada fórmula está pensada para el día a día, sin ingredientes de más ni promesas vacías.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-[#EAEEE7] text-[#8A9A86] mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6" viewBox="0 0 24 24">
                                    <path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-stone-900 text-lg title-font font-medium mb-3">Ingredientes conscientes</h3>
                                <p className="leading-relaxed text-base font-light">
                                    Seleccionamos cada componente con cuidado, priorizando texturas suaves y resultados reales en piel y cabello.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col mb-10 lg:items-start items-center">
                            <div className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-[#EAEEE7] text-[#8A9A86] mb-5">
                                <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" className="w-6 h-6" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="9"></circle>
                                    <path d="M12 7v5l3 3"></path>
                                </svg>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-stone-900 text-lg title-font font-medium mb-3">Enfoque minimalista</h3>
                                <p className="leading-relaxed text-base font-light">
                                    Creemos que el cuidado de la piel debe acompañarte, no abrumarte: ciencia moderna con calma.
                                </p>
                                <Link to="/about" className="mt-3 text-[#8A9A86] inline-flex items-center hover:text-[#788874] transition-colors">
                                    Conoce más sobre Sage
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