import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    CalendarDays,
    MapPin,
    ArrowLeft,
    Users,
    Tag,
    Building2,
    Monitor,
    Loader2
} from "lucide-react";
import { PageHeader } from "../PageHeader";
import { Button } from "../ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "../ui/card";
import { Alert } from "../ui/alert";
import { getEspecialidadById } from "../services/eventsService";

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

export function ServiceDetailPage() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadEvent() {
            try {
                setLoading(true);
                setError("");
                const data = await getEspecialidadById(id);
                if (!data) {
                    setEvent(null);
                    return;
                }
                setEvent(data.data);
            } catch {
                setError("Ocurrió un error al cargar la especialidad.");
            } finally {
                setLoading(false);
            }
        }
        loadEvent();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-body text-muted-foreground">Cargando detalle...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-3xl mx-auto p-6">
                <Alert>{error}</Alert>
            </div>
        );
    }

    if (!event) {
        return (
            <section className="space-y-6 max-w-4xl mx-auto px-6 py-12">
                <PageHeader
                    title="Evento no encontrado"
                    description="No existe un evento asociado al identificador solicitado."
                />
                <Button asChild variant="outline" className="rounded-full">
                    <Link to="/events">Volver al listado de especialidades</Link>
                </Button>
            </section>
        );
    }

    const inscritos = event.registrations?.length ?? 0;
    const cuposDisponibles = event.totalCapacity - inscritos;

    return (
        <div className="w-full pb-16">
            {/* HERO / HEADER SECTION ESTILIZADO */}
            <section className="relative bg-card text-card-foreground pt-12 pb-16 px-6 lg:px-12 border-b border-border overflow-hidden">
                <div className="max-w-4xl mx-auto space-y-6">
                    <Button asChild variant="outline" className="rounded-full">
                        <Link to="/events">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver al listado de especialidades
                        </Link>
                    </Button>

                    <div className="space-y-2">
                        <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold block">
                            Detalle de Especialidad
                        </span>
                        <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight">
                            {event.title}
                        </h1>
                        <p className="font-body text-muted-foreground text-base">
                            Información detallada de la especialidad seleccionada
                        </p>
                    </div>
                </div>
            </section>

            {/* CONTENIDO PRINCIPAL */}
            <section className="py-12 px-6 max-w-4xl mx-auto">
                <Card className="overflow-hidden border-border/60 bg-card shadow-lg rounded-2xl">
                    {event.imageUrl && (
                        <div className="relative h-72 md:h-96 w-full overflow-hidden">
                            <img
                                src={`${IMAGE_URL}/${event.imageUrl}`}
                                alt={event.title}
                                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                        </div>
                    )}

                    <CardHeader className="border-b border-border/40 bg-muted/20 pb-6">
                        <CardTitle className="text-2xl md:text-3xl font-heading font-bold">
                            {event.title}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-8 p-6 md:p-8">
                        {event.description && (
                            <div className="space-y-2">
                                <h3 className="font-heading font-semibold text-sm tracking-wide uppercase text-muted-foreground">Descripción</h3>
                                <p className="font-body leading-relaxed text-foreground/90 text-lg">
                                    {event.description}
                                </p>
                            </div>
                        )}

                        {/* Sección de rejilla: muestra 1 columna en celular y 2 columnas en pantallas pequeñas en adelante */}
                        <div className="grid gap-6 sm:grid-cols-2 pt-2 border-t border-border/40">

                            {/* Tarjeta contenedora del dato (Flexbox para alinear el icono al lado del texto) */}
                            <div className="flex items-start gap-3 bg-secondary/20 p-4 rounded-xl border border-border/40">

                                {/* Icono de calendario (Lucide React), no se encoge y se desfasó 0.5px hacia abajo */}
                                <CalendarDays className="h-5 w-5 text-primary mt-0.5 shrink-0" />

                                {/* Contenedor de los textos del bloque */}
                                <div>
                                    {/* Etiqueta pequeño en mayúsculas*/}
                                    <span className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                                        Fecha y Hora
                                    </span>

                                    {/* Formateo dinámico de la fecha devuelta por el (event.date) */}
                                    <span className="font-body text-foreground font-medium">
                                        {new Date(event.date).toLocaleDateString("es-CR", {
                                            day: "2-digit",     // Muestra el día con 2 dígitos
                                            month: "long",      // Muestra el mes completo con texto 
                                            year: "numeric",    // Muestra el año completo 
                                            hour: "2-digit",    // Muestra la hora a 2 dígitos 
                                            minute: "2-digit"   // Muestra los minutos a 2 dígitos 
                                        })}
                                    </span>
                                </div>

                            </div>

                            <div className="flex items-start gap-3 bg-secondary/20 p-4 rounded-xl border border-border/40">
                                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <span className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold">Ubicación</span>
                                    <span className="font-body text-foreground font-medium">{event.location}</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-secondary/20 p-4 rounded-xl border border-border/40">
                                <Monitor className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <span className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold">Modalidad</span>
                                    <span className="font-body text-foreground font-medium">{event.modality}</span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 bg-secondary/20 p-4 rounded-xl border border-border/40">
                                <Users className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <span className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold">Capacidad</span>
                                    <span className="font-body text-foreground font-medium">{inscritos} inscritos / {event.totalCapacity} cupos</span>
                                </div>
                            </div>
                        </div>

                        {/* CUPOS DISPONIBLES */}
                        <div className="bg-primary/5 border border-primary/20 p-5 rounded-xl space-y-1">
                            <h3 className="font-heading font-semibold text-sm tracking-wide uppercase text-primary">Cupos disponibles</h3>
                            <p className="font-body font-medium text-foreground text-lg">
                                {cuposDisponibles > 0
                                    ? `${cuposDisponibles} cupos disponibles`
                                    : "No hay cupos disponibles"}
                            </p>
                        </div>

                        {/* CATEGORÍA Y ETIQUETAS */}
                        <div className="grid gap-6 sm:grid-cols-2 pt-4 border-t border-border/40">
                            {event.category && (
                                <div className="space-y-2">
                                    <h3 className="font-heading font-semibold text-sm tracking-wide uppercase text-muted-foreground">Categoría</h3>
                                    <span className="inline-block bg-muted text-foreground font-medium px-4 py-1.5 rounded-lg text-sm">
                                        {event.category.name}
                                    </span>
                                </div>
                            )}

                            {event.tags?.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="font-heading font-semibold text-sm tracking-wide uppercase text-muted-foreground">Etiquetas</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {event.tags.map((tag) => (
                                            <span
                                                key={tag.id}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                                            >
                                                <Tag className="h-3 w-3 text-primary" />
                                                {tag.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* ORGANIZADOR CARD */}
                        {event.organizer && (
                            <div className="pt-6 border-t border-border/40">
                                <Link
                                    to={`/organizer/${event.organizer.id}`}
                                    className="group block rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-md hover:bg-accent/20"
                                >
                                    <h3 className="mb-2 flex items-center gap-2 font-heading font-semibold text-lg group-hover:text-primary transition-colors">
                                        <Building2 className="h-5 w-5 text-primary" />
                                        Organizador
                                    </h3>
                                    <p className="font-heading font-bold text-foreground text-base">{event.organizer.name}</p>
                                    {event.organizer.description && (
                                        <p className="font-body text-sm text-muted-foreground mt-1 line-clamp-2">
                                            {event.organizer.description}
                                        </p>
                                    )}
                                </Link>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}