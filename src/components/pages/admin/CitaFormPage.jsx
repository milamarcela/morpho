import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Loader2, CalendarPlus, CircleCheck, CircleX, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgendaEmpleadoPanel } from "@/components/ui/AgendaEmpleadoPanel";
import { useAuth } from "@/components/context/AuthContext";
import {
    getUsuarios,
    listarServiciosActivos,
    listarAdicionalesActivos,
    listarEmpleadosActivos,
    getEstadosCita,
    getAgendaEmpleado,
    consultarDisponibilidad,
    crearCita,
    actualizarCita,
    getCita,
} from "@/components/services";
import { formatearMoneda, formatearDuracion, formatearFecha, hoyISO, nombreCompleto, sumarMinutos } from "@/lib/formato";

const FORM_VACIO = {
    clienteId: "",
    servicioId: "",
    empleadoId: "",
    fecha: hoyISO(),
    horaInicio: "",
    observaciones: "",
    adicionalIds: [],
};

/**
 * Formulario de cita reutilizable.
 * - destino: a dónde volver al guardar/cancelar (por defecto el panel admin).
 * - empleadoIdRestringido: si se indica, solo permite editar citas asignadas
 *   a ese empleado (usado por el panel del empleado).
 */
export function CitaFormPage({ destino = "/admin/citas", empleadoIdRestringido = null }) {
    const { id } = useParams();
    const esEdicion = !!id;
    const navigate = useNavigate();
    const { user } = useAuth();

    const [clientes, setClientes] = useState([]);
    const [servicios, setServicios] = useState([]);
    const [adicionales, setAdicionales] = useState([]);
    const [estadoPendienteId, setEstadoPendienteId] = useState(1);
    const [citaOriginal, setCitaOriginal] = useState(null);

    const [form, setForm] = useState(FORM_VACIO);
    const [empleadosOpciones, setEmpleadosOpciones] = useState([]);
    const [agenda, setAgenda] = useState(null);
    const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
    const [cargandoAgenda, setCargandoAgenda] = useState(false);
    const [cargandoCita, setCargandoCita] = useState(esEdicion);
    const [noEditable, setNoEditable] = useState(false);
    const [sinPermiso, setSinPermiso] = useState(false);

    const [disponibilidad, setDisponibilidad] = useState({ verificando: false, disponible: null, motivo: "" });
    const [errores, setErrores] = useState({});
    const [guardando, setGuardando] = useState(false);

    // Evita que el chequeo de disponibilidad corra mientras se carga el formulario de edición
    const hidratandoRef = useRef(esEdicion);
    const timerDispRef = useRef(null);

    // Carga inicial
    useEffect(() => {
        let vigente = true;
        (async () => {
            try {
                const [listaClientes, listaServicios, listaAdicionales, estados] = await Promise.all([
                    getUsuarios("Cliente"),
                    listarServiciosActivos(),
                    listarAdicionalesActivos(),
                    getEstadosCita(),
                ]);
                if (!vigente) return;
                setClientes(Array.isArray(listaClientes) ? listaClientes : []);
                setServicios(Array.isArray(listaServicios) ? listaServicios : []);
                setAdicionales(Array.isArray(listaAdicionales) ? listaAdicionales : []);
                setEstadoPendienteId(estados.find((e) => e.nombre.toLowerCase() === "pendiente")?.id ?? 1);

                if (esEdicion) {
                    const cita = await getCita(id);
                    if (!vigente) return;
                    setCitaOriginal(cita);
                    if (
                        empleadoIdRestringido != null &&
                        Number(cita.empleadoId) !== Number(empleadoIdRestringido)
                    ) {
                        setSinPermiso(true);
                        return;
                    }
                    if (!cita.estadoCita?.permiteEdicion) {
                        setNoEditable(true);
                        return;
                    }
                    // El API no llena los adicionales de la cita
                    const idsHidratados = (cita.adicionales ?? [])
                        .map((ad) => ad.adicional?.id ?? ad.adicionalId ?? ad.id)
                        .filter((v) => v != null);
                    setForm({
                        clienteId: String(cita.clienteId),
                        servicioId: String(cita.servicioId),
                        empleadoId: String(cita.empleadoId),
                        fecha: cita.fecha.slice(0, 10),
                        horaInicio: cita.horaInicio.slice(0, 5),
                        observaciones: cita.observaciones ?? "",
                        adicionalIds: idsHidratados.length > 0 ? idsHidratados : [],
                    });
                    const emps = await listarEmpleadosActivos(Number(cita.servicioId));
                    if (!vigente) return;
                    let opciones = Array.isArray(emps) ? emps : [];
                    if (!opciones.some((e) => e.id === cita.empleadoId) && cita.empleado) {
                        opciones = [...opciones, cita.empleado];
                    }
                    setEmpleadosOpciones(opciones);
                }
            } catch (err) {
                toast.error(err.message || "No se pudieron cargar los datos del formulario.");
            } finally {
                if (vigente) {
                    setCargandoCatalogos(false);
                    setCargandoCita(false);
                    requestAnimationFrame(() => {
                        hidratandoRef.current = false;
                    });
                }
            }
        })();
        return () => {
            vigente = false;
        };
        // ya sirveeeee, es para deshabilitar el aviso eslint-disable
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]); //Cierra el hook indicando que el código dentro del useEffect 
    //solo se volverá a ejecutar si la variable id cambia

    // Agenda del empleado según servicio,empleado y fecha
    useEffect(() => {
        if (!form.empleadoId || !form.fecha) {
            setAgenda(null);
            return;
        }
        let vigente = true;
        setCargandoAgenda(true);
        getAgendaEmpleado(Number(form.empleadoId), form.fecha)
            .then((data) => vigente && setAgenda(data))
            .catch(() => vigente && setAgenda(null))
            .finally(() => vigente && setCargandoAgenda(false));
        return () => {
            vigente = false;
        };
    }, [form.empleadoId, form.fecha]);

    // Selecciones derivadas 
    const servicioSel = useMemo(() => servicios.find((s) => s.id === Number(form.servicioId)), [servicios, form.servicioId]);
    const duracionMinutos = Number(servicioSel?.duracionMinutos ?? 0);
    const precioServicio = Number(servicioSel?.precioBase ?? 0);
    const costoAdicionales = useMemo(
        () =>
            form.adicionalIds.reduce((total, aid) => {
                const ad = adicionales.find((a) => a.id === aid);
                return total + Number(ad?.precio ?? 0);
            }, 0),
        [form.adicionalIds, adicionales]
    );
    const costoTotal = precioServicio + costoAdicionales;
    const horaFin = form.horaInicio && duracionMinutos > 0 ? sumarMinutos(form.horaInicio, duracionMinutos) : "";

    // Chequeo de disponibilidad en el api
    useEffect(() => {
        if (hidratandoRef.current || !form.servicioId || !form.empleadoId || !form.fecha || !form.horaInicio || !horaFin) {
            setDisponibilidad({ verificando: false, disponible: null, motivo: "" });
            return;
        }
        clearTimeout(timerDispRef.current);
        setDisponibilidad((prev) => ({ ...prev, verificando: true }));
        timerDispRef.current = setTimeout(async () => {
            try {
                const payload = {
                    empleadoId: Number(form.empleadoId),
                    servicioId: Number(form.servicioId),
                    fecha: form.fecha,
                    horaInicio: form.horaInicio,
                    horaFin,
                };
                if (esEdicion) payload.citaIdExcluir = Number(id);
                const res = await consultarDisponibilidad(payload);
                setDisponibilidad({ verificando: false, disponible: !!res.disponible, motivo: res.motivo ?? "" });
            } catch (err) {
                setDisponibilidad({ verificando: false, disponible: false, motivo: err.message });
            }
        }, 400);
        return () => clearTimeout(timerDispRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.servicioId, form.empleadoId, form.fecha, form.horaInicio, horaFin, id]);

    function setCampo(campo, valor) {
        setErrores((prev) => ({ ...prev, [campo]: undefined }));
        setForm((prev) => ({ ...prev, [campo]: valor }));
    }

    async function cambiarServicio(valor) {
        setForm((prev) => ({ ...prev, servicioId: valor, empleadoId: "", horaInicio: "" }));
        setAgenda(null);
        if (!valor) {
            setEmpleadosOpciones([]);
            return;
        }
        try {
            const emps = await listarEmpleadosActivos(Number(valor));
            setEmpleadosOpciones(Array.isArray(emps) ? emps : []);
        } catch {
            setEmpleadosOpciones([]);
            toast.error("No se pudieron cargar los empleados para este servicio.");
        }
    }

    function cambiarEmpleadoOFecha(campo, valor) {
        setForm((prev) => ({ ...prev, [campo]: valor, horaInicio: "" }));
    }

    function toggleAdicional(aid) {
        setForm((prev) => ({
            ...prev,
            adicionalIds: prev.adicionalIds.includes(aid)
                ? prev.adicionalIds.filter((x) => x !== aid)
                : [...prev.adicionalIds, aid],
        }));
    }

    function validar() {
        const errs = {};
        if (!form.clienteId) errs.clienteId = "Selecciona el cliente.";
        if (!form.servicioId) errs.servicioId = "Selecciona el servicio.";
        if (!form.empleadoId) errs.empleadoId = "Selecciona el empleado.";
        if (!form.fecha) errs.fecha = "Selecciona la fecha.";
        else if (form.fecha < hoyISO()) errs.fecha = "La fecha no puede ser anterior a hoy.";
        if (!form.horaInicio) errs.horaInicio = "Selecciona la hora de inicio en la agenda.";
        else if (!disponibilidad.disponible && !disponibilidad.verificando)
            errs.horaInicio = disponibilidad.motivo || "El horario seleccionado no está disponible.";
        return errs;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const errs = validar();
        setErrores(errs);
        if (Object.keys(errs).length > 0) {
            toast.error("Revisa los datos del formulario.");
            return;
        }

        setGuardando(true);
        try {
            const payload = {
                clienteId: Number(form.clienteId),
                empleadoId: Number(form.empleadoId),
                servicioId: Number(form.servicioId),
                fecha: form.fecha,
                horaInicio: form.horaInicio,
                horaFin,
                duracionMinutos,
                precioServicio,
                costoAdicionales,
                costoTotal,
                observaciones: form.observaciones.trim() || null,
                adicionalIds: form.adicionalIds,
            };
            // El DTO de creación incluye estos campos, el de edición los rechaza.
            if (esEdicion) {
                await actualizarCita(id, payload);
                toast.success("Cita actualizada correctamente.");
            } else {
                payload.estadoCitaId = estadoPendienteId;
                payload.creadoPorUsuarioId = user?.id;
                await crearCita(payload);
                toast.success("Cita registrada correctamente.");
            }
            navigate(destino);
        } catch (err) {
            toast.error(err.message || "No se pudo guardar la cita.");
        } finally {
            setGuardando(false);
        }
    }

    if (cargandoCatalogos || cargandoCita) {
        return (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Preparando formulario…
            </div>
        );
    }

    if (noEditable) {
        return (
            <div className="py-16 flex flex-col items-center gap-3 text-center rounded-2xl border border-dashed border-border">
                <CircleX className="h-8 w-8 text-destructive" />
                <p className="text-sm font-medium">Esta cita no admite edición.</p>
                <p className="text-xs text-muted-foreground">Solo las citas en estados editables pueden modificarse.</p>
                <Button variant="outline" className="rounded-full" onClick={() => navigate(destino)}>
                    Volver al listado
                </Button>
            </div>
        );
    }

    if (sinPermiso) {
        return (
            <div className="py-16 flex flex-col items-center gap-3 text-center rounded-2xl border border-dashed border-border">
                <CircleX className="h-8 w-8 text-destructive" />
                <p className="text-sm font-medium">No puedes editar esta cita.</p>
                <p className="text-xs text-muted-foreground">Solo puedes modificar citas que están asignadas a ti.</p>
                <Button variant="outline" className="rounded-full" onClick={() => navigate(destino)}>
                    Volver al listado
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-5 gap-6 items-start">
            {/* Columna izquierda en datos */}
            <div className="lg:col-span-3 space-y-4 bg-card border border-border rounded-2xl p-6 shadow-xs">
                <h2 className="text-lg font-heading font-bold flex items-center gap-2">
                    <CalendarPlus className="h-5 w-5 text-primary" />
                    {esEdicion ? `Editar cita #${id}` : "Registrar nueva cita"}
                </h2>

                <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <label htmlFor="cita-cliente" className="text-sm font-medium">
                            Cliente <span className="text-destructive">*</span>
                        </label>
                        <select
                            id="cita-cliente"
                            value={form.clienteId}
                            onChange={(e) => setCampo("clienteId", e.target.value)}
                            className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            required
                        >
                            <option value="">Selecciona un cliente…</option>
                            {(esEdicion && citaOriginal?.cliente && !clientes.some((c) => c.id === citaOriginal.clienteId)
                                ? [...clientes, citaOriginal.cliente]
                                : clientes
                            ).map((c) => (
                                <option key={c.id} value={c.id}>
                                    {nombreCompleto(c)}
                                </option>
                            ))}
                        </select>
                        {errores.clienteId && <p className="text-xs text-destructive">{errores.clienteId}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="cita-servicio" className="text-sm font-medium">
                            Servicio <span className="text-destructive">*</span>
                        </label>
                        <select
                            id="cita-servicio"
                            value={form.servicioId}
                            onChange={(e) => cambiarServicio(e.target.value)}
                            className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            required
                        >
                            <option value="">Selecciona un servicio…</option>
                            {servicios.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.nombre} · {formatearMoneda(s.precioBase)} · {formatearDuracion(s.duracionMinutos)}
                                </option>
                            ))}
                        </select>
                        {errores.servicioId && <p className="text-xs text-destructive">{errores.servicioId}</p>}
                    </div>
                </div>

                {/* Adicionales de la cita */}
                <fieldset className="space-y-1.5 rounded-xl border border-border p-4">
                    <legend className="px-1 text-sm font-medium">Servicios adicionales</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                        {adicionales.length === 0 && (
                            <p className="col-span-2 text-xs text-muted-foreground">No hay adicionales disponibles.</p>
                        )}
                        {adicionales.map((ad) => (
                            <label key={ad.id} className="flex items-center justify-between gap-2 text-sm rounded-lg px-2 py-1.5 hover:bg-muted cursor-pointer">
                                <span className="flex items-center gap-2 min-w-0">
                                    <input
                                        type="checkbox"
                                        checked={form.adicionalIds.includes(ad.id)}
                                        onChange={() => toggleAdicional(ad.id)}
                                        className="h-4 w-4 accent-[var(--primary)]"
                                    />
                                    <span className="truncate">{ad.nombre}</span>
                                </span>
                                <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">+{formatearMoneda(ad.precio)}</span>
                            </label>
                        ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">Los adicionales aumentan el costo total sin modificar la duración.</p>
                </fieldset>

                <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <label htmlFor="cita-empleado" className="text-sm font-medium">
                            Empleado <span className="text-destructive">*</span>
                        </label>
                        <select
                            id="cita-empleado"
                            value={form.empleadoId}
                            onChange={(e) => cambiarEmpleadoOFecha("empleadoId", e.target.value)}
                            disabled={!form.servicioId}
                            className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                            required
                        >
                            <option value="">
                                {form.servicioId ? "Selecciona un empleado…" : "Primero elige un servicio"}
                            </option>
                            {empleadosOpciones.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {nombreCompleto(emp.usuario)} ({emp.codigoEmpleado})
                                </option>
                            ))}
                        </select>
                        <p className="text-[11px] text-muted-foreground">Solo empleados activos que realizan el servicio elegido.</p>
                        {errores.empleadoId && <p className="text-xs text-destructive">{errores.empleadoId}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="cita-fecha" className="text-sm font-medium">
                            Fecha <span className="text-destructive">*</span>
                        </label>
                        <input
                            id="cita-fecha"
                            type="date"
                            min={hoyISO()}
                            value={form.fecha}
                            onChange={(e) => cambiarEmpleadoOFecha("fecha", e.target.value)}
                            className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            required
                        />
                        <p className="text-[11px] text-muted-foreground">{formatearFecha(form.fecha)?.fechaLarga}</p>
                        {errores.fecha && <p className="text-xs text-destructive">{errores.fecha}</p>}
                    </div>
                </div>

                {/* Agenda y selección de hora */}
                <div className="space-y-2">
                    <label className="text-sm font-medium block">
                        Hora de inicio <span className="text-destructive">*</span>
                    </label>
                    {cargandoAgenda ? (
                        <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground rounded-xl border border-dashed border-border">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Consultando agenda…
                        </div>
                    ) : (
                        <AgendaEmpleadoPanel
                            agenda={agenda && form.empleadoId ? agenda : null}
                            fecha={form.fecha}
                            duracionMinutos={duracionMinutos}
                            horaSeleccionada={form.horaInicio}
                            onSeleccionarHora={(hora) => setCampo("horaInicio", hora)}
                        />
                    )}
                    {errores.horaInicio && <p className="text-xs text-destructive">{errores.horaInicio}</p>}
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="cita-obs" className="text-sm font-medium">
                        Observaciones
                    </label>
                    <textarea
                        id="cita-obs"
                        rows={3}
                        maxLength={500}
                        value={form.observaciones}
                        onChange={(e) => setCampo("observaciones", e.target.value)}
                        placeholder="Notas sobre la cita (opcional)…"
                        className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>
            </div>

            {/* Columna derecha, q es el resumen */}
            <div className="lg:col-span-2 space-y-4 lg:sticky lg:top-24">
                <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Resumen de la cita</h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        <dt className="text-muted-foreground">Fecha</dt>
                        <dd>{form.fecha}</dd>
                        <dt className="text-muted-foreground">Horario</dt>
                        <dd className="font-mono">{form.horaInicio ? `${form.horaInicio} – ${horaFin}` : "—"}</dd>
                        <dt className="text-muted-foreground">Duración</dt>
                        <dd>{duracionMinutos > 0 ? formatearDuracion(duracionMinutos) : "—"}</dd>
                        <dt className="text-muted-foreground">Precio servicio</dt>
                        <dd>{formatearMoneda(precioServicio)}</dd>
                        <dt className="text-muted-foreground">Adicionales ({form.adicionalIds.length})</dt>
                        <dd>{formatearMoneda(costoAdicionales)}</dd>
                        <dt className="font-semibold pt-1 border-t border-border">Costo total</dt>
                        <dd className="pt-1 border-t border-border price-tag text-primary text-lg">{formatearMoneda(costoTotal)}</dd>
                    </dl>
                </div>

                {/* Estado de disponibilidad */}
                {form.horaInicio && (
                    <div
                        className={`rounded-xl border px-4 py-3 text-sm flex items-start gap-2 ${disponibilidad.verificando
                                ? "border-border bg-muted text-muted-foreground"
                                : disponibilidad.disponible
                                    ? "border-emerald-300 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                    : "border-red-300 bg-red-500/10 text-red-600 dark:text-red-400"
                            }`}
                    >
                        {disponibilidad.verificando ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin shrink-0 mt-0.5" /> Verificando disponibilidad…
                            </>
                        ) : disponibilidad.disponible ? (
                            <>
                                <CircleCheck className="h-4 w-4 shrink-0 mt-0.5" /> Horario disponible.
                            </>
                        ) : (
                            <>
                                <CircleX className="h-4 w-4 shrink-0 mt-0.5" /> {disponibilidad.motivo || "Horario no disponible."}
                            </>
                        )}
                    </div>
                )}

                {!esEdicion && (
                    <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground px-1">
                        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        La cita se registrará con estado Pendiente a nombre de {nombreCompleto(user)}.
                    </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                    <Button type="button" variant="outline" className="rounded-full" onClick={() => navigate(destino)} disabled={guardando}>
                        Cancelar
                    </Button>
                    <Button type="submit" className="rounded-full px-6" disabled={guardando || disponibilidad.verificando || disponibilidad.disponible === false}>
                        {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                        {esEdicion ? "Guardar cambios" : "Registrar cita"}
                    </Button>
                </div>
            </div>
        </form>
    );
}
