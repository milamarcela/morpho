import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, CalendarClock, Ban, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useEmpleadoActual } from "@/components/hooks/useEmpleadoActual";
import { getAgendaEmpleado } from "@/components/services";
import {
    hoyISO,
    parsearFecha,
    horaAMinutos,
    minutosAHora,
    nombreCompleto,
    seTrasladapan,
} from "@/lib/formato";

const PASO_MINUTOS = 15;

/** Suma días a una fecha "YYYY-MM-DD". */
function sumarDias(fechaISO, dias) {
    const [y, m, d] = fechaISO.split("-").map(Number);
    const fecha = new Date(Date.UTC(y, m - 1, d));
    fecha.setUTCDate(fecha.getUTCDate() + dias);
    return fecha.toISOString().slice(0, 10);
}

/**
 * Agenda individual del empleado: horario del establecimiento,
 * restricciones, sus propias citas y los intervalos libres del día.
 */
export function AgendaEmpleadoPage() {
    const { empleado, loading: cargandoEmpleado, error: errorEmpleado } = useEmpleadoActual();
    const [fecha, setFecha] = useState(hoyISO());
    const [agenda, setAgenda] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!empleado?.id || !fecha) return;
        let vigente = true;
        setLoading(true);
        setError("");
        getAgendaEmpleado(empleado.id, fecha)
            .then((data) => vigente && setAgenda(data))
            .catch((err) => {
                if (!vigente) return;
                setAgenda(null);
                setError(err.message || "No se pudo consultar la agenda.");
            })
            .finally(() => vigente && setLoading(false));
        return () => {
            vigente = false;
        };
    }, [empleado?.id, fecha]);

    // Intervalos libres de al menos un paso (disponibilidad del día)
    const espaciosLibres = useMemo(() => {
        if (!agenda?.horarios?.length) return [];
        if ((agenda.restricciones ?? []).some((r) => r.todoElDia)) return [];

        const citas = agenda.citas ?? [];
        const restricciones = agenda.restricciones ?? [];
        const ocupados = [
            ...citas.map((c) => ({ inicio: horaAMinutos(c.horaInicio), fin: horaAMinutos(c.horaFin) })),
            ...restricciones
                .filter((r) => !r.todoElDia && r.horaInicio && r.horaFin)
                .map((r) => ({ inicio: horaAMinutos(r.horaInicio), fin: horaAMinutos(r.horaFin) })),
        ];

        const libres = [];
        for (const horario of agenda.horarios) {
            let cursor = horaAMinutos(horario.horaInicio);
            const finRango = horaAMinutos(horario.horaFin);
            while (cursor < finRango) {
                const choque = ocupados.find((o) => seTrasladapan(cursor, cursor + 1, o.inicio, o.fin));
                if (choque) {
                    cursor = choque.fin;
                    continue;
                }
                // Extiende el bloque libre hasta el próximo obstáculo o el fin del rango
                let finBloque = finRango;
                for (const o of ocupados) {
                    if (o.inicio >= cursor && o.inicio < finBloque) finBloque = o.inicio;
                }
                if (finBloque - cursor >= PASO_MINUTOS) {
                    libres.push({ inicio: minutosAHora(cursor), fin: minutosAHora(finBloque) });
                }
                cursor = finBloque;
            }
        }
        return libres;
    }, [agenda]);

    const infoFecha = parsearFecha(fecha);

    if (cargandoEmpleado) {
        return (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Cargando tu perfil…
            </div>
        );
    }

    if (!empleado) {
        return (
            <div className="py-16 flex flex-col items-center gap-2 text-center rounded-2xl border border-dashed border-border">
                <SearchX className="h-8 w-8" />
                <p className="text-sm font-medium">No se encontró tu registro de empleado.</p>
                <p className="text-xs text-muted-foreground">{errorEmpleado || "Contacta al administrador del establecimiento."}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Selector de fecha */}
            <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="icon" className="rounded-full h-9 w-9" onClick={() => setFecha((f) => sumarDias(f, -1))} aria-label="Día anterior">
                    <ChevronLeft />
                </Button>
                <input
                    type="date"
                    value={fecha}
                    onChange={(e) => e.target.value && setFecha(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    aria-label="Fecha de la agenda"
                />
                <Button variant="outline" size="icon" className="rounded-full h-9 w-9" onClick={() => setFecha((f) => sumarDias(f, 1))} aria-label="Día siguiente">
                    <ChevronRight />
                </Button>
                {fecha !== hoyISO() && (
                    <Button variant="ghost" size="sm" onClick={() => setFecha(hoyISO())}>
                        Hoy
                    </Button>
                )}
                <p className="text-sm text-muted-foreground ml-auto capitalize">{infoFecha?.fechaLarga}</p>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Consultando tu agenda…
                </div>
            ) : !agenda ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <CalendarClock className="h-8 w-8" />
                    <p className="text-sm">Sin información de agenda para esta fecha.</p>
                </div>
            ) : (
                <div className="grid lg:grid-cols-5 gap-6 items-start">
                    {/* Columna principal: disponibilidad */}
                    <div className="lg:col-span-3 space-y-4">
                        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <CalendarClock className="h-4 w-4" /> Disponibilidad del día
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {(agenda.horarios ?? []).length > 0 ? (
                                    agenda.horarios.map((h) => (
                                        <span key={`${h.id}-${h.horaInicio}`} className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-1 text-xs font-semibold">
                                            Atención {h.horaInicio} – {h.horaFin}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs text-destructive">El establecimiento no atiende este día.</span>
                                )}
                            </div>

                            {(agenda.restricciones ?? []).length > 0 && (
                                <ul className="space-y-1.5">
                                    {agenda.restricciones.map((r) => (
                                        <li key={r.id} className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                                            <Ban className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                                            <span>
                                                <strong>{r.empleadoId ? "Restricción propia" : "Restricción general"}:</strong>{" "}
                                                {r.todoElDia ? "todo el día" : `${r.horaInicio} – ${r.horaFin}`} — {r.motivo}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Espacios libres</p>
                                {espaciosLibres.length === 0 ? (
                                    <p className="text-xs text-muted-foreground">Sin espacios disponibles para esta fecha.</p>
                                ) : (
                                    <div className="flex flex-wrap gap-1.5">
                                        {espaciosLibres.map((e) => (
                                            <span key={`${e.inicio}-${e.fin}`} className="rounded-lg border border-emerald-300 dark:border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 text-[11px] font-mono font-semibold">
                                                {e.inicio} – {e.fin}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Columna secundaria: citas propias del día */}
                    <div className="lg:col-span-2 space-y-4 lg:sticky lg:top-24">
                        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-3">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                Mis citas ({(agenda.citas ?? []).length})
                            </h3>
                            {(agenda.citas ?? []).length === 0 ? (
                                <p className="text-sm text-muted-foreground">No tienes citas asignadas este día.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {[...agenda.citas]
                                        .sort((a, b) => a.horaInicio?.localeCompare(b.horaInicio))
                                        .map((c) => (
                                            <li key={c.id} className="rounded-xl border border-border p-3 space-y-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-mono text-sm font-semibold">
                                                        {c.horaInicio?.slice(0, 5)} – {c.horaFin?.slice(0, 5)}
                                                    </span>
                                                    <StatusBadge estado={c.estadoCita} />
                                                </div>
                                                <p className="text-sm font-medium truncate">{nombreCompleto(c.cliente)}</p>
                                                <p className="text-xs text-muted-foreground truncate">{c.servicio?.nombre}</p>
                                            </li>
                                        ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
