import { useEffect, useMemo, useState } from "react";
import { Loader2, Eye, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import { listarEmpleados, getEmpleado, getEspecialidades } from "@/components/services";
import { nombreCompleto } from "@/lib/formato";

/** Listado y detalle de empleados en solo lectura para el empleado. */
export function EmpleadosEmpleadoPage() {
    const [empleados, setEmpleados] = useState([]);
    const [especialidades, setEspecialidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [detalle, setDetalle] = useState(null);

    useEffect(() => {
        Promise.all([listarEmpleados(), getEspecialidades()])
            .then(([lista, esps]) => {
                setEmpleados(Array.isArray(lista) ? lista : []);
                setEspecialidades(Array.isArray(esps) ? esps : []);
            })
            .catch((err) => setError(err.message || "No se pudieron cargar los empleados."))
            .finally(() => setLoading(false));
    }, []);

    async function abrirDetalle(empleado) {
        setDetalle({ ...empleado, cargando: true });
        try {
            const completa = await getEmpleado(empleado.id);
            setDetalle(completa);
        } catch {
            setDetalle(empleado);
        }
    }

    const filtrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return empleados.filter((emp) => {
            const nombre = nombreCompleto(emp.usuario)?.toLowerCase() ?? "";
            const codigo = emp.codigoEmpleado?.toLowerCase() ?? "";
            const esp = especialidades.find((e) => e.id === emp.especialidadId)?.nombre.toLowerCase() ?? "";
            return nombre.includes(texto) || codigo.includes(texto) || esp.includes(texto);
        });
    }, [empleados, especialidades, busqueda]);

    return (
        <div className="space-y-6">
            <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre, código o especialidad…"
                className="w-full sm:max-w-xs h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando empleados…
                </div>
            ) : filtrados.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron empleados.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                <th className="py-3 px-4 font-medium">Código</th>
                                <th className="py-3 px-4 font-medium">Nombre</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Especialidad</th>
                                <th className="py-3 px-4 font-medium hidden lg:table-cell">Correo</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filtrados.map((emp) => (
                                <tr key={emp.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4 font-mono font-semibold">{emp.codigoEmpleado}</td>
                                    <td className="py-3.5 px-4 font-medium">{nombreCompleto(emp.usuario)}</td>
                                    <td className="py-3.5 px-4 hidden md:table-cell">
                                        {especialidades.find((e) => e.id === emp.especialidadId)?.nombre ?? `#${emp.especialidadId}`}
                                    </td>
                                    <td className="py-3.5 px-4 text-muted-foreground hidden lg:table-cell truncate max-w-52">{emp.usuario?.correo}</td>
                                    <td className="py-3.5 px-4">
                                        <ActivoBadge activo={emp.activo} />
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => abrirDetalle(emp)} className="h-8 w-8 rounded-lg">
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
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-heading font-bold leading-tight">{nombreCompleto(detalle.usuario)}</h2>
                                <p className="text-xs text-muted-foreground font-mono">{detalle.codigoEmpleado} · {detalle.usuario?.correo}</p>
                            </div>
                            <ActivoBadge activo={detalle.activo} />
                        </div>

                        {detalle.cargando ? (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : (
                            <>
                                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm">
                                    <dt className="text-muted-foreground">Especialidad</dt>
                                    <dd className="col-span-1 sm:col-span-3">{detalle.especialidad?.nombre ?? `#${detalle.especialidadId}`}</dd>
                                    <dt className="text-muted-foreground">Teléfono</dt>
                                    <dd>{detalle.usuario?.telefono ?? "—"}</dd>
                                    <dt className="text-muted-foreground">Citas asignadas</dt>
                                    <dd className="font-mono">{detalle._count?.citas ?? detalle.citas?.length ?? 0}</dd>
                                </dl>

                                {detalle.descripcion && <p className="text-sm text-foreground/90">{detalle.descripcion}</p>}

                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Servicios que puede realizar</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(detalle.servicios ?? []).map((s) => (
                                            <span key={s.id} className="rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-1 text-xs font-semibold">
                                                {s.nombre}
                                            </span>
                                        ))}
                                        {(detalle.servicios ?? []).length === 0 && <span className="text-xs text-muted-foreground">Sin servicios asignados.</span>}
                                    </div>
                                </div>
                            </>
                        )}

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
