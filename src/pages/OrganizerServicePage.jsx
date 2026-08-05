import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, CalendarDays, MapPin } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "../components/ui/card";
import { Alert } from "../components/ui/alert";
import { getOrganizerById } from "../services/organizersService";

const IMAGE_URL = import.meta.env.VITE_IMAGE_URL;

export function OrganizerDetailPage() {
    const { id } = useParams();
    const [organizer, setOrganizer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadOrganizer() {
            try {
                setLoading(true);
                setError("");
                const data = await getOrganizerById(id);
                if (!data) {
                    setOrganizer(null);
                    return;
                }
                setOrganizer(data.data);
            } catch {
                setError("Ocurrió un error al cargar el organizador.");
            } finally {
                setLoading(false);
            }
        }
        loadOrganizer();
    }, [id]);

    if (loading) {
        return <p className="text-muted-foreground p-8 text-center">Cargando organizador...</p>;
    }

    if (error) {
        return <div className="max-w-5xl mx-auto p-6"><Alert>{error}</Alert></div>;
    }

    if (!organizer) {
        return (
            <section className="space-y-4 max-w-5xl mx-auto px-6 py-12">
                <PageHeader
                    title="Organizador no encontrado"
                    description="No existe un organizador asociado al identificador solicitado."
                />
                <Button asChild variant="outline" className="rounded-full">
                    <Link to="/events">Volver al listado de especialidades</Link>
                </Button>
            </section>
        );
    }

    const totalEventos = organizer.events?.length ?? 0;

    return (
        <div className="w-full">
            {/* HERO / HEADER SECTION ESTILIZADO */}
            <section className="relative bg-card text-card-foreground pt-12 pb-16 px-6 lg:px-12 border-b border-border overflow-hidden">
                <div className="max-w-5xl mx-auto space-y-6">
                    <Button asChild variant="outline" className="rounded-full">
                        <Link to="/events">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver al listado de especialidades
                        </Link>
                    </Button>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold mb-2 block">
                                Perfil de Especialista
                            </span>
                            <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground tracking-tight">
                                {organizer.name}
                            </h1>
                            <p className="font-body text-muted-foreground mt-2 text-base">
                                Información de la especialidad y eventos organizados
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTENIDO DETALLADO */}
            <section className="py-12 px-6 max-w-5xl mx-auto space-y-8">
                <Card className="overflow-hidden border-border/60 bg-card shadow-lg rounded-2xl">
                    <CardHeader className="border-b border-border/40 bg-muted/20 pb-6">
                        <CardTitle className="flex items-center gap-3 text-2xl font-heading">
                            <Building2 className="h-6 w-6 text-primary" />
                            {organizer.name}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-8 p-6 md:p-8">
                        {organizer.description && (
                            <div className="space-y-2">
                                <h3 className="font-heading font-semibold text-sm tracking-wide uppercase text-muted-foreground">Sobre el especialista</h3>
                                <p className="font-body leading-relaxed text-foreground/90 text-lg">
                                    {organizer.description}
                                </p>
                            </div>
                        )}

                        <div className="inline-flex items-center gap-2.5 bg-secondary/30 text-secondary-foreground px-4 py-2 rounded-full font-medium text-sm">
                            <CalendarDays className="h-4 w-4 text-primary" />
                            <span>
                                {totalEventos} evento{totalEventos !== 1 ? "s" : ""} organizado{totalEventos !== 1 ? "s" : ""}
                            </span>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-border/40">
                            <h3 className="text-xl font-heading font-bold">Especialidades Asociadas</h3>

                            {totalEventos === 0 ? (
                                <p className="font-body text-muted-foreground italic">
                                    Este organizador aún no tiene especialidades registradas.
                                </p>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {organizer.events.map((event) => (
                                        <Link
                                            key={event.id}
                                            to={`/events/${event.id}`}
                                            className="group rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/50 hover:shadow-md hover:bg-accent/20 flex flex-col justify-between"
                                        >
                                            <div className="space-y-2">
                                                <p className="font-heading font-semibold text-lg group-hover:text-primary transition-colors">
                                                    {event.title}
                                                </p>
                                                <p className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                                                    <CalendarDays className="h-4 w-4 text-primary shrink-0" />
                                                    {new Date(event.date).toLocaleDateString("es-CR", {
                                                        day: "2-digit",
                                                        month: "long",
                                                        year: "numeric",
                                                    })}
                                                </p>
                                                <p className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                                                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                                                    {event.location}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}