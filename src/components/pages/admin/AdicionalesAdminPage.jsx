import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, PlusCircle, PowerOff, Power, Pencil, Eye, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivoBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
    listarAdicionales,
    crearAdicional,
    actualizarAdicional,
    cambiarEstadoAdicional,
} from "@/components/services/adicionalesService";
import { formatearMoneda } from "@/lib/formato";

const FORM_VACIO = {
    nombre: "",
    descripcion: "",
    precio: "",
};

export function AdicionalesAdminPage() {
    const [adicionales, setAdicionales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busqueda, setBusqueda] = useState("");
    const [orden, setOrden] = useState("nombre");

    const [modalAbierto, setModalAbierto] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(null);
    const [form, setForm] = useState(FORM_VACIO);
    const [erroresForm, setErroresForm] = useState({});
    const [guardando, setGuardando] = useState(false);

    const [detalle, setDetalle] = useState(null);
    const [cambioEstado, setCambioEstado] = useState(null);
    const [procesandoEstado, setProcesandoEstado] = useState(false);

    async function cargarDatos() {
        setLoading(true);
        setError("");
        try {
            const lista = await listarAdicionales();
            setAdicionales(Array.isArray(lista) ? lista : []);
        } catch (err) {
            setError(err.message || "No se pudieron cargar los adicionales.");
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
        setModalAbierto(true);
    }

    function abrirEditar(adicional) {
        setModoEdicion(adicional);
        setForm({
            nombre: adicional.nombre ?? "",
            descripcion: adicional.descripcion ?? "",
            precio: String(Number(adicional.precio)),
        });
        setErroresForm({});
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
        const precio = Number(form.precio);
        if (form.precio === "" || Number.isNaN(precio) || precio < 0 || precio > 99999999.99) {
            errores.precio = "Ingresa un precio válido (0 o mayor).";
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
                nombre: form.nombre.trim(),
                descripcion: form.descripcion.trim(),
                precio: Number(form.precio),
            };
            if (modoEdicion) {
                await actualizarAdicional(modoEdicion.id, payload);
                toast.success("Adicional actualizado correctamente.");
            } else {
                await crearAdicional(payload);
                toast.success("Adicional creado correctamente.");
            }
            setModalAbierto(false);
            await cargarDatos();
        } catch (err) {
            setErroresForm({ general: err.message || "No se pudo guardar el adicional." });
        } finally {
            setGuardando(false);
        }
    }

    async function confirmarCambioEstado() {
        setProcesandoEstado(true);
        try {
            await cambiarEstadoAdicional(cambioEstado.adicional.id, cambioEstado.nuevoEstado);
            toast.success(cambioEstado.nuevoEstado ? "Adicional activado." : "Adicional desactivado.");
            setCambioEstado(null);
            await cargarDatos();
        } catch (err) {
            toast.error(err.message || "No se pudo cambiar el estado del adicional.");
        } finally {
            setProcesandoEstado(false);
        }
    }

    const listaFiltrada = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        let lista = adicionales.filter((a) => a.nombre?.toLowerCase().includes(texto));
        return [...lista].sort((a, b) => {
            if (orden === "precio") return Number(a.precio) - Number(b.precio);
            if (orden === "estado") return Number(b.activo) - Number(a.activo);
            return a.nombre?.localeCompare(b.nombre ?? "");
        });
    }, [adicionales, busqueda, orden]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-3">
                <div className="flex flex-1 gap-2">
                    <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar adicional por nombre…"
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
                        <option value="estado">Ordenar: Estado</option>
                    </select>
                </div>
                <Button onClick={abrirCrear} className="rounded-full px-5">
                    <PlusCircle /> Nuevo adicional
                </Button>
            </div>

            {error && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            {loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Cargando adicionales…
                </div>
            ) : listaFiltrada.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-2 text-muted-foreground rounded-2xl border border-dashed border-border">
                    <SearchX className="h-8 w-8" />
                    <p className="text-sm">No se encontraron servicios adicionales.</p>
                </div>
            ) : (
                <div className="bg-card border border-border rounded-2xl shadow-xs overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                <th className="py-3 px-4 font-medium">Nombre</th>
                                <th className="py-3 px-4 font-medium hidden md:table-cell">Descripción</th>
                                <th className="py-3 px-4 font-medium">Precio</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {listaFiltrada.map((adicional) => (
                                <tr key={adicional.id} className="hover:bg-muted/40 transition-colors">
                                    <td className="py-3.5 px-4 font-medium">{adicional.nombre}</td>
                                    <td className="py-3.5 px-4 text-muted-foreground max-w-sm truncate hidden md:table-cell">{adicional.descripcion}</td>
                                    <td className="py-3.5 px-4 price-tag text-primary">{formatearMoneda(adicional.precio)}</td>
                                    <td className="py-3.5 px-4">
                                        <ActivoBadge activo={adicional.activo} />
                                    </td>
                                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                                        <Button variant="ghost" size="icon" title="Ver detalle" onClick={() => setDetalle(adicional)} className="h-8 w-8 rounded-lg">
                                            <Eye />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Editar" onClick={() => abrirEditar(adicional)} className="h-8 w-8 rounded-lg">
                                            <Pencil />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            title={adicional.activo ? "Desactivar" : "Activar"}
                                            onClick={() => setCambioEstado({ adicional, nuevoEstado: !adicional.activo })}
                                            className={`h-8 w-8 rounded-lg ${adicional.activo ? "text-destructive hover:text-destructive" : "text-emerald-600 hover:text-emerald-600"}`}
                                        >
                                            {adicional.activo ? <PowerOff /> : <Power />}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal crear / editar */}
            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <form onSubmit={handleGuardar} className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 my-8 animate-in fade-in zoom-in-95 duration-150">
                        <h2 className="text-lg font-heading font-bold">{modoEdicion ? "Editar adicional" : "Nuevo adicional"}</h2>

                        {erroresForm.general && (
                            <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-xs">{erroresForm.general}</div>
                        )}

                        <div className="space-y-1.5">
                            <label htmlFor="adi-nombre" className="text-sm font-medium">
                                Nombre <span className="text-destructive">*</span>
                            </label>
                            <input
                                id="adi-nombre"
                                type="text"
                                value={form.nombre}
                                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.nombre && <p className="text-xs text-destructive">{erroresForm.nombre}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="adi-desc" className="text-sm font-medium">
                                Descripción <span className="text-destructive">*</span>
                            </label>
                            <textarea
                                id="adi-desc"
                                rows={3}
                                value={form.descripcion}
                                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.descripcion && <p className="text-xs text-destructive">{erroresForm.descripcion}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="adi-precio" className="text-sm font-medium">
                                Precio (₡) <span className="text-destructive">*</span>
                            </label>
                            <input
                                id="adi-precio"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.precio}
                                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                                className="w-full h-9 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                            {erroresForm.precio && <p className="text-xs text-destructive">{erroresForm.precio}</p>}
                            <p className="text-[11px] text-muted-foreground">Los adicionales aumentan el costo total de la cita, pero no su duración.</p>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" className="rounded-full" onClick={() => setModalAbierto(false)} disabled={guardando}>
                                Cancelar
                            </Button>
                            <Button type="submit" className="rounded-full px-6" disabled={guardando}>
                                {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                                {modoEdicion ? "Guardar cambios" : "Crear adicional"}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* Detalle */}
            {detalle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start justify-between gap-2">
                            <h2 className="text-lg font-heading font-bold leading-tight">{detalle.nombre}</h2>
                            <ActivoBadge activo={detalle.activo} />
                        </div>
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <dt className="text-muted-foreground">Precio</dt>
                            <dd className="font-semibold">{formatearMoneda(detalle.precio)}</dd>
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
            )}

            <ConfirmDialog
                abierto={!!cambioEstado}
                titulo={cambioEstado?.nuevoEstado ? "Activar adicional" : "Desactivar adicional"}
                descripcion={
                    cambioEstado?.nuevoEstado
                        ? `¿Deseas activar "${cambioEstado?.adicional?.nombre}"? Podrá seleccionarse en nuevas citas.`
                        : `¿Deseas desactivar "${cambioEstado?.adicional?.nombre}"? Ya no aparecerá disponible al registrar citas.`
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
