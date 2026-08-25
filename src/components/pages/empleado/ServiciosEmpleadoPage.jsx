import { useEffect, useMemo, useState } from "react";
import { Loader2, Eye, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import {
    listarServicios,
    getEspecialidades,
} from "@/components/services";
import { obtenerImagenServicio } from "@/lib/serviceImages";
import { formatearMoneda, formatearDuracion } from "@/lib/formato";

const PLACEHOLDER_IMG = "https://placehold.co/400x300?text=Sin+imagen";

/** Catálogo de servicios en solo lectura para el empleado. */
export function ServiciosEmpleadoPage() {
    const [servicios, setServicios] = useState([]);
    const [especialidades, setEspecialidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [orden, setOrden] = useState("nombre");
    const [detalle, setDetalle] = useState(null);

    useEffect(() => {
        Promise.all([listarServicios(), getEspecialidades()])
            .then(([lista, esps]) => {
                setServicios(Array.isArray(lista) ? lista : []);
                setEspecialidades(Array.isArray(esps) ? esps : []);
            })
            .catch((err) => setError(err.message || "No se pudieron cargar los servicios."))
            .finally(() => setLoading(false));
    }, []);

    const serviciosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return servicios
            .filter((s) => {
                const espNombre = especialidades.find((e) => e.id === s.especialidadId)?.nombre?.toLowerCase() ?? "";
                return s.nombre?.toLowerCase().includes(texto) || espNombre.includes(texto);
            })
            .sort((a, b) => {
                if (orden === "precio") return Number(a.precioBase) - Number(b.precioBase);
                if (orden === "duracion") return Number(a.duracionMinutos) - Number(b.duracionMinutos);
                if (orden === "estado") return Number(b.activo) - Number(a.activo);
                return a.nombre?.localeCompare(b.nombre);
            });
    }, [servicios, especialidades, busqueda, orden]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-2">
                <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por nombre o especialidad…"
                    className="w-full sm:max-w-xs h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <select
                    value={orden}
                    onChange={(e) => setOrden(e.target.value)}
                    className="h-9 px-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Ordenar por"
                >
                    <option value="nombre">Ordenar: Nombre</option>
                    <option value="precio">Ordenar: Precio</option>
                    <option value="duracion">Ordenar: Duración</option>
                    <option value="estado">Ordenar: Estado</option>
                </select>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando servicios…
                </div>
            ) : serviciosFiltrados.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron servicios.</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {serviciosFiltrados.map((servicio) => {
                        const esp = especialidades.find((e) => e.id === servicio.especialidadId);
                        return (
                            <Card key={servicio.id} className="border-border shadow-xs overflow-hidden py-0">
                                <div className="relative h-36 bg-muted">
                                    <img
                                        src={obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG}
                                        alt={`Imagen de ${servicio.nombre}`}
                                        onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMG)}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-2 right-2">
                                        <ActivoBadge activo={servicio.activo} />
                                    </div>
                                </div>
                                <CardContent className="p-4 space-y-2">
                                    <h3 className="font-heading font-bold text-foreground leading-tight line-clamp-1">{servicio.nombre}</h3>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{esp?.nombre ?? `Especialidad #${servicio.especialidadId}`}</p>
                                    <div className="flex items-center justify-between text-sm pt-1">
                                        <span className="price-tag text-primary">{formatearMoneda(servicio.precioBase)}</span>
                                        <span className="text-muted-foreground text-xs">{formatearDuracion(servicio.duracionMinutos)}</span>
                                    </div>
                                    <div className="flex gap-1.5 pt-2 border-t border-border">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => setDetalle(servicio)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Detalle */}
            {detalle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-card border border-border rounded-2xl max-w-md w-full shadow-xl animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
                        <img
                            src={obtenerImagenServicio(detalle.imagen) || PLACEHOLDER_IMG}
                            alt={`Imagen de ${detalle.nombre}`}
                            onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMG)}
                            className="w-full h-40 object-cover"
                        />
                        <div className="p-6 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <h2 className="text-lg font-heading font-bold leading-tight">{detalle.nombre}</h2>
                                <ActivoBadge activo={detalle.activo} />
                            </div>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                <dt className="text-muted-foreground">Especialidad</dt>
                                <dd>{especialidades.find((e) => e.id === detalle.especialidadId)?.nombre ?? `#${detalle.especialidadId}`}</dd>
                                <dt className="text-muted-foreground">Precio base</dt>
                                <dd className="font-semibold">{formatearMoneda(detalle.precioBase)}</dd>
                                <dt className="text-muted-foreground">Duración</dt>
                                <dd>{formatearDuracion(detalle.duracionMinutos)}</dd>
                                <dt className="text-muted-foreground col-span-2 mt-1">Descripción</dt>
                                <dd className="col-span-2 text-foreground/90">{detalle.descripcion}</dd>
                            </dl>
                            <div className="flex justify-end pt-2">
                                <Button variant="outline" className="rounded-full" onClick={() => setDetalle(null)}>
                                    Cerrar
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
