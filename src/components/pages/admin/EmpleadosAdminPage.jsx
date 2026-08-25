import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, PlusCircle, PowerOff, Power, Pencil, Eye, SearchX, Ban, CalendarClock, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AgendaEmpleadoPanel } from "@/components/ui/AgendaEmpleadoPanel";
import { getEspecialidades, getUsuarios, getHorariosAtencion } from "@/components/services/catalogosService";
import { listarServiciosActivos } from "@/components/services/serviciosService";
import {
    listarEmpleados,
    getEmpleado,
    crearEmpleado,
    actualizarEmpleado,
    cambiarEstadoEmpleado,
} from "@/components/services/empleadosService";
import { getAgendaEmpleado } from "@/components/services/citasService";
import { hoyISO, nombreCompleto } from "@/lib/formato";

const FORM_VACIO = {
    usuarioId: "",
    especialidadId: "",
    codigoEmpleado: "",
    descripcion: "",
    servicioIds: [],
};

export function EmpleadosAdminPage() {
    const [empleados, setEmpleados] = useState([]);
    const [usuariosEmpleado, setUsuariosEmpleado] = useState([]);
    const [especialidades, setEspecialidades] = useState([]);
    const [serviciosActivos, setServiciosActivos] = useState([]);
    const [horarios, setHorarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(null);
    const [form, setForm] = useState(FORM_VACIO);
    const [erroresForm, setErroresForm] = useState({});
    const [guardando, setGuardando] = useState(false);

    const [detalle, setDetalle] = useState(null);
    const [agendaFecha, setAgendaFecha] = useState(hoyISO());
    const [agenda, setAgenda] = useState(null);
    const [cargandoAgenda, setCargandoAgenda] = useState(false);

    const [cambioEstado, setCambioEstado] = useState(null);
    const [procesandoEstado, setProcesandoEstado] = useState(false);

    async function cargarDatos() {
        setLoading(true);
        setError("");
        try {
            const [listaEmps, listaUsrs, esps, svcs, horariosAtencion] = await Promise.all([
                listarEmpleados(),
                getUsuarios("Empleado"),
                getEspecialidades(),
                listarServiciosActivos(),
                getHorariosAtencion().catch(() => []),
            ]);
            setEmpleados(Array.isArray(listaEmps) ? listaEmps : []);
            setUsuariosEmpleado(Array.isArray(listaUsrs) ? listaUsrs : []);
            setEspecialidades(Array.isArray(esps) ? esps : []);
            setServiciosActivos(Array.isArray(svcs) ? svcs : []);
            setHorarios(Array.isArray(horariosAtencion) ? horariosAtencion : []);
        } catch (err) {
            setError(err.message || "No se pudieron cargar los empleados.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        cargarDatos();
    }, []);

    // Carga la agenda cuando se abre el detalle o cambia la fecha.
    useEffect(() => {
        if (!detalle) return;
        let vigente = true;
        setCargandoAgenda(true);
        getAgendaEmpleado(detalle.id, agendaFecha)
            .then((data) => {
                if (vigente) setAgenda(data);
            })
            .catch((err) => {
                if (vigente) setAgenda(null);
                console.error(err.message);
            })
            .finally(() => {
                if (vigente) setCargandoAgenda(false);
            });
        return () => {
            vigente = false;
        };
    }, [detalle, agendaFecha]);

    /** Usuarios con rol Empleado que aún no tienen registro de empleado */
    const usuariosDisponibles = useMemo(() => {
        const asignados = new Set(empleados.map((e) => e.usuarioId));
        return usuariosEmpleado.filter(
            (u) => !asignados.has(u.id) || (modoEdicion && u.id === modoEdicion.usuarioId)
        );
    }, [usuariosEmpleado, empleados, modoEdicion]);

    /** Horario de atención agrupado por día en orden del catálogo. */
    const diasConHorario = useMemo(() => {
        const mapa = new Map();
        for (const h of horarios) {
            if (!h.activo) continue;
            const idDia = h.diaSemanaId ?? h.diaSemana?.id;
            if (!mapa.has(idDia)) {
                mapa.set(idDia, {
                    nombre: h.diaSemana?.nombre ?? `Día ${idDia}`,
                    orden: h.diaSemana?.numeroOrden ?? idDia,
                    rangos: [],
                });
            }
            mapa.get(idDia).rangos.push(`${h.horaInicio} – ${h.horaFin}`);
        }
        return [...mapa.values()].sort((a, b) => a.orden - b.orden);
    }, [horarios]);

    function abrirCrear() {
        setModoEdicion(null);
        setForm(FORM_VACIO);
        setErroresForm({});
        setModalAbierto(true);
    }

    function abrirEditar(empleado) {
        setModoEdicion(empleado);
        setForm({
            usuarioId: String(empleado.usuarioId ?? ""),
            especialidadId: String(empleado.especialidadId ?? ""),
            codigoEmpleado: empleado.codigoEmpleado ?? "",
            descripcion: empleado.descripcion ?? "",
            servicioIds: (empleado.servicios ?? []).map((s) => s.id),
        });
        setErroresForm({});
        setModalAbierto(true);
    }

    async function abrirDetalle(empleado) {
        setDetalle({ ...empleado, cargando: true });
        try {
            const completo = await getEmpleado(empleado.id);
            setDetalle(completo);
        } catch {
            // Se muestra con los datos del listado si falla el detalle
            setDetalle(empleado);
        }
    }

    function toggleServicio(id) {
        setForm((prev) => ({
            ...prev,
            servicioIds: prev.servicioIds.includes(id)
                ? prev.servicioIds.filter((sid) => sid !== id)
                : [...prev.servicioIds, id],
        }));
    }

    function validarFormulario() {
        const errores = {};
        if (!form.usuarioId) errores.usuarioId = "Selecciona el usuario asociado.";
        if (!form.especialidadId) errores.especialidadId = "Selecciona una especialidad.";
        if (!/^[A-Za-z0-9_-]{3,30}$/.test(form.codigoEmpleado)) {
            errores.codigoEmpleado = "El código debe tener 3 a 30 caracteres (letras, números, guion y guion bajo).";
        }
        const descripcion = form.descripcion.trim();
        if (descripcion && (descripcion.length < 3 || descripcion.length > 500)) {
            errores.descripcion = "La descripción debe tener entre 3 y 500 caracteres.";
        }
        if (form.servicioIds.length === 0) {
            errores.servicioIds = "Asigna al menos un servicio al empleado.";
        }
        return errores;
    }

    async function handleGuardar(e) {
        e.preventDefault();
        const errores = validarFormulario();
        setErroresForm(errores);
        if (Object.keys(errores).length > 0) return;

        setGuardando(true);
        try {
            const payload = {
                usuarioId: Number(form.usuarioId),
                especialidadId: Number(form.especialidadId),
                codigoEmpleado: form.codigoEmpleado.trim(),
                descripcion: form.descripcion.trim() || null,
                servicioIds: form.servicioIds,
            };
            if (modoEdicion) {
                await actualizarEmpleado(modoEdicion.id, payload);
                toast.success("Empleado actualizado correctamente.");
            } else {
                await crearEmpleado(payload);
                toast.success("Empleado creado correctamente.");
            }
            setModalAbierto(false);
            await cargarDatos();
        } catch (err) {
            setErroresForm({ general: err.message || "No se pudo guardar el empleado." });
        } finally {
            setGuardando(false);
        }
    }

    async function confirmarCambioEstado() {
        setProcesandoEstado(true);
        try {
            await cambiarEstadoEmpleado(cambioEstado.empleado.id, cambioEstado.nuevoEstado);
            toast.success(cambioEstado.nuevoEstado ? "Empleado activado." : "Empleado desactivado.");
            setCambioEstado(null);
            await cargarDatos();
        } catch (err) {
            toast.error(err.message || "No se pudo cambiar el estado del empleado.");
        } finally {
            setProcesandoEstado(false);
        }
    }

    const listaFiltrada = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return empleados.filter(
            (emp) =>
                nombreCompleto(emp.usuario)?.toLowerCase().includes(texto) ||
                emp.codigoEmpleado?.toLowerCase().includes(texto) ||
                especialidades.find((e) => e.id === emp.especialidadId)?.nombre.toLowerCase().includes(texto)
        );
    }, [empleados, especialidades, busqueda]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-3">
                <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por nombre, código o especialidad…"
                    className="w-full sm:max-w-xs h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <Button onClick={abrirCrear} className="rounded-full px-5">
                    <PlusCircle /> Nuevo empleado
                </Button>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando empleados…
                </div>
            ) : listaFiltrada.length === 0 ? (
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
                                <th className="py-3 px-4 font-medium">Empleado</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Especialidad</th>
                                <th className="py-3 px-4 font-medium text-center" title="Cantidad de citas asignadas">Citas</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {listaFiltrada.map((emp) => (
                                <tr key={emp.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4 font-mono text-xs font-semibold">{emp.codigoEmpleado}</td>
                                    <td className="py-3.5 px-4 font-medium">{nombreCompleto(emp.usuario)}</td>
                                    <td className="py-3.5 px-4 text-muted-foreground hidden md:table-cell">
                                        {especialidades.find((e) => e.id === emp.especialidadId)?.nombre ?? `#${emp.especialidadId}`}
                                    </td>
                                    <td className="py-3.5 px-4 text-center font-mono">{emp._count?.citas ?? emp.citas?.length ?? 0}</td>
                                    <td className="py-3.5 px-4">
                                        <ActivoBadge activo={emp.activo && (emp.usuario?.activo ?? true)} />
                                    </td>
                                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => abrirDetalle(emp)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Editar" onClick={() => abrirEditar(emp)} className="h-8 w-8 rounded-lg">
                                            <Pencil />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            title={emp.activo ? "Desactivar" : "Activar"}
                                            onClick={() => setCambioEstado({ empleado: emp, nuevoEstado: !emp.activo })}
                                            className={`h-8 w-8 rounded-lg ${emp.activo ? "text-destructive hover:text-destructive" : "text-emerald-600 hover:text-emerald-600"}`}
                                        >
                                            {emp.activo ? <PowerOff /> : <Power />}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal crear y editar */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <form onSubmit={handleGuardar} className="bg-card border border-border rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4 my-8 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold">{modoEdicion ? "Editar empleado" : "Nuevo empleado"}</h2>

                        {erroresForm.general && (
                            <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-xs">{erroresForm.general}</div>
                        )}

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label htmlFor="emp-usuario" className="text-sm font-medium">
                                    Usuario asociado <span className="text-destructive">*</span>
                                </label>
                                <select
                                    id="emp-usuario"
                                    value={form.usuarioId}
                                    onChange={(e) => setForm({ ...form, usuarioId: e.target.value })}
                                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                                    required
                                >
                                    <option value="">Selecciona un usuario…</option>
                                    {usuariosDisponibles.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {nombreCompleto(u)} ({u.correo})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-muted-foreground">Un usuario solo puede asociarse a un empleado.</p>
                                {erroresForm.usuarioId && <p className="text-xs text-destructive">{erroresForm.usuarioId}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="emp-esp" className="text-sm font-medium">
                                    Especialidad <span className="text-destructive">*</span>
                                </label>
                                <select
                                    id="emp-esp"
                                    value={form.especialidadId}
                                    onChange={(e) => setForm({ ...form, especialidadId: e.target.value })}
                                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    required
                                >
                                    <option value="">Selecciona una especialidad…</option>
                                    {especialidades.map((esp) => (
                                        <option key={esp.id} value={esp.id}>
                                            {esp.nombre}
                                        </option>
                                    ))}
                                </select>
                                {erroresForm.especialidadId && <p className="text-xs text-destructive">{erroresForm.especialidadId}</p>}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="emp-cod" className="text-sm font-medium">
                                Código de empleado <span className="text-destructive">*</span>
                            </label>
                            <input
                                id="emp-cod"
                                type="text"
                                pattern="[A-Za-z0-9_-]{3,30}"
                                maxLength={30}
                                placeholder="EMP-001"
                                value={form.codigoEmpleado}
                                onChange={(e) => setForm({ ...form, codigoEmpleado: e.target.value })}
                                className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            <p className="text-[11px] text-muted-foreground">Solo letras, números, guiones y guion bajo (3–30 caracteres).</p>
                            {erroresForm.codigoEmpleado && <p className="text-xs text-destructive">{erroresForm.codigoEmpleado}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="emp-desc" className="text-sm font-medium">
                                Descripción
                            </label>
                            <textarea
                                id="emp-desc"
                                rows={2}
                                value={form.descripcion}
                                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.descripcion && <p className="text-xs text-destructive">{erroresForm.descripcion}</p>}
                        </div>

                        {/* Asignación de servicios dentro del mismo formulario */}
                        <fieldset className="space-y-1.5 rounded-xl border border-border p-4">
                            <legend className="px-1 text-sm font-medium">
                                Servicios que puede realizar <span className="text-destructive">*</span>
                            </legend>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                                {serviciosActivos.length === 0 && (
                                    <p className="text-xs text-muted-foreground col-span-2">No hay servicios activos disponibles.</p>
                                )}
                                {serviciosActivos.map((servicio) => (
                                    <label key={servicio.id} className="flex items-center gap-2 text-sm rounded-lg px-2 py-1.5 hover:bg-muted cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={form.servicioIds.includes(servicio.id)}
                                            onChange={() => toggleServicio(servicio.id)}
                                            className="h-4 w-4 accent-[var(--primary)]"
                                        />
                                        <span className="truncate">{servicio.nombre}</span>
                                    </label>
                                ))}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                {form.servicioIds.length} servicio(s) seleccionado(s). El empleado solo podrá atender estos servicios.
                            </p>
                            {erroresForm.servicioIds && <p className="text-xs text-destructive">{erroresForm.servicioIds}</p>}
                        </fieldset>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" className="rounded-full" onClick={() => setModalAbierto(false)} disabled={guardando}>
                                Cancelar
                            </Button>
                            <Button type="submit" className="rounded-full px-6" disabled={guardando}>
                                {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                                {modoEdicion ? "Guardar cambios" : "Crear empleado"}
                            </Button>
                        </div>
                    </form>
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
                            {detalle.cargando ? (
                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            ) : (
                                <div className="flex flex-wrap gap-1.5">
                                    {(detalle.servicios ?? []).map((s) => (
                                        <span key={s.id} className="rounded-full bg-primary/10 border border-primary/20 text-primary px-3 py-1 text-xs font-semibold">
                                            {s.nombre}
                                        </span>
                                    ))}
                                    {(detalle.servicios ?? []).length === 0 && <span className="text-xs text-muted-foreground">Sin servicios asignados.</span>}
                                </div>
                            )}
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" /> Horario de atención
                            </p>
                            {diasConHorario.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No hay horarios de atención configurados.</p>
                            ) : (
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                                    {diasConHorario.map((d) => (
                                        <li key={d.nombre} className="flex items-center justify-between gap-2 text-xs bg-muted/50 border border-border rounded-xl px-3 py-2">
                                            <span className="text-muted-foreground">{d.nombre}</span>
                                            <span className="font-mono font-semibold text-primary">{d.rangos.join(" · ")}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <p className="text-[11px] text-muted-foreground mt-1">El empleado atiende dentro del horario del establecimiento.</p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
                                <Ban className="h-3.5 w-3.5" /> Restricciones registradas
                            </p>
                            {detalle.restricciones?.length > 0 ? (
                                <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                    {detalle.restricciones.map((r) => (
                                        <li key={r.id} className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                                            <strong>{r.fecha.slice(0, 10)}</strong> ·{" "}
                                            {r.todoElDia ? "Todo el día" : `${r.horaInicio?.slice(0, 5) ?? ""} – ${r.horaFin?.slice(0, 5) ?? ""}`} — {r.motivo}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-xs text-muted-foreground">Este empleado no tiene restricciones registradas.</p>
                            )}
                        </div>

                        <div className="space-y-3 rounded-xl border border-border p-4">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                                    <CalendarClock className="h-3.5 w-3.5" /> Agenda por fecha
                                </p>
                                <input
                                    type="date"
                                    value={agendaFecha}
                                    min={hoyISO()}
                                    onChange={(e) => setAgendaFecha(e.target.value)}
                                    className="h-8 px-2 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>
                            {cargandoAgenda ? (
                                <div className="py-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Cargando agenda…
                                </div>
                            ) : (
                                <AgendaEmpleadoPanel agenda={agenda} fecha={agendaFecha} duracionMinutos={60} onSeleccionarHora={() => {}} compacto />
                            )}
                        </div>

                        <div className="flex justify-end pt-1">
                            <Button variant="outline" className="rounded-full" onClick={() => setDetalle(null)}>
                                Cerrar
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                abierto={!!cambioEstado}
                titulo={cambioEstado?.nuevoEstado ? "Activar empleado" : "Desactivar empleado"}
                descripcion={
                    cambioEstado?.nuevoEstado
                        ? `¿Deseas activar a "${nombreCompleto(cambioEstado?.empleado?.usuario)}"? Podrá recibir nuevas citas.`
                        : `¿Deseas desactivar a "${nombreCompleto(cambioEstado?.empleado?.usuario)}"? No podrá recibir nuevas citas. Esta acción falla si tiene citas pendientes o confirmadas.`
                }
                textoConfirmar={cambioEstado?.nuevoEstado ? "Activar" : "Desactivar"}
                varianteConfirmar={cambioEstado?.nuevoEstado ? "default" : "destructive"}
                procesando={procesandoEstado}
                onConfirmar={confirmarCambioEstado}
                onCerrar={() => setCambioEstado(null)}
            />
        </div>
    );
}
