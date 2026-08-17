import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getServiciosActivos } from "../services/eventsService";
import { PageHeader } from "@/components/PageHeader";
import { SearchBar } from "@/components/SearchBar";
import { Sparkles, SearchX, Loader2 } from "lucide-react";
import { slugify } from "@/lib/slugify";
import { obtenerImagenServicio } from "@/lib/serviceImages";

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

    // Agrupamos los servicios por especialidad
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
            const targetElement = document.getElementById(elementId);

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
            {/* HERO / HEADER SECTION */}
            <section className="relative bg-card text-card-foreground pt-12 pb-12 px-6 lg:px-12 border-b border-border overflow-hidden rounded-b-3xl">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground shadow-xs">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Catálogo profesional de asesoría y colorimetría
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight">
                                Servicios
                            </h1>
                            <p className="font-body text-muted-foreground mt-2 text-base max-w-xl">
                                Explora todos nuestros servicios organizados por especialidad.
                            </p>
                        </div>

                        <div className="bg-primary/10 text-primary px-5 py-3 rounded-2xl border border-primary/20 text-center shrink-0">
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
                    <div className="flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-border bg-card/50">
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                            <SearchX className="h-6 w-6" />
                        </div>
                        <h3 className="font-heading font-semibold text-lg text-foreground">No se encontraron resultados</h3>
                        <p className="font-body text-sm text-muted-foreground mt-1 max-w-sm">
                            Intenta con otro término de búsqueda o limpia el filtro para ver todos los servicios.
                        </p>
                    </div>
                ) : (
                    /* SECCIONES POR ESPECIALIDAD */
                    especialidadesFiltradas.map((esp) => {
                        const sectionId = `especialidad-${slugify(esp.nombre)}`;

                        return (
                            <section key={esp.id} id={sectionId} className="space-y-6 scroll-mt-24 rounded-2xl">
                                <div className="border-b border-border pb-3">
                                    <h2 className="text-2xl font-heading font-bold text-foreground">
                                        {esp.nombre}
                                    </h2>
                                    {esp.descripcion && (
                                        <p className="font-body text-sm text-muted-foreground mt-1">
                                            {esp.descripcion}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {esp.servicios.map((servicio) => {
                                        const imagenSrc =
                                            obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG;

                                        return (
                                            <div
                                                key={servicio.id}
                                                className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
                                            >
                                                <div className="h-48 w-full overflow-hidden bg-muted">
                                                    <img
                                                        src={imagenSrc}
                                                        alt={servicio.nombre}
                                                        onError={(e) => {
                                                            e.currentTarget.src = PLACEHOLDER_IMG;
                                                        }}
                                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                                    />
                                                </div>
                                                <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                                                    <div>
                                                        <h3 className="font-heading font-bold text-xl text-foreground">
                                                            {servicio.nombre}
                                                        </h3>
                                                        <p className="font-body text-sm text-muted-foreground mt-2 line-clamp-3">
                                                            {servicio.descripcion || "Sin descripción disponible."}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-2 border-t border-border/60">
                                                        <span className="font-heading font-bold text-primary text-lg">
                                                            ₡{Number(servicio.precioBase).toLocaleString("es-CR")}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {servicio.duracionMinutos} min
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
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