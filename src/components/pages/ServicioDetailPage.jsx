import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    CalendarCheck,
    ChevronRight,
    Clock,
    Loader2,
    SearchX,
    Sparkles,
    Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import { useAuth } from "@/components/context/AuthContext";
import { getServicioById, getServiciosActivos } from "../services/eventsService";
import { obtenerImagenServicio } from "@/lib/serviceImages";
import { slugify } from "@/lib/slugify";

const PLACEHOLDER_IMG = "https://placehold.co/800x600?text=Morpho";

function formatearDuracion(minutos) {
    const m = Number(minutos);
    if (!Number.isFinite(m) || m <= 0) return "A consultar";
    const horas = Math.floor(m / 60);
    const resto = m % 60;
    if (horas && resto) return `${horas} h ${resto} min`;
    if (horas) return `${horas} h`;
    return `${m} min`;
}

function formatearPrecio(precio) {
    const n = Number(precio);
    if (!Number.isFinite(n)) return "A consultar";
    return `₡${n.toLocaleString("es-CR")}`;
}

/**
 * Página de detalle de un servicio individual.
 * Ruta: /services/:id
 */
export function ServicioDetailPage() {
    const { id } = useParams();
    const { isAuthenticated } = useAuth();
    const [servicio, setServicio] = useState(null);
    const [relacionados, setRelacionados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [id]);

    useEffect(() => {
        let cancelado = false;

        async function cargar() {
            try {
                setLoading(true);
                setError(null);
                const detalle = await getServicioById(id);
                if (cancelado) return;

                if (!detalle) {
                    setServicio(null);
                    return;
                }
                setServicio(detalle);

                // Servicios de la misma especialidad (no bloquea si falla)
                try {
                    const todos = await getServiciosActivos();
                    const lista = todos.data ?? todos ?? [];
                    if (!cancelado) {
                        setRelacionados(
                            lista
                                .filter(
                                    (s) =>
                                        String(s.id) !== String(id) &&
                                        s.especialidad?.id === detalle.especialidad?.id
                                )
                                .slice(0, 3)
                        );
                    }
                } catch {
                    /* los relacionados */
                }
            } catch {
                if (!cancelado) {
                    setError("No pudimos cargar este servicio. Intenta de nuevo más tarde.");
                }
            } finally {
                if (!cancelado) setLoading(false);
            }
        }

        cargar();
        return () => {
            cancelado = true;
        };
    }, [id]);

    /* ESTADOS */

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-body text-muted-foreground">Cargando servicio...</p>
            </div>
        );
    }

    if (error || !servicio) {
        return (
            <div className="max-w-xl mx-auto my-16 px-6">
                <div className="flex flex-col items-center py-14 px-6 text-center rounded-3xl border border-dashed border-border bg-card/60 shadow-sm">
                    <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-5 text-muted-foreground animate-float-soft">
                        <SearchX className="h-7 w-7" />
                    </div>
                    <h1 className="font-heading font-bold text-2xl text-foreground">
                        Servicio no disponible
                    </h1>
                    <p className="font-body text-sm text-muted-foreground mt-2 max-w-sm">
                        {error || "El servicio que buscas no existe o ya no está activo."}
                    </p>
                    <Button asChild className="mt-6 rounded-full color-grape-bg hover:opacity-90 shine-hover">
                        <Link to="/services-page">Ver todos los servicios</Link>
                    </Button>
                </div>
            </div>
        );
    }

    /* CONTENIDO  */

    const imagenSrc = obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG;
    const espNombre = servicio.especialidad?.nombre;

    const incluye = [
        {
            icono: BadgeCheck,
            titulo: "Asesoría uno a uno",
            texto: "Sesión personalizada con una profesional certificada en la especialidad.",
        },
        {
            icono: Sparkles,
            titulo: "Análisis a tu medida",
            texto: `Estudio completo aplicado a ${espNombre ? espNombre.toLowerCase() : "tu estilo personal"}.`,
        },
        {
            icono: CalendarCheck,
            titulo: "Agenda flexible",
            texto: "Reserva la hora que mejor te convenga con confirmación inmediata.",
        },
        {
            icono: Tag,
            titulo: "Guía final por escrito",
            texto: "Te llevas un resumen con recomendaciones claras para aplicar desde ya.",
        },
    ];

    const reservaHref = isAuthenticated ? "/mis-citas" : "/registro";

    return (
        <div className="w-full pb-20">
            {/*ENCABEZADO CON MIGAS*/}
            <section className="relative bg-card border-b border-border overflow-hidden">
                {/* Halos, como la cancion de Beyonce :)*/}
                <div className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl animate-pulse-glow" />
                <div className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-secondary/30 blur-3xl animate-pulse-glow" style={{ animationDelay: "2s" }} />

                <div className="relative max-w-6xl mx-auto px-6 pt-10 pb-12 space-y-6">
                    {/* breadcrumbssss*/}
                    <Reveal variant="down" duration={700}>
                        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground font-body flex-wrap">
                            <Link to="/" className="hover:text-primary transition-colors">Inicio</Link>
                            <ChevronRight className="h-3.5 w-3.5" />
                            <Link to="/services-page" className="hover:text-primary transition-colors">Servicios</Link>
                            <ChevronRight className="h-3.5 w-3.5" />
                            {espNombre && (
                                <>
                                    <Link
                                        to={`/services-page#especialidad-${slugify(espNombre)}`}
                                        className="hover:text-primary transition-colors"
                                    >
                                        {espNombre}
                                    </Link>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </>
                            )}
                            <span className="text-foreground font-medium">{servicio.nombre}</span>
                        </nav>
                    </Reveal>

                    <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-start">
                        {/* Imagen */}
                        <Reveal variant="left" className="group relative rounded-3xl overflow-hidden border border-border shadow-xl bg-muted aspect-[4/3]">
                            <img
                                src={imagenSrc}
                                alt={servicio.nombre}
                                onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG; }}
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            {espNombre && (
                                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/90 backdrop-blur px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-card-foreground shadow-md">
                                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                                    {espNombre}
                                </span>
                            )}
                        </Reveal>

                        {/* Información principal */}
                        <div className="space-y-6 lg:pt-2">
                            <Reveal delay={100}>
                                <span className="text-xs uppercase tracking-[0.25em] text-primary font-semibold block">
                                    Detalle del servicio
                                </span>
                                <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight mt-2 leading-[1.1]">
                                    {servicio.nombre}
                                </h1>
                            </Reveal>

                            <Reveal delay={200}>
                                <p className="font-body text-muted-foreground leading-relaxed text-base md:text-lg">
                                    {servicio.descripcion || "Descubre esta experiencia diseñada para resaltar tu esencia."}
                                </p>
                            </Reveal>

                            {/* Tarjeta de precio + duración */}
                            <Reveal delay={300}>
                                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 flex flex-wrap items-end justify-between gap-4 shadow-sm">
                                    <div>
                                        <span className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                                            Precio base
                                        </span>
                                        <span className="price-tag text-4xl md:text-5xl text-primary">
                                            {formatearPrecio(servicio.precioBase)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2 shadow-xs">
                                        <Clock className="h-4 w-4 text-primary" />
                                        <span className="text-sm font-medium text-foreground">
                                            {formatearDuracion(servicio.duracionMinutos)}
                                        </span>
                                    </div>
                                </div>
                            </Reveal>

                            {/* CTAs */}
                            <Reveal delay={400} className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    asChild
                                    size="lg"
                                    className="rounded-full px-8 color-grape-bg hover:opacity-90 font-medium tracking-wide uppercase text-xs shadow-lg shadow-primary/25 shine-hover"
                                >
                                    <Link to={reservaHref}>
                                        Reservar ahora
                                        <ArrowUpRight className="ml-1 h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="rounded-full px-8 border-border font-medium tracking-wide uppercase text-xs hover:bg-muted/60"
                                >
                                    <Link to="/services-page">
                                        <ArrowLeft className="mr-1 h-4 w-4" />
                                        Ver más servicios
                                    </Link>
                                </Button>
                            </Reveal>

                            {!isAuthenticated && (
                                <Reveal delay={500}>
                                    <p className="text-xs text-muted-foreground font-body">
                                        ¿Primera vez? Crea tu cuenta en menos de un minuto para reservar.
                                    </p>
                                </Reveal>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* QUÉ INCLUYE*/}
            <section className="max-w-6xl mx-auto px-6 pt-16">
                <Reveal>
                    <div className="flex items-center gap-3 mb-8">
                        <span className="h-px flex-1 bg-border" />
                        <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground whitespace-nowrap">
                            Qué incluye
                        </h2>
                        <span className="h-px flex-1 bg-border" />
                    </div>
                </Reveal>

                <div className="grid sm:grid-cols-2 gap-5">
                    {incluye.map((item, idx) => (
                        <Reveal key={item.titulo} delay={idx * 110} variant="up">
                            <div className="group h-full flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-primary/40 hover:-translate-y-1 transition-all duration-300">
                                <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                                    <item.icono className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-heading font-bold text-lg text-foreground leading-snug">
                                        {item.titulo}
                                    </h3>
                                    <p className="font-body text-sm text-muted-foreground mt-1 leading-relaxed">
                                        {item.texto}
                                    </p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* RELACIONADOS */}
            {relacionados.length > 0 && (
                <section className="max-w-6xl mx-auto px-6 pt-20">
                    <Reveal>
                        <div className="flex items-end justify-between mb-8">
                            <div>
                                <span className="text-xs uppercase tracking-[0.25em] text-primary font-semibold block mb-1">
                                    Sigue explorando
                                </span>
                                <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                                    También en {espNombre || "esta especialidad"}
                                </h2>
                            </div>
                            <Link
                                to="/services-page"
                                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:gap-2 transition-all"
                            >
                                Ver todo <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </Reveal>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {relacionados.map((s, idx) => {
                            const imgRel = obtenerImagenServicio(s.imagen) || PLACEHOLDER_IMG;
                            return (
                                <Reveal key={s.id} delay={idx * 120} variant="zoom">
                                    <Link
                                        to={`/services/${s.id}`}
                                        className="group block h-full rounded-2xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
                                    >
                                        <div className="h-44 overflow-hidden bg-muted">
                                            <img
                                                src={imgRel}
                                                alt={s.nombre}
                                                onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG; }}
                                                loading="lazy"
                                                decoding="async"
                                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        </div>
                                        <div className="p-5">
                                            <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                                                {s.nombre}
                                            </h3>
                                            <p className="font-body text-sm text-muted-foreground mt-1 line-clamp-2">
                                                {s.descripcion || "Descubre más sobre este servicio."}
                                            </p>
                                            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/60">
                                                <span className="price-tag text-primary">
                                                    {formatearPrecio(s.precioBase)}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary transition-colors">
                                                    Ver detalle
                                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </Reveal>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
}
