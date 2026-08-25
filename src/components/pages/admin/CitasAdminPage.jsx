import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Loader2, PlusCircle, Eye, RefreshCcw, XCircle, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
    listarCitas,
    getCita,
    getEstadosCita,
    listarEmpleados,
    cambiarEstadoCita,
    cancelarCita,
} from "@/components/services";
import { formatearMoneda, formatearFecha, nombreCompleto } from "@/lib/formato";

export function CitasAdminPage() {
    const navigate = useNavigate();
    const [citas, setCitas] = useState([]);
    const [estados, setEstados] = useState([]);
    const [empleados, setEmpleados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filtros
    const [busqueda, setBusqueda] = useState("");
    const [filtroFecha, setFiltroFecha] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("");
    const [filtroEmpleado, setFiltroEmpleado] = useState("");

    // Detalle
    const [detalle, setDetalle] = useState(null);

    // Cambio de estado
    const [cambioEstado, setCambioEstado] = useState(null); // { cita, nuevoId }
    const [estadosValidos, setEstadosValidos] = useState([]);
    const [procesandoEstado, setProcesandoEstado] = useState(false);

    // Cancelación
    const [cancelacion, setCancelacion] = useState(null); // { cita }
    const [motivo, setMotivo] = useState("");
    const [errorMotivo, setErrorMotivo] = useState("");
    const [procesandoCancelacion, setProcesandoCancelacion] = useState(false);

    async function cargarDatos() {
        setLoading(true);
        setError("");
        try {
            const [lista, listaEstados, listaEmpleados] = await Promise.all([
                listarCitas(),
                getEstadosCita(),
                listarEmpleados(),
            ]);
            setCitas(Array.isArray(lista) ? lista : []);
            setEstados(Array.isArray(listaEstados) ? listaEstados : []);
            setEmpleados((Array.isArray(listaEmpleados) ? listaEmpleados : []).filter((e) => e.activo));
        } catch (err) {
            setError(err.message || "No se pudieron cargar las citas.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        cargarDatos();
    }, []);

    async function abrirDetalle(cita) {
        setDetalle({ ...cita, cargando: true });
        try {
            const completa = await getCita(cita.id);
            setDetalle(completa);
        } catch {
            setDetalle(cita);
        }
    }

    /**
     * Transiciones válidas según el flujo
     *   Pendiente a Confirmada pasa a En proceso
     *   Confirmada a En proceso pasa a Finalizada
     *   En proceso a Finalizada
     * Cualquiera de esas puede ir a Cancelada, las de Finalizada y Cancelada son finales.
     */
    function calcularEstadosValidos(estadoActual) {
        const nombre = estadoActual?.nombre?.toLowerCase();
        const mapa = {
            pendiente: ["confirmada", "en proceso"],
            confirmada: ["en proceso", "finalizada"],
            "en proceso": ["finalizada"],
        };
        const permitidos = mapa[nombre] ?? [];
        return estados.filter(
            (e) => permitidos.includes(e.nombre.toLowerCase()) || e.nombre.toLowerCase() === "cancelada"
        );
    }

    function abrirCambioEstado(cita) {
        setEstadosValidos(calcularEstadosValidos(cita.estadoCita));
        setCambioEstado({ cita, nuevoId: "" });
    }

    async function confirmarCambioEstado() {
        setProcesandoEstado(true);
        try {
            await cambiarEstadoCita(cambioEstado.cita.id, Number(cambioEstado.nuevoId));
            toast.success("Estado de la cita actualizado.");
            setCambioEstado(null);
            await cargarDatos();
        } catch (err) {
            toast.error(err.message || "No se pudo actualizar el estado.");
        } finally {
            setProcesandoEstado(false);
        }
    }

    function abrirCancelacion(cita) {
        setMotivo("");
        setErrorMotivo("");
        setCancelacion({ cita });
    }

    async function confirmarCancelacion(e) {
        e.preventDefault();
        if (!motivo || motivo.trim().length < 5) {
            setErrorMotivo("El motivo debe tener al menos 5 caracteres.");
            return;
        }
        setProcesandoCancelacion(true);
        try {
            // Pendiente usa el endpoint con motivo, los demás estados cambian directo a Cancelada.
            if (cancelacion.cita.estadoCita?.permiteCancelacionCliente) {
                await cancelarCita(cancelacion.cita.id, motivo.trim());
            } else {
                const idCancelada = estados.find((e) => e.nombre.toLowerCase() === "cancelada")?.id;
                await cambiarEstadoCita(cancelacion.cita.id, idCancelada);
            }
            toast.success("Cita cancelada correctamente.");
            setCancelacion(null);
            await cargarDatos();
        } catch (err) {
            setErrorMotivo(err.message || "No se pudo cancelar la cita.");
        } finally {
            setProcesandoCancelacion(false);
        }
    }

    const citasFiltradas = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return citas
            .filter((c) => {
                if (filtroFecha && c.fecha?.slice(0, 10) !== filtroFecha) return false;
                if (filtroEstado && c.estadoCita?.id !== Number(filtroEstado)) return false;
                if (filtroEmpleado && c.empleado?.id !== Number(filtroEmpleado)) return false;
                if (!texto) return true;
                const cliente = nombreCompleto(c.cliente)?.toLowerCase() ?? "";
                const empleado = nombreCompleto(c.empleado?.usuario)?.toLowerCase() ?? "";
                const servicio = c.servicio?.nombre?.toLowerCase() ?? "";
                return cliente.includes(texto) || empleado.includes(texto) || servicio.includes(texto);
            })
            .sort((a, b) => `${b.fecha} ${b.horaInicio}`.localeCompare(`${a.fecha} ${a.horaInicio}`));
    }, [citas, busqueda, filtroFecha, filtroEstado, filtroEmpleado]);

    const estadoEsFinal = (cita) =>
        ["cancelada", "finalizada"].includes(cita.estadoCita?.nombre?.toLowerCase());

    return (
        <div className="space-y-6">
            {/* Filtros */}
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por cliente, empleado o servicio…"
                    className="flex-1 min-w-48 h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                    type="date"
                    value={filtroFecha}
                    onChange={(e) => setFiltroFecha(e.target.value)}
                    className="h-9 px-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Filtrar por fecha"
                />
                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="h-9 px-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Filtrar por estado"
                >
                    <option value="">Todos los estados</option>
                    {estados.map((es) => (
                        <option key={es.id} value={es.id}>
                            {es.nombre}
                        </option>
                    ))}
                </select>
                <select
                    value={filtroEmpleado}
                    onChange={(e) => setFiltroEmpleado(e.target.value)}
                    className="h-9 px-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Filtrar por empleado"
                >
                    <option value="">Todos los empleados</option>
                    {empleados.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                            {nombreCompleto(emp.usuario)}
                        </option>
                    ))}
                </select>
                {(busqueda || filtroFecha || filtroEstado || filtroEmpleado) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setBusqueda("");
                            setFiltroFecha("");
                            setFiltroEstado("");
                            setFiltroEmpleado("");
                        }}
                    >
                        Limpiar filtros
                    </Button>
                )}
                <Button onClick={() => navigate("/admin/citas/nueva")} className="rounded-full px-5 ml-auto">
                    <PlusCircle /> Nueva cita
                </Button>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando citas…
                </div>
            ) : citasFiltradas.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron citas con los filtros aplicados.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                <th className="py-3 px-4 font-medium">Fecha / hora</th>
                                <th className="py-3 px-4 font-medium">Cliente</th>
                                <th className="py-3 px-4 font-medium hidden lg:table-cell">Servicio</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Empleado</th>
                                <th className="py-3 px-4 font-medium">Total</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {citasFiltradas.map((cita) => (
                                <tr key={cita.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4">
                                        <p className="font-semibold">{formatearFecha(cita.fecha)}</p>
                                        <p className="text-xs text-muted-foreground font-mono">
                                            {cita.horaInicio?.slice(0, 5)} – {cita.horaFin?.slice(0, 5)}
                                        </p>
                                    </td>
                                    <td className="py-3.5 px-4 font-medium">{nombreCompleto(cita.cliente)}</td>
                                    <td className="py-3.5 px-4 hidden lg:table-cell">{cita.servicio?.nombre}</td>
                                    <td className="py-3.5 px-4 text-muted-foreground hidden md:table-cell">{nombreCompleto(cita.empleado?.usuario)}</td>
                                    <td className="py-3.5 px-4 price-tag text-primary">{formatearMoneda(cita.costoTotal)}</td>
                                    <td className="py-3.5 px-4">
                                        <StatusBadge estado={cita.estadoCita} />
                                    </td>
                                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => abrirDetalle(cita)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                        {!estadoEsFinal(cita) && (
                                            <Button variant="ghost" size="icon" title="Cambiar estado" onClick={() => abrirCambioEstado(cita)} className="h-8 w-8 rounded-lg">
                                                <RefreshCcw />
                                            </Button>
                                        )}
                                        {!estadoEsFinal(cita) && (
                                            <Button variant="ghost" size="icon" title="Cancelar cita" onClick={() => abrirCancelacion(cita)} className="h-8 w-8 rounded-lg text-destructive hover:text-destructive">
                                                <XCircle />
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal detalle */}
            {detalle && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 my-8 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-heading font-bold leading-tight">
                                    Cita #{detalle.id} · {formatearFecha(detalle.fecha)}
                                </h2>
                                <p className="text-xs text-muted-foreground font-mono">
                                    {detalle.horaInicio?.slice(0, 5)} – {detalle.horaFin?.slice(0, 5)} ({Number(detalle.duracionMinutos)} min)
                                </p>
                            </div>
                            <StatusBadge estado={detalle.estadoCita} />
                        </div>

                        {detalle.cargando ? (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : (
                            <>
                                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                    <dt className="text-muted-foreground">Cliente</dt>
                                    <dd className="font-medium">{nombreCompleto(detalle.cliente)}</dd>
                                    <dt className="text-muted-foreground">Correo cliente</dt>
                                    <dd>{detalle.cliente?.correo ?? "—"}</dd>
                                    <dt className="text-muted-foreground">Empleado</dt>
                                    <dd className="font-medium">{nombreCompleto(detalle.empleado?.usuario)}</dd>
                                    <dt className="text-muted-foreground">Especialidad</dt>
                                    <dd>{detalle.empleado?.especialidad?.nombre ?? "—"}</dd>
                                    <dt className="text-muted-foreground">Servicio</dt>
                                    <dd>{detalle.servicio?.nombre}</dd>
                                    <dt className="text-muted-foreground">Registró</dt>
                                    <dd>{nombreCompleto(detalle.creadoPor)}</dd>
                                </dl>

                                {(detalle.adicionales ?? []).length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Adicionales</p>
                                        <ul className="space-y-1">
                                            {detalle.adicionales.map((ad) => (
                                                <li key={ad.id} className="flex justify-between text-sm border-b border-dashed border-border pb-1">
                                                    <span>{ad.adicional?.nombre ?? ad.nombre}</span>
                                                    <span className="font-mono">{formatearMoneda(ad.precioAplicado ?? ad.precio)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 rounded-xl p-3">
                                    <dt className="text-muted-foreground">Precio servicio</dt>
                                    <dd className="text-right">{formatearMoneda(detalle.precioServicio)}</dd>
                                    <dt className="text-muted-foreground">Adicionales</dt>
                                    <dd className="text-right">{formatearMoneda(detalle.costoAdicionales)}</dd>
                                    <dt className="font-semibold">Costo total</dt>
                                    <dd className="text-right price-tag text-primary">{formatearMoneda(detalle.costoTotal)}</dd>
                                </dl>

                                {detalle.observaciones && (
                                    <p className="text-sm"><span className="text-muted-foreground">Observaciones:</span> {detalle.observaciones}</p>
                                )}

                                {detalle.estadoCita?.nombre?.toLowerCase() === "cancelada" && (
                                    <p className="text-sm text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                                        <strong>Motivo de cancelación:</strong> {detalle.motivoCancelacion}
                                    </p>
                                )}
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

            {/* Modal cambio de estado */}
            <ConfirmDialog
                abierto={!!cambioEstado}
                titulo="Cambiar estado de la cita"
                descripcion={
                    <>
                        Cita #{cambioEstado?.cita?.id} — estado actual{" "}
                        <StatusBadge estado={cambioEstado?.cita?.estadoCita} className="inline-flex align-middle mx-0.5" />
                    </>
                }
                textoConfirmar="Actualizar estado"
                procesando={procesandoEstado}
                onConfirmar={confirmarCambioEstado}
                onCerrar={() => setCambioEstado(null)}
                confirmarDeshabilitado={!cambioEstado?.nuevoId}
            >
                {estadosValidos.length > 0 ? (
                    <select
                        value={cambioEstado?.nuevoId ?? ""}
                        onChange={(e) => setCambioEstado((prev) => ({ ...prev, nuevoId: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                        <option value="">Selecciona el nuevo estado…</option>
                        {estadosValidos.map((es) => (
                            <option key={es.id} value={es.id}>
                                {es.nombre}
                            </option>
                        ))}
                    </select>
                ) : (
                    <p className="text-xs text-muted-foreground">Esta cita no admite más transiciones de estado.</p>
                )}
            </ConfirmDialog>

            {/* Modal cancelación */}
            {cancelacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <form onSubmit={confirmarCancelacion} className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold">Cancelar cita #{cancelacion.cita.id}</h2>
                        <p className="text-sm text-muted-foreground">
                            {nombreCompleto(cancelacion.cita.cliente)} · {formatearFecha(cancelacion.cita.fecha)} · {cancelacion.cita.horaInicio?.slice(0, 5)}
                        </p>
                        <div className="space-y-1.5">
                            <label htmlFor="motivo-cancel" className="text-sm font-medium">
                                Motivo de cancelación <span className="text-destructive">*</span>
                            </label>
                            <textarea
                                id="motivo-cancel"
                                rows={3}
                                value={motivo}
                                onChange={(e) => {
                                    setMotivo(e.target.value);
                                    setErrorMotivo("");
                                }}
                                placeholder="Explica brevemente el motivo (mínimo 5 caracteres)…"
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {errorMotivo && <p className="text-xs text-destructive">{errorMotivo}</p>}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" className="rounded-full" onClick={() => setCancelacion(null)} disabled={procesandoCancelacion}>
                                Volver
                            </Button>
                            <Button type="submit" variant="destructive" className="rounded-full px-6" disabled={procesandoCancelacion}>
                                {procesandoCancelacion && <Loader2 className="h-4 w-4 animate-spin" />}
                                Confirmar cancelación
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
