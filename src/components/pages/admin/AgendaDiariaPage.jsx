import { useEffect, useMemo, useState } from "react";
import { Loader2, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getAgendaDiaria } from "@/components/services/citasService";
import { formatearFecha, hoyISO, horaAMinutos, minutosAHora, nombreCompleto, seTrasladapan } from "@/lib/formato";

const PASO = 30; // minutos por fila

export function AgendaDiariaPage() {
    const [fecha, setFecha] = useState(hoyISO());
    const [agenda, setAgenda] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let vigente = true;
        setLoading(true);
        setError("");
        getAgendaDiaria(fecha)
            .then((data) => vigente && setAgenda(data))
            .catch((err) => {
                if (!vigente) return;
                setAgenda(null);
                setError(err.message || "No se pudo cargar la agenda diaria.");
            })
            .finally(() => vigente && setLoading(false));
        return () => {
            vigente = false;
        };
    }, [fecha]);

    /**
     * Filas de tiempo (PASO minutos) cubriendo todos los rangos de atención del día,
     * y celdas por empleado con citas/restricciones.
     */
    const { filas, rangoMin } = useMemo(() => {
        const horarios = agenda?.horarios ?? [];
        if (horarios.length === 0) return { filas: [], rangoMin: null };
        const inicio = Math.min(...horarios.map((h) => horaAMinutos(h.horaInicio)));
        const fin = Math.max(...horarios.map((h) => horaAMinutos(h.horaFin)));
        const filasLocales = [];
        for (let m = inicio; m < fin; m += PASO) filasLocales.push(m);
        return { filas: filasLocales, rangoMin: { inicio, fin } };
    }, [agenda]);

    const empleados = useMemo(
        () =>
            (agenda?.empleados ?? [])
                .filter((e) => e.activo && (e.usuario?.activo ?? true))
                .sort((a, b) => nombreCompleto(a.usuario)?.localeCompare(nombreCompleto(b.usuario)) ?? 0),
        [agenda]
    );

    /** Busca la cita que ocupa el inicio de esta fila en este empleado. */
    function citaEnSlot(emp, minuto) {
        return emp.citas?.find(
            (c) => c.estadoCita && horaAMinutos(c.horaInicio) <= minuto && minuto < horaAMinutos(c.horaFin)
        );
    }

    function restriccionEnSlot(emp, minuto) {
        const finFila = minuto + PASO;
        return (emp.restricciones ?? []).some((r) => {
            if (r.todoElDia) return true;
            if (!r.horaInicio || !r.horaFin) return false;
            return seTrasladapan(minuto, finFila, horaAMinutos(r.horaInicio), horaAMinutos(r.horaFin));
        });
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" /> Vista general del día: {formatearFecha(fecha)?.fechaLarga}
                </p>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-full" onClick={() => setFecha(hoyISO())}>
                        Hoy
                    </Button>
                    <input
                        type="date"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                        className="h-8 px-2 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                        aria-label="Fecha de la agenda"
                    />
                </div>
            </div>

            {/* Restricciones generales */}
            {agenda?.restriccionesGenerales?.length > 0 && (
                <ul className="space-y-1">
                    {agenda.restriccionesGenerales.map((r) => (
                        <li key={r.id} className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                            <strong>Restricción general {formatearFecha(r.fecha)?.fechaCorta ?? ""}:</strong>{" "}
                            {r.todoElDia ? "todo el día" : `${r.horaInicio} – ${r.horaFin}`} — {r.motivo}
                        </li>
                    ))}
                </ul>
            )}

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando agenda…
                </div>
            ) : !agenda || filas.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <CalendarDays className="h-8 w-8" />
                    <p className="text-sm">El establecimiento no atiende esta fecha.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full border-collapse text-xs min-w-max">
                        <thead>
                            <tr>
                                <th className="sticky left-0 bg-card z-10 border-b border-border px-3 py-2.5 text-left text-[11px] uppercase tracking-widest text-muted-foreground w-20">
                                    Hora
                                </th>
                                {empleados.map((emp) => (
                                    <th key={emp.id} className="border-b border-l border-border px-3 py-2.5 text-left min-w-44">
                                        <p className="font-semibold text-sm">{nombreCompleto(emp.usuario)}</p>
                                        <p className="font-mono font-normal text-[10px] text-muted-foreground">{emp.codigoEmpleado}</p>
                                    </th>
                                ))}
                                {empleados.length === 0 && (
                                    <th className="border-b border-border px-4 py-3 text-center text-muted-foreground font-normal">
                                        No hay empleados activos.
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {filas.map((minuto) => (
                                <tr key={minuto}>
                                    <td className="sticky left-0 bg-card z-10 border-b border-border px-3 py-1.5 font-mono text-[11px] text-muted-foreground align-top">
                                        {minutosAHora(minuto)}
                                    </td>
                                    {empleados.map((emp) => {
                                        // La cita se dibuja una sola vez, en su fila de inicio.
                                        const citaInicio = emp.citas?.find((c) => horaAMinutos(c.horaInicio) === minuto);
                                        const ocupado = citaEnSlot(emp, minuto);
                                        const restringido = !ocupado && restriccionEnSlot(emp, minuto);
                                        const dentroHorario =
                                            rangoMin && minuto >= rangoMin.inicio && minuto < rangoMin.fin;

                                        if (citaInicio) {
                                            return (
                                                <td key={emp.id} className="border-b border-l border-border p-1 align-middle" rowSpan={Math.ceil((horaAMinutos(citaInicio.horaFin) - minuto) / PASO)}>
                                                    <div className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-1.5 space-y-0.5">
                                                        <p className="font-mono font-bold text-primary leading-tight">
                                                            {citaInicio.horaInicio} – {citaInicio.horaFin}
                                                        </p>
                                                        <p className="font-semibold leading-tight">{nombreCompleto(citaInicio.cliente)}</p>
                                                        <p className="truncate text-muted-foreground leading-tight" title={citaInicio.servicio?.nombre}>
                                                            {citaInicio.servicio?.nombre}
                                                        </p>
                                                        <StatusBadge estado={citaInicio.estadoCita} className="scale-90 origin-left" />
                                                    </div>
                                                </td>
                                            );
                                        }
                                        if (ocupado) {
                                            return <td key={emp.id} className="border-b border-l border-border p-0" />;
                                        }
                                        return (
                                            <td
                                                key={emp.id}
                                                title={restringido ? "Restringido" : undefined}
                                                className={`border-b border-l border-border h-9 ${restringido ? "bg-red-500/10 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(239,68,68,0.15)_4px,rgba(239,68,68,0.15)_8px)]" : ""} ${!dentroHorario ? "opacity-40" : ""}`}
                                            />
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground px-1">
                <span className="flex items-center gap-1.5"><span className="inline-block w-6 h-3 rounded bg-primary/20 border border-primary/40" /> Cita</span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-6 h-3 rounded bg-red-500/15 border border-red-500/30" /> Restricción</span>
                <span>Intervalo de {PASO} minutos.</span>
            </div>
        </div>
    );
}
