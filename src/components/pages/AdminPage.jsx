import { useState } from "react";
import {
    CalendarDays,
    Briefcase,
    Users,
    PlusCircle,
    Trash2,
    Edit,
    Scissors,
    Clock,
    ListPlus,
    ShieldAlert,
    LayoutDashboard,
    Lock,
    Loader2,
} from "lucide-react";
// Componentes UI (en src/components/ui/)
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { CrudFormModal } from "../ui/CrudFormModal";

// Custom Hooks (en src/components/hooks/)
import { useCrud } from "../hooks/useCrud";

// Configuración (en src/components/lib/)
import { ADMIN_SECTIONS} from "@/lib/adminSections.js";
const ICONOS = {
    especialidades: Briefcase,
    servicios: Scissors,
    adicionales: ListPlus,
    empleados: Users,
    citas: CalendarDays,
    restricciones: ShieldAlert,
    agenda: Clock,
};

export function AdminPage() {
    const [seccionActiva, setSeccionActiva] = useState("especialidades");
    const [modal, setModal] = useState(null); // null | { modo: "crear" | "editar", item?: object }
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const [eliminandoId, setEliminandoId] = useState(null);

    const config = ADMIN_SECTIONS[seccionActiva];
    const { data, loading, error, crear, actualizar, eliminar } = useCrud(config.endpoint);

    const secciones = Object.entries(ADMIN_SECTIONS).map(([id, cfg]) => ({
        id,
        label: cfg.label,
        icon: ICONOS[id] ?? Briefcase,
        readOnly: cfg.readOnly,
    }));

    async function handleSubmitForm(payload) {
        setSubmitting(true);
        setFormError("");
        try {
            if (modal.modo === "editar") {
                await actualizar(modal.item.id, payload);
            } else {
                await crear(payload);
            }
            setModal(null);
        } catch (err) {
            setFormError(err.message || "Ocurrió un error al guardar el registro.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleEliminar(item) {
        const confirmado = window.confirm(
            `¿Eliminar "${item?.nombre ?? `registro #${item.id}`}"? Esta acción no se puede deshacer.`
        );
        if (!confirmado) return;

        setEliminandoId(item.id);
        try {
            await eliminar(item.id);
        } catch (err) {
            alert(err.message || "No se pudo eliminar el registro.");
        } finally {
            setEliminandoId(null);
        }
    }

    return (
        <div className="flex min-h-screen bg-background text-foreground relative">
            <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col p-6 space-y-6 shadow-xs">
                <div className="flex items-center gap-2 px-2 py-2">
                    <span className="font-heading text-xl font-bold tracking-wider text-foreground">MORPHO</span>
                    <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 bg-muted text-muted-foreground rounded font-mono">
                        Admin
                    </span>
                </div>
                <nav className="space-y-1.5">
                    {secciones.map((sec) => {
                        const IconComponent = sec.icon;
                        const isActive = seccionActiva === sec.id;
                        return (
                            <button
                                key={sec.id}
                                onClick={() => setSeccionActiva(sec.id)}
                                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                            >
                                <span className="flex items-center gap-3">
                                    <IconComponent className="h-4 w-4" />
                                    {sec.label}
                                </span>
                                {sec.readOnly && <Lock className="h-3 w-3 opacity-60" />}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <header className="h-20 border-b border-border bg-background/80 backdrop-blur-md px-8 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h1 className="text-2xl font-heading font-bold tracking-tight text-foreground">
                            {config.label}
                        </h1>
                        <p className="text-xs text-muted-foreground tracking-wide">
                            {config.readOnly
                                ? "Catálogo de solo lectura — definido en los datos iniciales del sistema"
                                : "Panel de control y mantenimiento"}
                        </p>
                    </div>

                    {!config.readOnly && (
                        <Button
                            onClick={() => {
                                setFormError("");
                                setModal({ modo: "crear" });
                            }}
                            className="rounded-full px-6 font-medium tracking-wide uppercase text-xs"
                        >
                            <PlusCircle className="h-4 w-4 mr-2" /> Nuevo registro
                        </Button>
                    )}
                </header>

                <div className="p-8 space-y-8 max-w-7xl w-full mx-auto">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Card className="border border-border bg-card shadow-xs rounded-2xl p-5">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                    Sección activa
                                </CardTitle>
                                <div className="p-2 bg-muted rounded-xl">
                                    <LayoutDashboard className="h-4 w-4 text-foreground" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-xl font-heading font-bold tracking-tight text-foreground truncate">
                                    {config.label}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border border-border bg-card shadow-xs rounded-2xl p-5">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                    Registros totales
                                </CardTitle>
                                <div className="p-2 bg-muted rounded-xl">
                                    <Users className="h-4 w-4 text-foreground" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-2xl font-bold font-mono tracking-tight text-foreground">
                                    {data.length}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border border-border bg-card shadow-xs rounded-2xl p-5">
                            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
                                <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                    Modo de acceso
                                </CardTitle>
                                <div className="p-2 bg-muted rounded-xl">
                                    <Lock className="h-4 w-4 text-foreground" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="text-xl font-heading font-bold tracking-tight text-foreground">
                                    {config.readOnly ? "Solo lectura" : "CRUD completo"}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {config.nota && (
                        <div className="bg-accent/10 border border-accent/30 text-accent-foreground/80 rounded-2xl px-5 py-4 text-sm">
                            {config.nota}
                        </div>
                    )}

                    <div className="bg-card border border-border rounded-2xl p-6 shadow-xs">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-6">
                            Listado de {config.label.toLowerCase()}
                        </h3>

                        {error && (
                            <div className="mb-4 bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" /> Cargando registros...
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                                            <th className="py-3 px-4 font-medium">ID</th>
                                            {config.columnas.map((col) => (
                                                <th key={col.key} className="py-3 px-4 font-medium">
                                                    {col.label}
                                                </th>
                                            ))}
                                            {!config.readOnly && (
                                                <th className="py-3 px-4 text-right font-medium">Acciones</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border text-sm">
                                        {data.length > 0 ? (
                                            data.map((item, index) => (
                                                <tr key={item?.id ?? index} className="hover:bg-muted/40 transition-colors">
                                                    <td className="py-4 px-4 font-mono text-xs text-muted-foreground">
                                                        {item?.id ?? index + 1}
                                                    </td>
                                                    {config.columnas.map((col) => (
                                                        <td key={col.key} className="py-4 px-4 text-foreground/90 max-w-xs truncate">
                                                            {item?.[col.key] ?? "—"}
                                                        </td>
                                                    ))}
                                                    {!config.readOnly && (
                                                        <td className="py-4 px-4 text-right space-x-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg"
                                                                onClick={() => {
                                                                    setFormError("");
                                                                    setModal({ modo: "editar", item });
                                                                }}
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-lg"
                                                                disabled={eliminandoId === item.id}
                                                                onClick={() => handleEliminar(item)}
                                                            >
                                                                {eliminandoId === item.id ? (
                                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="h-4 w-4" />
                                                                )}
                                                            </Button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={config.columnas.length + 2}
                                                    className="py-12 text-center text-muted-foreground"
                                                >
                                                    No se encontraron registros en {config.label.toLowerCase()}.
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

            {modal && config.campos && (
                <CrudFormModal
                    titulo={modal.modo === "editar" ? `Editar ${config.label}` : `Crear ${config.label}`}
                    campos={config.campos}
                    initialValues={modal.modo === "editar" ? modal.item : null}
                    submitting={submitting}
                    error={formError}
                    onSubmit={handleSubmitForm}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
}