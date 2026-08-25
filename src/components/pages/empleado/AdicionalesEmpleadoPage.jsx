import { useEffect, useMemo, useState } from "react";
import { Loader2, Eye, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import { listarAdicionales } from "@/components/services";
import { formatearMoneda } from "@/lib/formato";

/** Catálogo de servicios adicionales en solo lectura para el empleado. */
export function AdicionalesEmpleadoPage() {
    const [adicionales, setAdicionales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [detalle, setDetalle] = useState(null);

    useEffect(() => {
        listarAdicionales()
            .then((lista) => setAdicionales(Array.isArray(lista) ? lista : []))
            .catch((err) => setError(err.message || "No se pudieron cargar los adicionales."))
            .finally(() => setLoading(false));
    }, []);

    const filtrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return adicionales.filter((a) => a.nombre?.toLowerCase().includes(texto));
    }, [adicionales, busqueda]);

    return (
        <div className="space-y-6">
            <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar adicional por nombre…"
                className="w-full sm:max-w-xs h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando adicionales…
                </div>
            ) : filtrados.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron servicios adicionales.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                <th className="py-3 px-4 font-medium">Nombre</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Descripción</th>
                                <th className="py-3 px-4 font-medium">Precio</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtrados.map((adicional) => (
                                <tr key={adicional.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4 font-semibold">{adicional.nombre}</td>
                                    <td className="py-3.5 px-4 text-muted-foreground max-w-sm truncate hidden md:table-cell">{adicional.descripcion}</td>
                                    <td className="py-3.5 px-4 price-tag text-primary whitespace-nowrap">{formatearMoneda(adicional.precio)}</td>
                                    <td className="py-3.5 px-4">
                                        <ActivoBadge activo={adicional.activo} />
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => setDetalle(adicional)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Detalle */}
            {detalle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start justify-between gap-2">
                            <h2 className="text-lg font-heading font-bold leading-tight">{detalle.nombre}</h2>
                            <ActivoBadge activo={detalle.activo} />
                        </div>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <dt className="text-muted-foreground">Precio</dt>
                            <dd className="font-semibold price-tag text-primary">{formatearMoneda(detalle.precio)}</dd>
                            <dt className="text-muted-foreground col-span-2 mt-1">Descripción</dt>
                            <dd className="col-span-2 text-foreground/90">{detalle.descripcion}</dd>
                        </dl>
                        <p className="text-[11px] text-muted-foreground">Los adicionales aumentan el costo total de la cita sin modificar su duración.</p>
                        <div className="flex justify-end pt-1">
                            <Button variant="outline" className="rounded-full" onClick={() => setDetalle(null)}>
                                Cerrar
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
