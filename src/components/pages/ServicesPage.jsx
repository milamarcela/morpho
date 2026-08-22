import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getServiciosActivos } from "../services/eventsService";
import { SearchBar } from "@/components/SearchBar";
import { Sparkles, SearchX, Loader2, ArrowUpRight, Clock } from "lucide-react";
import { slugify } from "@/lib/slugify";
import { obtenerImagenServicio } from "@/lib/serviceImages";
import { Reveal } from "@/components/motion/Reveal";

const PLACEHOLDER_IMG = "https://placehold.co/400x300?text=Sin+imagen";

export function ServicesPage() {
    const location = useLocation();
    // El hash viene como "#especialidad-general"
    const especialidadSlug = location.hash
        ? location.hash.replace("#especialidad-", "")
        : null;

    const [servicios, setServicios] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchServicios() {
            try {
                setLoading(true);
                const data = await getServiciosActivos();
                setServicios(data.data || data);
            } catch (error) {
                console.error("Error al cargar servicios", error);
                setError("Error al cargar los servicios. Por favor, intenta de nuevo más tarde.");
            } finally {
                setLoading(false);
            }
        }
        fetchServicios();
    }, []);

    // servicios por especialidad
    const especialidadesMap = servicios.reduce((acc, servicio) => {
        const esp = servicio.especialidad;
        if (!esp) return acc;

        if (!acc[esp.id]) {
            acc[esp.id] = {
                ...esp,
                servicios: [],
            };
        }
        acc[esp.id].servicios.push(servicio);
        return acc;
    }, {});

    const especialidades = Object.values(especialidadesMap);

    // Filtro de búsqueda: busca por nombre de servicio o de especialidad
    const searchLower = search.toLowerCase();
    const especialidadesFiltradas = especialidades
        .map((esp) => ({
            ...esp,
            servicios: esp.servicios.filter(
                (s) =>
                    s.nombre.toLowerCase().includes(searchLower) ||
                    esp.nombre.toLowerCase().includes(searchLower)
            ),
        }))
        .filter((esp) => esp.servicios.length > 0);

    const totalServicios = especialidadesFiltradas.reduce(
        (sum, esp) => sum + esp.servicios.length,
        0
    );

    // Scroll automático hacia la especialidad seleccionada vía hash
    useEffect(() => {
        if (!loading && especialidadSlug && especialidades.length > 0) {
            const elementId = `especialidad-${especialidadSlug}`;
            // Coincidencia exacta; si falla, busca por coincidencia parcial del slug
            let targetElement = document.getElementById(elementId);
            if (!targetElement) {
                const espCoincidente = especialidades.find((esp) => {
                    const slug = slugify(esp.nombre);
                    return (
                        slug.includes(especialidadSlug) ||
                        especialidadSlug.includes(slug)
                    );
                });
                targetElement = espCoincidente
                    ? document.getElementById(`especialidad-${slugify(espCoincidente.nombre)}`)
                    : null;
            }

            if (targetElement) {
                setTimeout(() => {
                    targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
                    targetElement.classList.add("ring-2", "ring-primary", "transition-all", "duration-500");
                    setTimeout(() => {
                        targetElement.classList.remove("ring-2", "ring-primary");
                    }, 2000);
                }, 100);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading, especialidadSlug, servicios.length]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-body text-muted-foreground">Cargando servicios...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl bg-card border border-destructive/30 text-center shadow-lg">
                <p className="font-body text-destructive font-medium">{error}</p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 pb-16">
            {/* HERO */}
            <section className="relative bg-card text-card-foreground pt-12 pb-12 px-6 lg:px-12 border-b border-border overflow-hidden rounded-b-3xl">
                {/* Halos decorativos animados */}
                <div className="pointer-events-none absolute -top-24 right-[10%] h-64 w-64 rounded-full bg-primary/15 blur-3xl animate-pulse-glow" />
                <div className="pointer-events-none absolute -bottom-32 left-[6%] h-64 w-64 rounded-full bg-secondary/30 blur-3xl animate-pulse-glow" style={{ animationDelay: "2.5s" }} />

                <div className="relative max-w-5xl mx-auto space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground shadow-xs animate-hero-in">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Catálogo profesional de asesoría y colorimetría
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1
                                className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight animate-hero-in"
                                style={{ animationDelay: "120ms" }}
                            >
                                Nuestros <span className="italic font-light">servicios</span>
                            </h1>
                            <p
                                className="font-body text-muted-foreground mt-2 text-base max-w-xl animate-hero-in"
                                style={{ animationDelay: "240ms" }}
                            >
                                Explora todos nuestros servicios organizados por especialidad y encuentra el que
                                impulsa tu mejor versión.
                            </p>
                        </div>

                        <div
                            className="bg-primary/10 text-primary px-5 py-3 rounded-2xl border border-primary/20 text-center shrink-0 animate-hero-in"
                            style={{ animationDelay: "360ms" }}
                        >
                            <span className="block text-2xl font-heading font-bold">{totalServicios}</span>
                            <span className="text-xs uppercase tracking-wider font-sans font-medium">Disponibles</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* BÚSQUEDA */}
            <div className="max-w-5xl mx-auto px-6 space-y-12">
                <div className="max-w-md">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar servicio o especialidad..." />
                </div>

                {especialidadesFiltradas.length === 0 ? (
                    <Reveal variant="zoom">
                        <div className="flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-border bg-card/50">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground animate-float-soft">
                                <SearchX className="h-6 w-6" />
                            </div>
                            <h3 className="font-heading font-semibold text-lg text-foreground">No se encontraron resultados</h3>
                            <p className="font-body text-sm text-muted-foreground mt-1 max-w-sm">
                                Intenta con otro término de búsqueda o limpia el filtro para ver todos los servicios.
                            </p>
                        </div>
                    </Reveal>
                ) : (
                    /* SECCIONES POR ESPECIALIDAD */
                    especialidadesFiltradas.map((esp, espIdx) => {
                        const sectionId = `especialidad-${slugify(esp.nombre)}`;

                        return (
                            <section key={esp.id} id={sectionId} className="space-y-6 scroll-mt-24 rounded-2xl">
                                <Reveal variant="up" className="border-b border-border pb-3">
                                    <h2 className="text-2xl font-heading font-bold text-foreground flex items-center gap-3">
                                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-sans text-sm font-bold">
                                            {espIdx + 1}
                                        </span>
                                        {esp.nombre}
                                    </h2>
                                    {esp.descripcion && (
                                        <p className="font-body text-sm text-muted-foreground mt-1.5 ml-11">
                                            {esp.descripcion}
                                        </p>
                                    )}
                                </Reveal>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                                    {esp.servicios.map((servicio, idx) => {
                                        const imagenSrc =
                                            obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG;

                                        return (
                                            <Reveal key={servicio.id} delay={(idx % 2) * 130} variant="up">
                                                <Link
                                                    to={`/services/${servicio.id}`}
                                                    className="group flex flex-col h-full bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-primary/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                >
                                                    {/* Imagen */}
                                                    <div className="relative h-64 sm:h-72 lg:h-80 w-full overflow-hidden bg-muted">
                                                        <img
                                                            src={imagenSrc}
                                                            alt={servicio.nombre}
                                                            onError={(e) => {
                                                                e.currentTarget.src = PLACEHOLDER_IMG;
                                                            }}
                                                            loading="lazy"
                                                            decoding="async"
                                                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                                        />
                                                        {/* Velo inferior para el badge */}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                                        {esp.nombre && (
                                                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/90 backdrop-blur px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-card-foreground shadow-md">
                                                                {esp.nombre}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="p-6 lg:p-7 flex flex-col flex-grow justify-between space-y-4">
                                                        <div>
                                                            <h3 className="font-heading font-bold text-xl lg:text-2xl text-foreground group-hover:text-primary transition-colors duration-300">
                                                                {servicio.nombre}
                                                            </h3>
                                                            <p className="font-body text-sm lg:text-base text-muted-foreground mt-2 line-clamp-3">
                                                                {servicio.descripcion || "Sin descripción disponible."}
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center justify-between pt-3 border-t border-border/60">
                                                            <span className="price-tag text-primary text-lg">
                                                                ₡{Number(servicio.precioBase).toLocaleString("es-CR")}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-primary transition-colors">
                                                                <Clock className="h-3.5 w-3.5" />
                                                                {servicio.duracionMinutos} min
                                                                <ArrowUpRight className="h-4 w-4 ml-1 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                                            </span>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </Reveal>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })
                )}
            </div>
        </div>
    );
}