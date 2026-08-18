import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { slugify } from "@/lib/slugify";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import { LayoutDashboard } from "lucide-react";
import heroBg from "@/assets/images/hero4.jpg";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPalette, faShirt, faPersonWalkingArrowRight, faUserGear } from "@fortawesome/free-solid-svg-icons";
import { faLeaf, faHourglassHalf } from "@fortawesome/free-solid-svg-icons";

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
                            icono: <FontAwesomeIcon icon={faPalette} className="text-2xl" />
                        },
                        {
                            name: 'Asesoría de Imagen',
                            icono: <FontAwesomeIcon icon={faShirt} className="text-2xl" />
                        },
                        {
                            name: 'Presencia',
                            icono: <FontAwesomeIcon icon={faPersonWalkingArrowRight} className="text-2xl" />
                        },
                        {
                            name: 'Morfología',
                            icono: <FontAwesomeIcon icon={faUserGear} className="text-2xl" />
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
                            alt="Mujer con maquillaje morado"
                            className="object-cover object-center h-[500px] lg:h-[500px] w-full"
                            src="src/assets/images/pngwing.com.png"
                        />
                    </div>

                    {/* Contenido izquierdo */}
                    <div className="flex flex-col flex-wrap lg:py-6 -mb-10 lg:w-1/2 lg:pl-12 lg:text-left text-center lg:order-1">
                        <div>
                            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-foreground mb-10 leading-[1.2] lg:text-left text-center">
                                Descubre tu estilo personal
                            </h2>
                        </div>

                        {[
                            {
                                icon: <FontAwesomeIcon icon={faShirt} className="text-2xl" />,
                                bg: "color-lila-bg",
                                iconColor: "text-foreground",
                                title: "Amor a la moda",
                                text: "Descubre tu propia voz a través de las tendencias: viste con intención, elegancia y una conexión real con lo que te apasiona.",
                            },
                            {
                                icon: <FontAwesomeIcon icon={faLeaf} className="text-2xl" />,
                                bg: "color-spinach-bg",
                                iconColor: "text-white",
                                title: "Búsqueda de estilo",
                                text: "Un recorrido guiado para encontrar piezas y siluetas que armonicen con tu identidad, tu ritmo y tu esencia única.",
                            },
                            {
                                icon: <FontAwesomeIcon icon={faHourglassHalf} className="text-2xl" />,
                                bg: "color-yellow-bg",
                                iconColor: "text-foreground",
                                title: "Autoestima y confianza",
                                text: "Potencia tu seguridad interior y exterior: el verdadero estilo nace de sentirte cómoda y empoderada en tu propia piel.",
                                link: true,
                            },
                        ].map((item, idx) => (
                            <div
                                key={idx}
                                className="flex flex-col mb-10 lg:items-start items-center group"
                            >
                                <div
                                    className={`w-12 h-12 inline-flex items-center justify-center rounded-full ${item.bg} mb-5 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                                >
                                    {item.icon}
                                </div>
                                <div className="flex-grow">
                                    <h3 className="text-foreground text-lg title-font font-medium mb-3">
                                        {item.title}
                                    </h3>
                                    <p className="leading-relaxed text-base font-light text-muted-foreground">
                                        {item.text}
                                    </p>
                                    {item.link && (
                                        <Link
                                            to="/about"
                                            className="mt-3 color-lila-text inline-flex items-center hover:opacity-80 transition-opacity font-medium"
                                        >
                                            Conoce más sobre Morpho
                                            <i className="fa-solid fa-arrow-right ml-2 text-sm transition-transform duration-300 group-hover:translate-x-1"></i>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

        </div>
    );
}