import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Briefcase, Users, PlusCircle, Trash2, Edit, Scissors, Clock, ListPlus, ShieldAlert, LayoutDashboard, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export function AdminPage() {
    const [seccionActiva, setSeccionActiva] = useState("especialidades");
    const [datos, setDatos] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [nuevoServicio, setNuevoServicio] = useState({
        nombre: "",
        descripcion: "",
        precioBase: "",
        duracionMinutos: "",
        especialidadId: "",
        imagen: ""
    });
    const [submitting, setSubmitting] = useState(false);
    const [mensajeError, setMensajeError] = useState("");

    const cargarDatos = () => {
        setLoading(true);
        fetch(`${API_URL}/${seccionActiva}`)
            .then((res) => res.json())
            .then((data) => {
                const listado = Array.isArray(data) ? data : data[seccionActiva] || data.data || [];
                setDatos(Array.isArray(listado) ? listado : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error(`Error al cargar ${seccionActiva}:`, err);
                setDatos([]);
                setLoading(false);
            });
    };

    useEffect(() => {
        cargarDatos();
    }, [seccionActiva]);

    const secciones = [
        { id: "especialidades", label: "Especialidades", icon: Briefcase },
        { id: "servicios", label: "Servicios", icon: Scissors },
        { id: "adicionales", label: "Adicionales", icon: ListPlus },
        { id: "empleados", label: "Empleados", icon: Users },
        { id: "citas", label: "Citas", icon: CalendarDays },
        { id: "restricciones", label: "Restricciones", icon: ShieldAlert },
        { id: "agenda", label: "Agenda", icon: Clock },
    ];

    const handleCrearServicio = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMensajeError("");

        try {
            const response = await fetch(`${API_URL}/servicios`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: nuevoServicio.nombre,
                    descripcion: nuevoServicio.descripcion,
                    precioBase: Number(nuevoServicio.precioBase),
                    duracionMinutos: Number(nuevoServicio.duracionMinutos),
                    especialidadId: Number(nuevoServicio.especialidadId),
                    imagen: nuevoServicio.imagen
                }),
            });

            if (response.status === 201) {
        
                setIsModalOpen(false);
                setNuevoServicio({ nombre: "", descripcion: "", precioBase: "", duracionMinutos: "", especialidadId: "", imagen: "" });
                cargarDatos();
            } else {
                const errorData = await response.json();
                setMensajeError(errorData.message || "Error al crear el servicio. Verifique los datos o si la especialidad existe.");
            }
        } catch (error) {
            console.error("Error de red:", error);
            setMensajeError("No se pudo conectar con el servidor.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#FDFBF7] text-stone-900 relative">
            
            <aside className="w-64 bg-white border-r border-stone-200/80 hidden md:flex flex-col p-6 space-y-6 shadow-xs">
                <div className="flex items-center gap-2 px-2 py-2">
                    <span className="font-heading text-xl font-bold tracking-wider text-stone-900">MORPHO</span>
                    <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded font-mono">Admin</span>
                </div>
                <nav className="space-y-1.5">
                    {secciones.map((sec) => {
                        const IconComponent = sec.icon;
                        const isActive = seccionActiva === sec.id;
                        return (
                            <button
                                key={sec.id}
                                onClick={() => setSeccionActiva(sec.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                    isActive 
                                        ? "bg-black text-white shadow-sm" 
                                        : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                                }`}
                            >
                                <IconComponent className="h-4 w-4" />
                                {sec.label}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            {/* Contenido Principal */}
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <header className="h-20 border-b border-stone-200/80 bg-white/80 backdrop-blur-md px-8 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h1 className="text-2xl font-heading font-bold tracking-tight capitalize text-stone-900">{seccionActiva}</h1>
                        <p className="text-xs text-stone-500 tracking-wide">Panel de control y mantenimiento editorial</p>
                    </div>
                
                    <Button 
                        onClick={() => {
                            if (seccionActiva === "servicios") {
                                setIsModalOpen(true);
                            } else {
                                alert(`Funcionalidad de creación para ${seccionActiva} en desarrollo.`);
                            }
                        }}
                        className="rounded-full px-6 bg-black text-white hover:bg-black/90 font-medium tracking-wide uppercase text-xs shadow-sm"
                    >
                        <PlusCircle className="h-4 w-4 mr-2" /> Nuevo Registro
                    </Button>
                </header>

                <div className="p-8 space-y-8 max-w-7xl w-full mx-auto">
                    
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Card className="border border-stone-200/80 bg-white shadow-xs rounded-2xl p-5 hover:shadow-sm transition-all">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-stone-400">Sección Activa</CardTitle>
                                <div className="p-2 bg-stone-100 rounded-xl">
                                    <LayoutDashboard className="h-4 w-4 text-stone-900" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-xl font-heading font-bold tracking-tight capitalize text-stone-900 truncate">{seccionActiva}</div>
                            </CardContent>
                        </Card>

                        <Card className="border border-stone-200/80 bg-white shadow-xs rounded-2xl p-5 hover:shadow-sm transition-all">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-stone-400">Registros Totales</CardTitle>
                                <div className="p-2 bg-stone-100 rounded-xl">
                                    <Users className="h-4 w-4 text-stone-900" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-2xl font-bold font-mono tracking-tight text-stone-900">{datos.length}</div>
                            </CardContent>
                        </Card>

                        <Card className="border border-stone-200/80 bg-white shadow-xs rounded-2xl p-5 hover:shadow-sm transition-all">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-stone-400">Estado del Sistema</CardTitle>
                                <div className="p-2 bg-emerald-50 rounded-xl">
                                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-xl font-heading font-bold tracking-tight text-emerald-600">Online</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-400">
                                Listado de {seccionActiva}
                            </h3>
                        </div>

                        {loading ? (
                            <div className="py-12 text-center text-sm text-stone-400 font-light tracking-wide">Cargando registros...</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-stone-100 text-[11px] uppercase tracking-widest text-stone-400">
                                            <th className="py-3 px-4 font-medium">ID</th>
                                            <th className="py-3 px-4 font-medium">Nombre / Título</th>
                                            <th className="py-3 px-4 font-medium">Detalles</th>
                                            <th className="py-3 px-4 font-medium">Estado</th>
                                            <th className="py-3 px-4 text-right font-medium">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100 text-sm">
                                        {Array.isArray(datos) && datos.length > 0 ? (
                                            datos.map((item, index) => (
                                                <tr key={item?.id || index} className="hover:bg-stone-50/60 transition-colors">
                                                    <td className="py-4 px-4 font-mono text-xs text-stone-400">{item?.id || index + 1}</td>
                                                    <td className="py-4 px-4 font-medium text-stone-900">{item?.nombre || item?.titulo || `Registro #${item?.id || index + 1}`}</td>
                                                    <td className="py-4 px-4 text-stone-500 font-light max-w-xs truncate">
                                                        {item?.descripcion || item?.detalle || "Sin detalles adicionales"}
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <span className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide ${item?.activo !== false ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-700 border border-rose-200/60'}`}>
                                                            {item?.activo !== false ? 'Activo' : 'Inactivo'}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-4 text-right space-x-1">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="py-12 text-center text-stone-400 font-light">
                                                    No se encontraron registros en {seccionActiva}.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* MODAL PARA CREAR NUEVO SERVICIO CON SWAGGER*/}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative space-y-6">
                        <div className="flex justify-between items-center border-b border-stone-100 pb-4">
                            <h2 className="text-lg font-heading font-bold text-stone-900">Crear Nuevo Servicio</h2>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="text-stone-400 hover:text-stone-900 p-1 rounded-lg"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {mensajeError && (
                            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs">
                                {mensajeError}
                            </div>
                        )}
    
                        <form onSubmit={handleCrearServicio} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">Nombre</label>
                                <input 
                                    type="text" 
                                    required
                                    placeholder="Ej: Corte de cabello"
                                    value={nuevoServicio.nombre}
                                    onChange={(e) => setNuevoServicio({...nuevoServicio, nombre: e.target.value})}
                                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">Descripción</label>
                                <textarea 
                                    required
                                    placeholder="Servicio profesional de corte de cabello."
                                    value={nuevoServicio.descripcion}
                                    onChange={(e) => setNuevoServicio({...nuevoServicio, descripcion: e.target.value})}
                                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                    rows="2"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">Precio Base</label>
                                    <input 
                                        type="number" 
                                        required
                                        placeholder="8000"
                                        value={nuevoServicio.precioBase}
                                        onChange={(e) => setNuevoServicio({...nuevoServicio, precioBase: e.target.value})}
                                        className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">Duración (Minutos)</label>
                                    <input 
                                        type="number" 
                                        required
                                        placeholder="45"
                                        value={nuevoServicio.duracionMinutos}
                                        onChange={(e) => setNuevoServicio({...nuevoServicio, duracionMinutos: e.target.value})}
                                        className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">ID Especialidad</label>
                                    <input 
                                        type="number" 
                                        required
                                        placeholder="1"
                                        value={nuevoServicio.especialidadId}
                                        onChange={(e) => setNuevoServicio({...nuevoServicio, especialidadId: e.target.value})}
                                        className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">Nombre Imagen (Subida Previa)</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="servicio-1783628774262.png"
                                        value={nuevoServicio.imagen}
                                        onChange={(e) => setNuevoServicio({...nuevoServicio, imagen: e.target.value})}
                                        className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-full px-5 text-xs"
                                >
                                    Cancelar
                                </Button>
                                <Button 
                                    type="submit" 
                                    disabled={submitting}
                                    className="rounded-full px-6 bg-black text-white hover:bg-black/90 text-xs"
                                >
                                    {submitting ? "Guardando..." : "Guardar Servicio"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}