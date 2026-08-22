import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, XCircle, CalendarDays, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AgendaEmpleadoPanel } from "@/components/ui/AgendaEmpleadoPanel";
import { useAuth, ROLES } from "@/components/context/AuthContext";
import {
    listarCitas,
    listarCitasPorCliente,
    listarCitasPorEmpleado,
    cancelarCita,
    getAgendaEmpleado,
} from "@/components/services";
import { formatearMoneda, formatearFecha, hoyISO, nombreCompleto } from "@/lib/formato";

export function MisCitasPage() {
    const { user, hasRole } = useAuth();
    const esAdmin = hasRole(ROLES.ADMIN);
    const esEmpleado = hasRole(ROLES.EMPLEADO);
    const esCliente = hasRole(ROLES.CLIENTE);

    const [citas, setCitas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("proximas");

    // Cancelación
    const [cancelando, setCancelando] = useState(null);
    const [motivo, setMotivo] = useState("");
    const [errorMotivo, setErrorMotivo] = useState("");
    const [procesando, setProcesando] = useState(false);

    // Agenda propia del empleado
    const [agendaFecha, setAgendaFecha] = useState(hoyISO());
    const [agenda, setAgenda] = useState(null);
    const [cargandoAgenda, setCargandoAgenda] = useState(false);

    async function cargarCitas() {
        setLoading(true);
        setError("");
        try {
            let lista;
            if (esAdmin) lista = await listarCitas();
            else if (esEmpleado && user?.empleado?.id) lista = await listarCitasPorEmpleado(user.empleado.id);
            else if (esCliente) lista = await listarCitasPorCliente(user.id);
            else lista = [];
            setCitas(Array.isArray(lista) ? lista : []);
        } catch (err) {
            setError(err.message || "No se pudieron cargar tus citas.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (user) cargarCitas();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // Cargar agenda del empleado cuando esté en su pestaña.
    useEffect(() => {
        if (!esEmpleado || !user?.empleado?.id) return;
        setCargandoAgenda(true);
        getAgendaEmpleado(user.empleado.id, agendaFecha)
            .then(setAgenda)
            .catch(() => setAgenda(null))
            .finally(() => setCargandoAgenda(false));
    }, [esEmpleado, user, agendaFecha]);

    function puedeCancelar(cita) {
        return cita.estadoCita?.permiteCancelacionCliente === true && cita.fecha >= hoyISO();
    }

    function abrirCancelacion(cita) {
        setMotivo("");
        setErrorMotivo("");
        setCancelando(cita);
    }

    async function confirmarCancelacion(e) {
        e.preventDefault();
        if (!motivo || motivo.trim().length < 5) {
            setErrorMotivo("El motivo debe tener al menos 5 caracteres.");
            return;
        }
        setProcesando(true);
        try {
            await cancelarCita(cancelando.id, motivo.trim());
            toast.success("Tu cita fue cancelada.");
            setCancelando(null);
            await cargarCitas();
        } catch (err) {
            setErrorMotivo(err.message || "No se pudo cancelar la cita.");
        } finally {
            setProcesando(false);
        }
    }

    /** Próximas: fecha >= hoy y no finalizadas/canceladas. Historial: el resto. */
    const citasFiltradas = useMemo(() => {
        const hoy = hoyISO();
        return [...citas]
            .filter((c) => {
                const final = ["finalizada", "cancelada"].includes(c.estadoCita?.nombre?.toLowerCase()) || c.fecha < hoy;
                if (filtroEstado === "proximas") return !final;
                if (filtroEstado === "historial") return final;
                return true;
            })
            .sort((a, b) =>
                filtroEstado === "proximas"
                    ? `${a.fecha} ${a.horaInicio}`.localeCompare(`${b.fecha} ${b.horaInicio}`)
                    : `${b.fecha} ${b.horaInicio}`.localeCompare(`${a.fecha} ${a.horaInicio}`)
            );
    }, [citas, filtroEstado]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-heading font-bold">
                        {esAdmin ? "Todas las citas" : esEmpleado ? "Mis citas asignadas" : "Mis citas"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {esAdmin
                            ? "Vista completa de las citas registradas."
                            : esCliente
                              ? "Consulta tus próximas citas y cancela si lo necesitas."
                              : "Citas asignadas a tu agenda."}
                    </p>
                </div>
                <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Filtrar citas"
                >
                    <option value="proximas">Próximas</option>
                    <option value="historial">Historial</option>
                    <option value="todas">Todas</option>
                </select>
            </div>

            {/* Pestaña de agenda para empleados */}
            {esEmpleado && user?.empleado?.id && (
                <details className="bg-card border border-border rounded-2xl shadow-xs p-5 group" open>
                    <summary className="cursor-pointer text-sm font-semibold flex items-center gap-2 select-none">
                        <CalendarClock className="h-4 w-4 text-primary" /> Mi agenda por fecha
                        <span className="ml-auto text-xs text-muted-foreground group-open:hidden">(mostrar)</span>
                    </summary>
                    <div className="pt-4 space-y-3">
                        <input
                            type="date"
                            value={agendaFecha}
                            min={hoyISO()}
                            onChange={(e) => setAgendaFecha(e.target.value)}
                            className="h-8 px-2 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        {cargandoAgenda ? (
                            <div className="py-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Cargando…
                            </div>
                        ) : (
                            <AgendaEmpleadoPanel agenda={agenda} fecha={agendaFecha} duracionMinutos={60} onSeleccionarHora={() => {}} />
                        )}
                    </div>
                </details>
            )}

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando citas…
                </div>
            ) : citasFiltradas.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <CalendarDays className="h-8 w-8" />
                    <p className="text-sm">
                        {filtroEstado === "proximas" ? "No tienes citas próximas." : "No hay citas para mostrar."}
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {citasFiltradas.map((cita) => (
                        <article key={cita.id} className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-3 flex flex-col">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-heading font-bold">{formatearFecha(cita.fecha)?.fechaLarga ?? cita.fecha}</p>
                                    <p className="text-xs font-mono text-muted-foreground">
                                        {cita.horaInicio} – {cita.horaFin}
                                    </p>
                                </div>
                                <StatusBadge estado={cita.estadoCita} />
                            </div>

                            <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm flex-1">
                                {!esCliente && (
                                    <>
                                        <dt className="text-muted-foreground">Cliente</dt>
                                        <dd className="font-medium">{nombreCompleto(cita.cliente)}</dd>
                                    </>
                                )}
                                {!esAdmin && (
                                    <>
                                        <dt className="text-muted-foreground">Empleado</dt>
                                        <dd>{nombreCompleto(cita.empleado?.usuario)}</dd>
                                    </>
                                )}
                                <dt className="text-muted-foreground col-span-2 mt-1">Servicio</dt>
                                <dd className="col-span-2">{cita.servicio?.nombre}</dd>
                                {Number(cita.costoAdicionales) > 0 && (
                                    <>
                                        <dt className="text-muted-foreground">Incluye adicionales</dt>
                                        <dd className="font-mono">+{formatearMoneda(cita.costoAdicionales)}</dd>
                                    </>
                                )}
                                <dt className="text-muted-foreground">Costo total</dt>
                                <dd className="price-tag text-primary text-lg">{formatearMoneda(cita.costoTotal)}</dd>
                            </dl>

                            {cita.estadoCita?.nombre?.toLowerCase() === "cancelada" && cita.motivoCancelacion && (
                                <p className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                                    <strong>Motivo:</strong> {cita.motivoCancelacion}
                                </p>
                            )}

                            {puedeCancelar(cita) && !esAdmin && (
                                <Button variant="destructive" size="sm" className="rounded-full self-start" onClick={() => abrirCancelacion(cita)}>
                                    <XCircle /> Cancelar cita
                                </Button>
                            )}
                        </article>
                    ))}
                </div>
            )}

            {/* Modal cancelación */}
            {cancelando && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <form onSubmit={confirmarCancelacion} className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold">Cancelar cita</h2>
                        <p className="text-sm text-muted-foreground">
                            {formatearFecha(cancelando.fecha)?.fechaLarga ?? cancelando.fecha} · {cancelando.horaInicio} ·{" "}
                            {cancelando.servicio?.nombre}
                        </p>
                        <div className="space-y-1.5">
                            <label htmlFor="mi-motivo" className="text-sm font-medium">
                                Motivo de cancelación <span className="text-destructive">*</span>
                            </label>
                            <textarea
                                id="mi-motivo"
                                rows={3}
                                value={motivo}
                                onChange={(e) => {
                                    setMotivo(e.target.value);
                                    setErrorMotivo("");
                                }}
                                placeholder="Cuéntanos brevemente el motivo…"
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {errorMotivo && <p className="text-xs text-destructive">{errorMotivo}</p>}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" className="rounded-full" onClick={() => setCancelando(null)} disabled={procesando}>
                                Volver
                            </Button>
                            <Button type="submit" variant="destructive" className="rounded-full px-6" disabled={procesando}>
                                {procesando && <Loader2 className="h-4 w-4 animate-spin" />}
                                Confirmar
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
