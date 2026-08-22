import { useMemo } from "react";
import { CalendarClock, Ban, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatearDuracion, horaAMinutos, minutosAHora, nombreCompleto, parsearFecha, seTrasladapan } from "@/lib/formato";

const PASO_MINUTOS = 15;

/**
 * Panel de agenda del empleado para una fecha específica.
 * Muestra horario del establecimiento, restricciones registradas,
 * citas existentes y los horarios de inicio disponibles.
 */
export function AgendaEmpleadoPanel({ agenda, fecha, duracionMinutos, horaSeleccionada, onSeleccionarHora, compacto = false }) {
    const infoFecha = parsearFecha(fecha);

    const slots = useMemo(() => {
        if (!agenda?.horarios?.length || !duracionMinutos) return [];
        const citasBloqueantes = agenda.citas ?? [];
        const restricciones = agenda.restricciones ?? [];

        if (restricciones.some((r) => r.todoElDia)) return [];

        const resultado = [];
        for (const horario of agenda.horarios) {
            const inicioRango = horaAMinutos(horario.horaInicio);
            const finRango = horaAMinutos(horario.horaFin);
            for (let m = inicioRango; m + duracionMinutos <= finRango; m += PASO_MINUTOS) {
                const finSlot = m + duracionMinutos;
                const chocaCita = citasBloqueantes.some((c) =>
                    seTrasladapan(m, finSlot, horaAMinutos(c.horaInicio), horaAMinutos(c.horaFin))
                );
                const chocaRestriccion = restricciones.some((r) => {
                    if (r.todoElDia || !r.horaInicio || !r.horaFin) return false;
                    return seTrasladapan(m, finSlot, horaAMinutos(r.horaInicio), horaAMinutos(r.horaFin));
                });
                const disponible = !chocaCita && !chocaRestriccion;
                resultado.push({
                    hora: minutosAHora(m),
                    disponible,
                    ocupadoPor: chocaCita ? "una cita" : chocaRestriccion ? "una restricción" : null,
                });
            }
        }
        return resultado;
    }, [agenda, duracionMinutos]);

    if (!agenda) {
        return (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Selecciona empleado y fecha para consultar la agenda.
            </div>
        );
    }

    const disponibles = slots.filter((s) => s.disponible).length;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <CalendarClock className="h-4 w-4" /> Agenda del empleado
                </h4>
                <span className="text-xs text-muted-foreground">{infoFecha?.fechaLarga}</span>
            </div>

            {/* Horario del establecimiento */}
            <div className="flex flex-wrap gap-2">
                {agenda.horarios?.length > 0 ? (
                    agenda.horarios.map((h) => (
                        <span key={`${h.id}-${h.horaInicio}`} className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-1 text-xs font-semibold">
                            Atención {h.horaInicio} – {h.horaFin}
                        </span>
                    ))
                ) : (
                    <span className="text-xs text-destructive">El establecimiento no atiende este día.</span>
                )}
            </div>

            {/* Restricciones */}
            {agenda.restricciones?.length > 0 && (
                <ul className="space-y-1.5">
                    {agenda.restricciones.map((r) => (
                        <li key={r.id} className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                            <Ban className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                            <span>
                                <strong>Restricción{r.empleadoId ? " del empleado" : " general"}:</strong>{" "}
                                {r.todoElDia ? "todo el día" : `${r.horaInicio} – ${r.horaFin}`} — {r.motivo}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {/* Citas existentes */}
            {!compacto && agenda.citas?.length > 0 && (
                <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Citas asignadas</p>
                    {agenda.citas.map((c) => (
                        <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
                            <span className="font-mono font-semibold">
                                {c.horaInicio} – {c.horaFin}
                            </span>
                            <span className="truncate flex-1 min-w-0">
                                {nombreCompleto(c.cliente)} · {c.servicio?.nombre}
                            </span>
                            <StatusBadge estado={c.estadoCita?.nombre ?? c.estadoCita} />
                        </div>
                    ))}
                </div>
            )}

            {/* Slots disponibles */}
            <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Hora de inicio{" "}
                    {duracionMinutos > 0 && (
                        <span className="normal-case font-normal tracking-normal">
                            (duración {formatearDuracion(duracionMinutos)} · {disponibles} horarios disponibles)
                        </span>
                    )}
                </p>
                {slots.length === 0 ? (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Ban className="h-3.5 w-3.5" /> No hay disponibilidad para esta fecha y duración.
                    </p>
                ) : (
                    <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-44 overflow-y-auto pr-1">
                        {slots.map((s) => (
                            <button
                                key={s.hora}
                                type="button"
                                disabled={!s.disponible}
                                title={s.disponible ? `Disponible ${s.hora}` : `Ocupado por ${s.ocupadoPor}`}
                                onClick={() => onSeleccionarHora(s.hora)}
                                className={cn(
                                    "rounded-lg px-1 py-1.5 text-[11px] font-mono font-semibold border transition-colors",
                                    s.disponible
                                        ? "border-border hover:border-primary hover:bg-primary/10 cursor-pointer"
                                        : "border-border bg-muted text-muted-foreground line-through opacity-60 cursor-not-allowed",
                                    horaSeleccionada === s.hora && "bg-primary text-primary-foreground border-primary hover:bg-primary hover:text-primary-foreground"
                                )}
                            >
                                {s.hora}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {disponibles > 0 && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <CircleCheck className="h-3.5 w-3.5" /> Hay horarios disponibles para registrar la cita.
                </p>
            )}
        </div>
    );
}
