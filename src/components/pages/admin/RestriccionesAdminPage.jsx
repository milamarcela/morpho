import { useEffect, useState } from "react";
import { Eye, Ban, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRestriccionesHorario } from "@/components/services/catalogosService";
import { formatearFecha, nombreCompleto } from "@/lib/formato";

export function RestriccionesAdminPage() {
    const [restricciones, setRestricciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [detalle, setDetalle] = useState(null);

    useEffect(() => {
        getRestriccionesHorario()
            .then((lista) => setRestricciones(Array.isArray(lista) ? lista : []))
            .catch((err) => setError(err.message || "No se pudieron cargar las restricciones."))
            .finally(() => setLoading(false));
    }, []);

    const ordenadas = [...restricciones].sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));

    return (
        <div className="space-y-6">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Ban className="h-4 w-4" /> Restricciones de horario registradas (solo lectura).
            </p>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando restricciones…
                </div>
            ) : ordenadas.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <Ban className="h-8 w-8" />
                    <p className="text-sm">No hay restricciones de horario registradas.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                <th className="py-3 px-4 font-medium">Fecha</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Alcance</th>
                                <th className="py-3 px-4 font-medium">Horario</th>
                                <th className="py-3 px-4 font-medium hidden lg:table-cell">Motivo</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {ordenadas.map((r) => (
                                <tr key={r.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4 font-semibold">{formatearFecha(r.fecha)?.fechaLarga ?? r.fecha?.slice(0, 10)}</td>
                                    <td className="py-3.5 px-4 hidden md:table-cell">
                                        {r.empleadoId || r.empleado ? (
                                            <span className="rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-400 px-2.5 py-0.5 text-[11px] font-semibold">
                                                {nombreCompleto(r.empleado?.usuario) || `Empleado #${r.empleadoId}`}
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-400 px-2.5 py-0.5 text-[11px] font-semibold">
                                                General
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-4 font-mono text-xs">
                                        {r.todoElDia ? "Todo el día" : `${r.horaInicio?.slice(0, 5)} – ${r.horaFin?.slice(0, 5)}`}
                                    </td>
                                    <td className="py-3.5 px-4 text-muted-foreground max-w-sm truncate hidden lg:table-cell">{r.motivo}</td>
                                    <td className="py-3.5 px-4 text-right">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => setDetalle(r)} className="h-8 w-8 rounded-lg">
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
                    <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold leading-tight">Restricción #{detalle.id}</h2>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <dt className="text-muted-foreground">Fecha</dt>
                            <dd>{formatearFecha(detalle.fecha)?.fechaLarga ?? detalle.fecha?.slice(0, 10)}</dd>
                            <dt className="text-muted-foreground">Horario</dt>
                            <dd className="font-mono">{detalle.todoElDia ? "Todo el día" : `${detalle.horaInicio} – ${detalle.horaFin}`}</dd>
                            <dt className="text-muted-foreground">Alcance</dt>
                            <dd>{detalle.empleadoId ? nombreCompleto(detalle.empleado?.usuario) || `Empleado #${detalle.empleadoId}` : "General (todo el establecimiento)"}</dd>
                            <dt className="text-muted-foreground col-span-2 mt-1">Motivo</dt>
                            <dd className="col-span-2">{detalle.motivo}</dd>
                        </dl>
                        <div className="flex justify-end pt-2">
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
