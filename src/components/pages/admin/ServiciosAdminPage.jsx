import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, PlusCircle, PowerOff, Power, Pencil, Eye, SearchX, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { getEspecialidades, subirImagen } from "@/components/services/catalogosService";
import {
    listarServicios,
    crearServicio,
    actualizarServicio,
    cambiarEstadoServicio,
} from "@/components/services/serviciosService";
import { obtenerImagenServicio } from "@/lib/serviceImages";
import { formatearDuracion, formatearMoneda } from "@/lib/formato";

const PLACEHOLDER_IMG = "https://placehold.co/400x300?text=Sin+imagen";

const FORM_VACIO = {
    nombre: "",
    descripcion: "",
    precioBase: "",
    duracionMinutos: "",
    especialidadId: "",
};

export function ServiciosAdminPage() {
    const [servicios, setServicios] = useState([]);
    const [especialidades, setEspecialidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [orden, setOrden] = useState("nombre");

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(null); // servicio en edición o null para crear
    const [form, setForm] = useState(FORM_VACIO);
    const [erroresForm, setErroresForm] = useState({});
    const [archivoImagen, setArchivoImagen] = useState(null);
    const [previewImagen, setPreviewImagen] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const [detalle, setDetalle] = useState(null);
    const [cambioEstado, setCambioEstado] = useState(null); // { servicio, nuevoEstado }
    const [procesandoEstado, setProcesandoEstado] = useState(false);

    async function cargarDatos() {
        setLoading(true);
        setError("");
        try {
            const [lista, cats] = await Promise.all([listarServicios(), getEspecialidades()]);
            setServicios(Array.isArray(lista) ? lista : []);
            setEspecialidades(Array.isArray(cats) ? cats : []);
        } catch (err) {
            setError(err.message || "No se pudieron cargar los servicios.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        cargarDatos();
    }, []);

    function abrirCrear() {
        setModoEdicion(null);
        setForm(FORM_VACIO);
        setErroresForm({});
        setArchivoImagen(null);
        setPreviewImagen(null);
        setModalAbierto(true);
    }

    function abrirEditar(servicio) {
        setModoEdicion(servicio);
        setForm({
            nombre: servicio.nombre ?? "",
            descripcion: servicio.descripcion ?? "",
            precioBase: String(Number(servicio.precioBase)),
            duracionMinutos: String(servicio.duracionMinutos ?? ""),
            especialidadId: String(servicio.especialidadId ?? ""),
        });
        setErroresForm({});
        setArchivoImagen(null);
        setPreviewImagen(obtenerImagenServicio(servicio.imagen));
        setModalAbierto(true);
    }

    function validarFormulario() {
        const errores = {};
        if (!form.nombre || form.nombre.trim().length < 3 || form.nombre.trim().length > 120) {
            errores.nombre = "El nombre debe tener entre 3 y 120 caracteres.";
        }
        if (!form.descripcion || form.descripcion.trim().length < 10 || form.descripcion.trim().length > 500) {
            errores.descripcion = "La descripción debe tener entre 10 y 500 caracteres.";
        }
        const precio = Number(form.precioBase);
        if (!form.precioBase || Number.isNaN(precio) || precio < 0.01 || precio > 99999999.99) {
            errores.precioBase = "Ingresa un precio válido mayor a ₡0.";
        }
        const duracion = Number(form.duracionMinutos);
        if (!form.duracionMinutos || !Number.isInteger(duracion) || duracion < 15 || duracion > 480) {
            errores.duracionMinutos = "La duración debe ser un entero entre 15 y 480 minutos.";
        }
        if (!form.especialidadId) {
            errores.especialidadId = "Selecciona una especialidad.";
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
            let nombreImagen = modoEdicion?.imagen ?? null;
            if (archivoImagen) {
                // Sube la nueva imagen; el API elimina la anterior al enviar previousFileName.
                const { fileName } = await subirImagen(archivoImagen, modoEdicion?.imagen ?? null);
                nombreImagen = fileName;
            }

            const base = {
                nombre: form.nombre.trim(),
                descripcion: form.descripcion.trim(),
                precioBase: Number(form.precioBase),
                duracionMinutos: Number(form.duracionMinutos),
                especialidadId: Number(form.especialidadId),
            };

            if (modoEdicion) {
                await actualizarServicio(modoEdicion.id, { ...base, imagen: nombreImagen });
                toast.success("Servicio actualizado correctamente.");
            } else {
                await crearServicio({ ...base, imagen: nombreImagen });
                toast.success("Servicio creado correctamente.");
            }
            setModalAbierto(false);
            await cargarDatos();
        } catch (err) {
            setErroresForm({ general: err.message || "No se pudo guardar el servicio." });
        } finally {
            setGuardando(false);
        }
    }

    async function confirmarCambioEstado() {
        setProcesandoEstado(true);
        try {
            await cambiarEstadoServicio(cambioEstado.servicio.id, cambioEstado.nuevoEstado);
            toast.success(cambioEstado.nuevoEstado ? "Servicio activado." : "Servicio desactivado.");
            setCambioEstado(null);
            await cargarDatos();
        } catch (err) {
            toast.error(err.message || "No se pudo cambiar el estado del servicio.");
        } finally {
            setProcesandoEstado(false);
        }
    }

    function seleccionarArchivo(e) {
        const archivo = e.target.files?.[0];
        if (!archivo) return;
        const permitidos = ["image/jpeg", "image/png", "image/webp"];
        if (!permitidos.includes(archivo.type)) {
            setErroresForm((prev) => ({ ...prev, imagen: "Formato no permitido. Usa JPG, PNG o WEBP." }));
            return;
        }
        if (archivo.size > 2 * 1024 * 1024) {
            setErroresForm((prev) => ({ ...prev, imagen: "La imagen supera el máximo de 2 MB permitido." }));
            return;
        }
        setErroresForm((prev) => ({ ...prev, imagen: undefined }));
        setArchivoImagen(archivo);
        setPreviewImagen(URL.createObjectURL(archivo));
    }

    const serviciosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        let lista = servicios.filter(
            (s) =>
                s.nombre?.toLowerCase().includes(texto) ||
                especialidades.find((e) => e.id === s.especialidadId)?.nombre.toLowerCase().includes(texto)
        );
        lista = [...lista].sort((a, b) => {
            if (orden === "precio") return Number(a.precioBase) - Number(b.precioBase);
            if (orden === "duracion") return a.duracionMinutos - b.duracionMinutos;
            if (orden === "estado") return Number(b.activo) - Number(a.activo);
            return a.nombre?.localeCompare(b.nombre ?? "");
        });
        return lista;
    }, [servicios, especialidades, busqueda, orden]);

    return (
        <div className="space-y-6">
            {/* Barra superior */}
            <div className="flex flex-col sm:flex-row justify-between gap-3">
                <div className="flex flex-1 gap-2">
                    <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre o especialidad…"
                        className="w-full sm:max-w-xs h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <select
                        value={orden}
                        onChange={(e) => setOrden(e.target.value)}
                        className="h-9 px-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        aria-label="Ordenar por"
                    >
                        <option value="nombre">Ordenar: Nombre</option>
                        <option value="precio">Ordenar: Precio</option>
                        <option value="duracion">Ordenar: Duración</option>
                        <option value="estado">Ordenar: Estado</option>
                    </select>
                </div>
                <Button onClick={abrirCrear} className="rounded-full px-5">
                    <PlusCircle /> Nuevo servicio
                </Button>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando servicios…
                </div>
            ) : serviciosFiltrados.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron servicios.</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {serviciosFiltrados.map((servicio) => {
                        const esp = especialidades.find((e) => e.id === servicio.especialidadId);
                        return (
                            <Card key={servicio.id} className="border-border shadow-xs overflow-hidden py-0">
                                <div className="relative h-36 bg-muted">
                                    <img
                                        src={obtenerImagenServicio(servicio.imagen) || PLACEHOLDER_IMG}
                                        alt={`Imagen de ${servicio.nombre}`}
                                        onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMG)}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-2 right-2">
                                        <ActivoBadge activo={servicio.activo} />
                                    </div>
                                </div>
                                <CardContent className="p-4 space-y-2">
                                    <h3 className="font-heading font-bold text-foreground leading-tight line-clamp-1">{servicio.nombre}</h3>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{esp?.nombre ?? `Especialidad #${servicio.especialidadId}`}</p>
                                    <div className="flex items-center justify-between text-sm pt-1">
                                        <span className="price-tag text-primary">{formatearMoneda(servicio.precioBase)}</span>
                                        <span className="text-muted-foreground text-xs">{formatearDuracion(servicio.duracionMinutos)}</span>
                                    </div>
                                    <div className="flex gap-1.5 pt-2 border-t border-border">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => setDetalle(servicio)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Editar" onClick={() => abrirEditar(servicio)} className="h-8 w-8 rounded-lg">
                                            <Pencil />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            title={servicio.activo ? "Desactivar" : "Activar"}
                                            onClick={() => setCambioEstado({ servicio, nuevoEstado: !servicio.activo })}
                                            className={`h-8 w-8 rounded-lg ${servicio.activo ? "text-destructive hover:text-destructive" : "text-emerald-600 hover:text-emerald-600"}`}
                                        >
                                            {servicio.activo ? <PowerOff /> : <Power />}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Modal crear / editar */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <form onSubmit={handleGuardar} className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 my-8 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold">{modoEdicion ? "Editar servicio" : "Nuevo servicio"}</h2>

                        {erroresForm.general && (
                            <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-xs">{erroresForm.general}</div>
                        )}

                        <div className="space-y-1.5">
                            <label htmlFor="srv-nombre" className="text-sm font-medium">
                                Nombre <span className="text-destructive">*</span>
                            </label>
                            <input
                                id="srv-nombre"
                                type="text"
                                value={form.nombre}
                                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.nombre && <p className="text-xs text-destructive">{erroresForm.nombre}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="srv-desc" className="text-sm font-medium">
                                Descripción <span className="text-destructive">*</span>
                            </label>
                            <textarea
                                id="srv-desc"
                                rows={3}
                                value={form.descripcion}
                                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.descripcion && <p className="text-xs text-destructive">{erroresForm.descripcion}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label htmlFor="srv-precio" className="text-sm font-medium">
                                    Precio base (₡) <span className="text-destructive">*</span>
                                </label>
                                <input
                                    id="srv-precio"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={form.precioBase}
                                    onChange={(e) => setForm({ ...form, precioBase: e.target.value })}
                                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                                {erroresForm.precioBase && <p className="text-xs text-destructive">{erroresForm.precioBase}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <label htmlFor="srv-dur" className="text-sm font-medium">
                                    Duración (min) <span className="text-destructive">*</span>
                                </label>
                                <input
                                    id="srv-dur"
                                    type="number"
                                    min="15"
                                    max="480"
                                    value={form.duracionMinutos}
                                    onChange={(e) => setForm({ ...form, duracionMinutos: e.target.value })}
                                    className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                                {erroresForm.duracionMinutos && <p className="text-xs text-destructive">{erroresForm.duracionMinutos}</p>}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="srv-esp" className="text-sm font-medium">
                                Especialidad <span className="text-destructive">*</span>
                            </label>
                            <select
                                id="srv-esp"
                                value={form.especialidadId}
                                onChange={(e) => setForm({ ...form, especialidadId: e.target.value })}
                                className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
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

                        <div className="space-y-1.5">
                            <label htmlFor="srv-img" className="text-sm font-medium">
                                Imagen representativa {!modoEdicion && <span className="text-destructive">*</span>}
                            </label>
                            <div className="flex items-center gap-3">
                                <div className="h-20 w-28 rounded-xl border border-input bg-muted overflow-hidden flex items-center justify-center shrink-0">
                                    {previewImagen ? (
                                        <img src={previewImagen} alt="Vista previa" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                                    )}
                                </div>
                                <input
                                    id="srv-img"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    onChange={seleccionarArchivo}
                                    className="text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:px-3 file:py-1.5 file:text-xs file:cursor-pointer"
                                />
                            </div>
                            <p className="text-[11px] text-muted-foreground">Formatos JPG, PNG o WEBP. Al editar, la imagen anterior se reemplaza al guardar.</p>
                            {erroresForm.imagen && <p className="text-xs text-destructive">{erroresForm.imagen}</p>}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" className="rounded-full" onClick={() => setModalAbierto(false)} disabled={guardando}>
                                Cancelar
                            </Button>
                            <Button type="submit" className="rounded-full px-6" disabled={guardando}>
                                {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                                {modoEdicion ? "Guardar cambios" : "Crear servicio"}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* Detalle */}
            {detalle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-card border border-border rounded-2xl max-w-md w-full shadow-xl animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
                        <img
                            src={obtenerImagenServicio(detalle.imagen) || PLACEHOLDER_IMG}
                            alt={`Imagen de ${detalle.nombre}`}
                            onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMG)}
                            className="w-full h-40 object-cover"
                        />
                        <div className="p-6 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <h2 className="text-lg font-heading font-bold leading-tight">{detalle.nombre}</h2>
                                <ActivoBadge activo={detalle.activo} />
                            </div>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                <dt className="text-muted-foreground">Especialidad</dt>
                                <dd>{especialidades.find((e) => e.id === detalle.especialidadId)?.nombre ?? `#${detalle.especialidadId}`}</dd>
                                <dt className="text-muted-foreground">Precio base</dt>
                                <dd className="font-semibold">{formatearMoneda(detalle.precioBase)}</dd>
                                <dt className="text-muted-foreground">Duración</dt>
                                <dd>{formatearDuracion(detalle.duracionMinutos)}</dd>
                                <dt className="text-muted-foreground col-span-2 mt-1">Descripción</dt>
                                <dd className="col-span-2 text-foreground/90">{detalle.descripcion}</dd>
                            </dl>
                            <div className="flex justify-end pt-2">
                                <Button variant="outline" className="rounded-full" onClick={() => setDetalle(null)}>
                                    Cerrar
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmación activar / desactivar */}
            <ConfirmDialog
                abierto={!!cambioEstado}
                titulo={cambioEstado?.nuevoEstado ? "Activar servicio" : "Desactivar servicio"}
                descripcion={
                    cambioEstado?.nuevoEstado
                        ? `¿Deseas activar "${cambioEstado?.servicio?.nombre}"? Volverá a estar disponible para nuevas citas.`
                        : `¿Deseas desactivar "${cambioEstado?.servicio?.nombre}"? No podrá seleccionarse en nuevas citas. Esta acción falla si el servicio tiene citas pendientes o confirmadas.`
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
