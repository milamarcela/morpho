import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { slugify } from "@/lib/slugify";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import {
    ArrowRight,
    ArrowUpRight,
    Clock,
    LayoutDashboard,
    Quote,
    Sparkles,
    Star,
} from "lucide-react";
import pequeniaImg from "@/assets/images/11.jpg";
import heroBg from "@/assets/images/hero.jfif";
import filosofiaImg from "@/assets/images/1.jfif";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faShirt,
    faLeaf,
    faHourglassHalf,
} from "@fortawesome/free-solid-svg-icons";
import colorimetriaImg from "@/assets/images/colorimetria-personal.jpg";
import estiloPersonalImg from "@/assets/images/estilo-personal.jpg";
import presenciaImg from "@/assets/images/postura.jpg";
import morfologiaImg from "@/assets/images/tipo-cuerpo.jpg";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { getServiciosActivos } from "../services/eventsService";
import { obtenerImagenServicio } from "@/lib/serviceImages";

const PLACEHOLDER_IMG = "https://placehold.co/400x300?text=Morpho";

const ESPECIALIDADES = [
    { name: "Colorimetría", imagen: colorimetriaImg },
    { name: "Asesoría de Imagen", imagen: estiloPersonalImg },
    { name: "Presencia", imagen: presenciaImg },
    { name: "Morfología", imagen: morfologiaImg },
];

const MARQUEE_ITEMS = [
    "Asesoría de imagen",
    "Colorimetría personal",
    "Estilo único",
    "Morfología",
    "Presencia escénica",
    "Autoestima",
];

const STATS = [
    { target: 500, suffix: "+", label: "Asesorías realizadas" },
    { target: 4, suffix: "", label: "Especialidades" },
    { target: 98, suffix: "%", label: "Clientas satisfechas" },
    { target: 12, suffix: "", label: "Años de experiencia" },
];

const TESTIMONIOS = [
    {
        nombre: "Nathalie Paniagua",
        rol: "Colorimetría personal",
        texto: "Descubrí una paleta que ni sabía que existía. Hoy me visto en diez minutos y siempre recibo cumplidos. Fue el mejor regalo que me he dado.",
    },
    {
        nombre: "Marielos Murillo",
        rol: "Asesoría de imagen",
        texto: "La asesora entendió mi estilo desde la primera sesión. Aprendí a vestir según mi cuerpo y mi personalidad, no según las tendencias del momento.",
    },
    {
        nombre: "Karlinna Chaves",
        rol: "Morfología",
        texto: "El análisis de morfología cambió por completo mi forma de elegir ropa. Por fin entiendo qué cortes me favorecen y por qué.",
    },
];

export function HomePage() {
    const { isAuthenticated, hasRole } = useAuth();
    const [destacados, setDestacados] = useState([]);

    useEffect(() => {
        let activo = true;
        getServiciosActivos()
            .then((data) => {
                if (!activo) return;
                const lista = data.data ?? data ?? [];
                setDestacados(lista.slice(0, 3));
            })
            .catch(() => {
                /* el homepage no se rompe si el catálogo falla */
            });
        return () => {
            activo = false;
        };
    }, []);

    return (
        <div className="w-full overflow-hidden">
            {/* HERO */}
            <section className="relative w-full h-[92vh] min-h-[560px] overflow-hidden flex flex-col justify-end items-center text-center">
                {/* Fondo con efecto */}
                <img
                    src={heroBg}
                    alt="Asesoría de imagen y colorimetría profesional"
                    className="absolute inset-0 w-full h-full object-cover animate-kenburns"
                    style={{ objectPosition: "50% 15%" }}
                    fetchPriority="high"
                    decoding="async"
                />

                {/* Capa de legibilidad */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10 pointer-events-none z-10" />
                {/* Viñeta lateral suave */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.35)_100%)] pointer-events-none z-10" />

                {/* Orbes flotantes decorativos */}
                <div className="absolute top-[18%] left-[12%] h-40 w-40 rounded-full bg-primary/25 blur-3xl animate-float pointer-events-none z-10" />
                <div className="absolute top-[30%] right-[10%] h-52 w-52 rounded-full bg-accent/20 blur-3xl animate-float pointer-events-none z-10" style={{ animationDelay: "1.8s" }} />
                <div className="absolute bottom-[28%] left-[22%] h-24 w-24 rounded-full bg-secondary/25 blur-2xl animate-float-soft pointer-events-none z-10" style={{ animationDelay: "0.9s" }} />

                {/* Contenido */}
                <div className="relative z-20 max-w-4xl w-full mx-auto px-6 pb-14 md:pb-20 space-y-5 text-white">
                    <span
                        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-4 py-1.5 text-[11px] md:text-xs tracking-[0.3em] uppercase font-light animate-hero-in"
                    >
                        <Sparkles className="h-3.5 w-3.5" />
                        Morpho &bull; Asesoría de Imagen
                    </span>

                    <h1
                        className="text-5xl md:text-7xl lg:text-8xl tracking-tight text-white font-normal leading-[1.02] animate-hero-in"
                        style={{ fontFamily: "'Cormorant Garamond', serif", animationDelay: "150ms" }}
                    >
                        Discover &{" "}
                        <span className="italic font-light text-gradient-animated drop-shadow-[0_0_25px_rgba(255,255,255,0.35)]">
                            Shine
                        </span>
                    </h1>

                    <p
                        className="font-body text-gray-200 text-sm md:text-lg max-w-xl mx-auto leading-relaxed font-light animate-hero-in"
                        style={{ animationDelay: "300ms" }}
                    >
                        Bienvenida a Morpho: asesoría de imagen y colorimetría para descubrir tu estilo
                        personal y resaltar la belleza que ya es tuya.
                    </p>

                    <div
                        className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-3 animate-hero-in"
                        style={{ animationDelay: "450ms" }}
                    >
                        <Button
                            asChild
                            size="lg"
                            className="rounded-full px-9 py-6 color-grape-bg hover:opacity-90 font-medium tracking-wide uppercase text-xs shadow-xl shadow-primary/40 shine-hover"
                        >
                            <Link to="/registro">Reservar mi cita</Link>
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="group rounded-full px-9 py-6 border-white/70 text-white hover:bg-white/15 hover:text-white bg-transparent font-medium tracking-wide uppercase text-xs backdrop-blur-sm"
                        >
                            <Link to="/services-page">
                                Explorar servicios
                                <ArrowUpRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                        </Button>
                    </div>

                    {/* Indicador de scroll */}
                    <div
                        className="hidden md:flex flex-col items-center gap-2 pt-6 opacity-80 animate-hero-in"
                        style={{ animationDelay: "650ms" }}
                    >
                        <span className="text-[10px] uppercase tracking-[0.35em] text-gray-300">
                            Desliza
                        </span>
                        <span className="block h-10 w-px bg-white/60 animate-scroll-line" />
                    </div>
                </div>
            </section>

            {/* CINTA MARQUEE INFINITA */}
            <div className="bg-black dark:bg-rose-950/20 py-3.5 overflow-hidden border-y border-black dark:border-rose-900/30 backdrop-blur-sm">
                <div className="flex w-max animate-marquee items-center gap-10">
                    {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((texto, i) => (
                        <span
                            key={i}
                            className="flex items-center gap-10 whitespace-nowrap text-[11px] font-semibold tracking-[0.3em] uppercase text-white"
                        >
                            {texto}
                            <Sparkles className="h-3 w-3 text-white shrink-0" />
                        </span>
                    ))}
                </div>
            </div>

            {/* ESPECIALIDADES */}
            <section id="shop" className="py-20 px-6 max-w-6xl mx-auto text-center">
                <Reveal>
                    <span className="text-xs uppercase tracking-[0.3em] text-primary font-semibold">
                        Lo que hacemos
                    </span>
                    <h2 className="text-3xl md:text-5xl font-heading mt-2 mb-12 text-foreground font-bold">
                        Nuestras <span className="italic font-light">especialidades</span>
                    </h2>
                </Reveal>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {ESPECIALIDADES.map((collection, idx) => (
                        <Reveal key={collection.name} delay={idx * 120} variant="zoom">
                            <Link
                                to={`/services-page#especialidad-${slugify(collection.name)}`}
                                className="group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-border shadow-sm hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1.5 hover:border-primary/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <img
                                    src={collection.imagen}
                                    alt={collection.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                {/* Velo para legibilidad */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent transition-all duration-300 group-hover:from-black/90" />

                                {/* Nombre sobre la imagen */}
                                <div className="absolute inset-x-0 bottom-0 p-4 text-left space-y-1">
                                    <span className="block font-heading text-sm sm:text-base font-semibold tracking-wide uppercase text-white drop-shadow-md leading-tight">
                                        {collection.name}
                                    </span>
                                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/85 opacity-0 translate-y-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                                        Ver servicios
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </span>
                                </div>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/*  SERVICIOS DESTACADOS */}
            {destacados.length > 0 && (
                <section className="relative py-16 px-6 bg-card border-y border-border overflow-hidden rounded-3xl mx-auto max-w-[88rem] mb-4">
                    <div className="pointer-events-none absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-pulse-glow" />

                    <div className="relative max-w-6xl mx-auto">
                        <Reveal>
                            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                                <div>
                                    <span className="text-xs uppercase tracking-[0.3em] text-primary font-semibold">
                                        Favoritas del catálogo
                                    </span>
                                    <h2 className="text-3xl md:text-4xl font-heading mt-2 text-foreground font-bold">
                                        Servicios <span className="italic font-light">destacados</span>
                                    </h2>
                                </div>
                                <Link
                                    to="/services-page"
                                    className="group inline-flex items-center gap-2 text-sm font-medium text-primary hover:gap-3 transition-all"
                                >
                                    Ver todos los servicios
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </Reveal>

                        <div className="grid md:grid-cols-3 gap-6">
                            {destacados.map((servicio, idx) => {
                                const imagenSrc =
                                    obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG;
                                return (
                                    <Reveal key={servicio.id} delay={idx * 140} variant="up">
                                        <Link
                                            to={`/services/${servicio.id}`}
                                            className="group block h-full rounded-2xl overflow-hidden border border-border bg-background shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-primary/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shine-hover"
                                        >
                                            <div className="h-60 sm:h-64 overflow-hidden bg-muted">

                                                <img
                                                    src={imagenSrc}
                                                    alt={servicio.nombre}
                                                    onError={(e) => {
                                                        e.currentTarget.src = PLACEHOLDER_IMG;
                                                    }}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                                />
                                            </div>
                                            <div className="p-5 space-y-3">
                                                <h3 className="font-heading font-bold text-xl text-foreground group-hover:text-primary transition-colors">
                                                    {servicio.nombre}
                                                </h3>
                                                <p className="font-body text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                                    {servicio.descripcion || "Una experiencia pensada para ti."}
                                                </p>
                                                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                                                    <span className="price-tag text-primary text-lg">
                                                        ₡{Number(servicio.precioBase).toLocaleString("es-CR")}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        {servicio.duracionMinutos} min
                                                        <ArrowUpRight className="h-4 w-4 ml-1 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    </Reveal>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* TARJETA DE ACCESO RÁPIDO — solo visible para Administrador */}
            {isAuthenticated && hasRole(ROLES.ADMIN) && (
                <section className="max-w-7xl mx-auto px-6 my-8 relative z-30">
                    <Reveal variant="up">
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
                            <Button asChild className="rounded-full px-6 color-grape-bg hover:opacity-90 shine-hover">
                                <Link to="/admin">Ir al panel</Link>
                            </Button>
                        </div>
                    </Reveal>
                </section>
            )}

            {/* NUEVA FILOSOFÍA */}
            <section id="filosofia" className="scroll-mt-20">
                <div className="container px-5 py-24 mx-auto flex flex-wrap items-center max-w-6xl">
                    {/* Imagen con marco decorativo */}
                    <Reveal variant="right" className="lg:w-1/2 w-full mb-10 lg:mb-0 lg:order-2">
                        <div className="group relative">
                            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] bg-gradient-to-br from-primary/30 to-secondary/30 -z-10 transition-transform duration-500 group-hover:translate-x-6 group-hover:translate-y-6" />
                            <img
                                alt="Mujer con maquillaje morado"
                                className="object-cover object-center h-[480px] w-full rounded-[2rem] shadow-xl transition-transform duration-700 group-hover:scale-[1.02]"
                                src={filosofiaImg}
                                loading="lazy"
                                decoding="async"
                            />
                            {/* Textito flotante sobre la imagen */}
                            <div className="absolute bottom-6 left-6 rounded-2xl bg-card/90 backdrop-blur border border-border px-5 py-3 shadow-lg animate-float-soft">
                                <span className="block text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-semibold">
                                    Filosofía Morpho
                                </span>
                                <span className="font-heading font-bold text-foreground text-lg leading-tight">
                                    Tu esencia, tu estilo
                                </span>
                            </div>
                        </div>
                    </Reveal>

                    {/* Lo que va en la izquierda de la fotitoooo */}
                    <div className="flex flex-col flex-wrap lg:py-6 lg:w-1/2 lg:pl-14 lg:text-left text-center lg:order-1">
                        <Reveal variant="left">
                            <span className="text-xs uppercase tracking-[0.3em] text-primary font-semibold">
                                ¿Por qué Morpho?
                            </span>
                            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-foreground mb-10 mt-2 leading-[1.15] text-center lg:text-left">
                                Descubre tu <span className="italic font-light">estilo</span> personal
                            </h2>
                        </Reveal>

                        {[
                            {
                                icon: <FontAwesomeIcon icon={faShirt} className="text-2xl" />,
                                bg: "bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-200",
                                title: "Amor a la moda",
                                text: "Descubre tu propia voz a través de las tendencias: viste con intención, elegancia y una conexión real con lo que te apasiona.",
                            },
                            {
                                icon: <FontAwesomeIcon icon={faLeaf} className="text-2xl" />,
                                bg: "bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-200",
                                title: "Búsqueda de estilo",
                                text: "Un recorrido guiado para encontrar piezas y siluetas que armonicen con tu identidad, tu ritmo y tu esencia única.",
                            },
                            {
                                icon: <FontAwesomeIcon icon={faHourglassHalf} className="text-2xl" />,
                                bg: "bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-200",
                                title: "Autoestima y confianza",
                                text: "Potencia tu seguridad interior y exterior: el verdadero estilo nace de sentirte cómoda y empoderada en tu propia piel.",
                            },
                        ].map((item, idx) => (
                            <Reveal key={item.title} delay={150 + idx * 150} variant="left">
                                <div className="flex flex-col mb-9 lg:items-start items-center group">
                                    <div
                                        className={`w-12 h-12 inline-flex items-center justify-center rounded-full ${item.bg} mb-5 shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}
                                    >
                                        {item.icon}
                                    </div>
                                    <div className="grow">
                                        <h3 className="text-foreground text-lg title-font font-medium mb-2.5">
                                            {item.title}
                                        </h3>
                                        <p className="leading-relaxed text-base font-light text-muted-foreground">
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/*  BANDA DE ESTADÍSTICAS */}
            <section className="relative w-full overflow-hidden text-white py-16">
                {/* Imagen de fondo con zoom */}
                <img
                    src={pequeniaImg}
                    alt="Estadísticas Morpho"
                    className="absolute inset-0 w-full h-full object-cover animate-kenburns"
                    style={{ objectPosition: "50% 50%" }}
                    loading="lazy"
                    decoding="async"
                />

                {/* Superposición oscura para legibilidad */}
                <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px]" />

                {/* Orbes decorativos integrados */}
                <div className="pointer-events-none absolute -top-20 left-[15%] h-56 w-56 rounded-full bg-primary/25 blur-3xl animate-pulse-glow" />
                <div className="pointer-events-none absolute -bottom-24 right-[10%] h-64 w-64 rounded-full bg-accent/20 blur-3xl animate-pulse-glow" style={{ animationDelay: "2s" }} />

                {/* Contenido */}
                <div className="relative z-10 max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
                    {STATS.map((stat, idx) => (
                        <Reveal key={stat.label} delay={idx * 120}>
                            <span className="block font-heading text-4xl md:text-5xl font-bold tracking-tight text-white">
                                <CountUp target={stat.target} suffix={stat.suffix} />
                            </span>
                            <span className="mt-2 block text-[11px] md:text-xs uppercase tracking-[0.2em] font-medium text-gray-200/90">
                                {stat.label}
                            </span>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* ==================== TESTIMONIOS ==================== */}
            <section className="py-20 px-6 max-w-6xl mx-auto">
                <Reveal className="text-center mb-12">
                    <span className="text-xs uppercase tracking-[0.3em] text-primary font-semibold">
                        Historias reales
                    </span>
                    <h2 className="text-3xl md:text-5xl font-heading mt-2 text-foreground font-bold">
                        Lo que dicen <span className="italic font-light">nuestras clientas</span>
                    </h2>
                </Reveal>

                <div className="grid md:grid-cols-3 gap-6">
                    {TESTIMONIOS.map((t, idx) => (
                        <Reveal key={t.nombre} delay={idx * 150} variant="up">
                            <figure className="relative h-full rounded-2xl border border-border bg-card p-7 pt-9 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                <Quote className="absolute top-5 right-6 h-8 w-8 text-primary/15" />
                                <div className="flex gap-1 mb-4 text-secondary-foreground">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                    ))}
                                </div>
                                <blockquote className="font-body text-sm text-foreground/85 leading-relaxed">
                                    “{t.texto}”
                                </blockquote>
                                <figcaption className="mt-5 pt-4 border-t border-border/60">
                                    <span className="block font-heading font-bold text-foreground">{t.nombre}</span>
                                    <span className="block text-xs text-muted-foreground mt-0.5">{t.rol}</span>
                                </figcaption>
                            </figure>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* ==================== CTA FINAL ==================== */}
            <section className="px-6 pb-24 pt-4">
                <Reveal variant="zoom">
                    <div className="relative max-w-6xl mx-auto rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-primary via-primary to-accent animate-gradient-x text-primary-foreground text-center shadow-2xl shadow-primary/30">
                        {/* Orbes decorativos */}
                        <div className="pointer-events-none absolute top-[-4rem] left-[8%] h-44 w-44 rounded-full bg-white/15 blur-3xl animate-float" />
                        <div className="pointer-events-none absolute bottom-[-5rem] right-[6%] h-56 w-56 rounded-full bg-white/15 blur-3xl animate-float" style={{ animationDelay: "1.6s" }} />
                        <div className="pointer-events-none absolute top-8 right-[18%] h-16 w-16 rounded-full border border-white/25 animate-float-soft hidden md:block" />
                        <div className="pointer-events-none absolute bottom-10 left-[14%] h-10 w-10 rounded-full border border-white/25 animate-float-soft hidden md:block" style={{ animationDelay: "1.2s" }} />

                        <div className="relative px-6 py-16 md:py-20 space-y-6 max-w-2xl mx-auto">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 backdrop-blur px-4 py-1.5 text-[11px] tracking-[0.3em] uppercase font-medium">
                                <Sparkles className="h-3.5 w-3.5" />
                                Tu transformación empieza hoy
                            </span>
                            <h2
                                className="text-3xl md:text-5xl font-heading font-bold leading-tight"
                                style={{ fontFamily: "'Cormorant Garamond', serif" }}
                            >
                                ¿Lista para descubrir y brillar?
                            </h2>
                            <p className="font-body text-sm md:text-base opacity-90 max-w-md mx-auto font-light leading-relaxed">
                                Agenda tu primera asesoría y recibe un plan personalizado para tu color,
                                tus formas y tu estilo único.
                            </p>
                            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
                                <Button
                                    asChild
                                    size="lg"
                                    className="rounded-full px-9 py-6 bg-white text-primary hover:bg-white/90 font-semibold tracking-wide uppercase text-xs shadow-lg shine-hover"
                                >
                                    <Link to="/registro">Crear mi cuenta</Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="rounded-full px-9 py-6 border-white/70 text-white hover:bg-white/15 hover:text-white bg-transparent font-medium tracking-wide uppercase text-xs backdrop-blur-sm"
                                >
                                    <Link to="/login">Ya tengo cuenta</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </section>
        </div>
    );
}